"""
Lead research: queries -> web search -> candidate companies -> qualification per criterion.

The model reads pages and proposes. Code verifies every quote against the page,
drops or downgrades what it cannot verify, and computes the score.
"""

import re
import uuid
from datetime import date
from typing import Literal, get_args
from urllib.parse import urlparse

from pydantic import BaseModel, Field, field_validator

from app import search as web
from app.evidence import near_name, normalize, quote_in, year_of
from app.llm import LLMError, chat_json
from app.schemas import Criterion, Evidence, EvidenceType, Lead, ResearchRequest, ResearchResponse
from app.usage import Usage

CANDIDATE_TEXT_CHARS = 2000   # per search result shown when picking companies
QUALIFY_PAGE_CHARS = 2500     # per page shown when checking one company
QUALIFY_MAX_PAGES = 4
# Buying signals (hiring, funding...) older than this many years are not current.
# Facts like industry or city do not expire and are not checked for age.
MAX_SIGNAL_AGE_YEARS = 1


# ---------- criteria ----------

def build_criteria(req: ResearchRequest) -> list[tuple[str, str]]:
    """(short label for the UI, full text for the model). Built by code from the form."""
    criteria = [("ICP fit", f"What the company does and who it sells to fits this ideal customer: {req.icp}")]
    if req.industries:
        criteria.append(("Industry", f"Works in one of these industries: {', '.join(req.industries)}"))
    if req.regions:
        criteria.append(("Region", f"Is based in or sells in: {', '.join(req.regions)}"))
    if req.company_size:
        criteria.append(("Size", f"Has about {req.company_size} employees"))
    for signal in req.signals:
        criteria.append((signal, f"Shows this buying signal: {signal}"))
    return criteria


# ---------- step 1: search queries ----------

class QueryPlan(BaseModel):
    queries: list[str] = Field(min_length=1, max_length=4)


PLAN_SYSTEM = """You help a startup founder find potential customer companies.
Write 3 web search queries that will find pages naming REAL companies that match the ideal
customer profile: company websites, funding or hiring news, lists of startups in that market.
Do not search for the founder's own product or for general market trends.
Keep each query short, like a person would type it."""


def plan_queries(req: ResearchRequest, usage: Usage) -> list[str]:
    user = (
        f"Product: {req.product}\nIdeal customer: {req.icp}\n"
        f"Industries: {', '.join(req.industries) or 'any'}\n"
        f"Regions: {', '.join(req.regions) or 'any'}\n"
        f"Buying signals: {', '.join(req.signals) or 'none given'}"
    )
    plan = chat_json(PLAN_SYSTEM, user, QueryPlan, temperature=0.4, usage=usage)
    return [q.strip() for q in plan.queries if q.strip()][:3]


# ---------- step 2: candidate companies ----------

class Candidate(BaseModel):
    name: str
    website: str | None = None
    source: int    # number of the search result that names the company
    quote: str     # exact words from that result that name the company


class CandidateList(BaseModel):
    companies: list[Candidate] = Field(max_length=10)


CANDIDATES_SYSTEM = """You pick potential customer companies from web search results.
Rules:
- Only companies that are NAMED in the results. Never add a company from your own knowledge.
- Only companies that could buy the product. Skip media sites, blogs, directories,
  consultancies and investors, and skip companies that sell the same thing as the founder.
- "source" is the number of the result, "quote" is an exact sentence copied from that result
  that contains the company name. Copy it character by character, do not shorten or rephrase.
- At most 10 companies, the best matches first."""


def _shown(page: web.Page) -> str:
    return page.text[:CANDIDATE_TEXT_CHARS]


def candidate_problems(cands: CandidateList, pages: list[web.Page]) -> list[str]:
    problems = []
    for c in cands.companies:
        if not 1 <= c.source <= len(pages):
            problems.append(f"'{c.name}': source {c.source} does not exist (1-{len(pages)}).")
            continue
        if not quote_in(c.quote, _shown(pages[c.source - 1])):
            problems.append(f"'{c.name}': the quote is not in result {c.source}. Copy it exactly.")
        elif normalize(c.name) not in normalize(c.quote):
            problems.append(f"'{c.name}': the quote does not contain the company name.")
    return problems


def find_candidates(
    req: ResearchRequest, pages: list[web.Page], usage: Usage, notes: list[str]
) -> list[tuple[Candidate, web.Page]]:
    results = "\n\n".join(
        f"[{i}] {p.title}\nURL: {p.url}\n{_shown(p)}" for i, p in enumerate(pages, start=1)
    )
    user = f"Product: {req.product}\nIdeal customer: {req.icp}\n\nSearch results:\n{results}"
    cands = chat_json(
        CANDIDATES_SYSTEM, user, CandidateList, temperature=0.2,
        check=lambda c: candidate_problems(c, pages), usage=usage,
    )
    # Code keeps only what it could verify, one entry per company
    kept, seen = [], set()
    for c in cands.companies:
        key = normalize(c.name)
        if key in seen or not 1 <= c.source <= len(pages):
            continue
        page = pages[c.source - 1]
        if quote_in(c.quote, _shown(page)) and key in normalize(c.quote):
            seen.add(key)
            kept.append((c, page))
    dropped = len(cands.companies) - len(kept)
    notes.append(
        f"{len(cands.companies)} companies proposed from {len(pages)} pages, {len(kept)} verified"
        + (f", {dropped} dropped (no exact quote naming them)." if dropped else ".")
    )
    return kept


# ---------- step 3: qualification ----------

EVIDENCE_TYPES = get_args(EvidenceType)
STATUS_WORDS = {"met": "met", "yes": "met", "true": "met",
                "not_met": "not_met", "not met": "not_met", "no": "not_met", "false": "not_met"}


class CriterionCheck(BaseModel):
    criterion: int                       # 1-based number of the criterion
    status: Literal["met", "not_met", "unknown"]
    page: int | None = None              # number of the page the quote is from
    quote: str | None = None             # exact words from that page
    kind: EvidenceType = "website"
    note: str = ""

    # Small formatting slips should not cost a whole company: they are fixed here,
    # while everything that matters (quote on the page) is still checked by code.
    @field_validator("status", mode="before")
    @classmethod
    def any_status(cls, value):
        return STATUS_WORDS.get(str(value or "").strip().lower(), "unknown")

    @field_validator("kind", mode="before")
    @classmethod
    def any_kind(cls, value):
        value = str(value or "").strip().lower()
        return value if value in EVIDENCE_TYPES else "website"

    @field_validator("note", mode="before")
    @classmethod
    def no_null_note(cls, value):
        return value or ""


class Qualification(BaseModel):
    summary: str = ""
    industry: str | None = None
    location: str | None = None
    checks: list[CriterionCheck]
    reasoning: str = ""

    @field_validator("summary", "reasoning", mode="before")
    @classmethod
    def no_null_text(cls, value):
        return value or ""


QUALIFY_SYSTEM = """You check whether ONE company is a good potential CUSTOMER for a founder's product,
against the founder's criteria, using ONLY the pages given.
For every criterion give a status:
- "met" or "not_met": only with an exact quote from one page that shows it, and that page's number;
- "unknown": the pages do not say. This is a normal, honest answer. Never guess.
The quote must ITSELF show the criterion: for a region it names the place, for hiring
it names the role, for funding it names the round. General growth is not "hiring SDRs".
Each quote is ONE continuous piece of a page, copied character by character, from a part of
the page that talks about THIS company (close to its name). A true sentence about the market
in general is not evidence about the company.
Never join pieces with "...". Never use outside knowledge about the company.
Each page shows its date when known: say so in "note" when the evidence is old.
"kind" says what the quote is: news, hiring, tech, funding, social or website.
"summary": one or two sentences on what the company does, from the pages.
"reasoning": two or three sentences, from the founder's point of view, on why this company might
or might not buy the founder's product, naming the criteria."""


def _around_name(text: str, name: str, budget: int = QUALIFY_PAGE_CHARS, radius: int = 500) -> str:
    """Parts of the page around mentions of the company, so the model reads what matters."""
    spans = [(max(0, m.start() - radius), m.end() + radius)
             for m in re.finditer(re.escape(name), text, flags=re.IGNORECASE)]
    if not spans:
        return text[:budget]
    merged = [list(spans[0])]
    for start, end in spans[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return " ... ".join(text[s:e] for s, e in merged)[:budget]


def _about_company(quote: str | None, shown: str, title: str, name: str) -> bool:
    """The quote is on the page AND about this company: near its name, or on a page about it."""
    if normalize(name) in normalize(title):
        return quote_in(quote, shown)
    return near_name(quote, shown, name)


def qualify_problems(q: Qualification, criteria_count: int, shown: list[str],
                     titles: list[str] | None = None, name: str = "") -> list[str]:
    problems = []
    numbers = [c.criterion for c in q.checks]
    missing = sorted(set(range(1, criteria_count + 1)) - set(numbers))
    if missing:
        problems.append(f"Criteria {missing} have no check. Give one check per criterion.")
    if len(numbers) != len(set(numbers)):
        problems.append("Some criteria are checked more than once.")
    for c in q.checks:
        if c.status == "unknown":
            continue
        if c.page is None or not 1 <= c.page <= len(shown):
            problems.append(f"Criterion {c.criterion}: '{c.status}' needs a page number 1-{len(shown)}.")
        elif not quote_in(c.quote, shown[c.page - 1]):
            problems.append(
                f"Criterion {c.criterion}: the quote is not on page {c.page} as one continuous piece. "
                "Copy one exact sentence without '...', or use status 'unknown'."
            )
        elif titles and name and not _about_company(c.quote, shown[c.page - 1], titles[c.page - 1], name):
            problems.append(
                f"Criterion {c.criterion}: the quote is not about {name}. Quote a sentence close to "
                f"where page {c.page} names {name}, or use status 'unknown'."
            )
    return problems


def qualify(
    cand: Candidate, source: web.Page, criteria: list[tuple[str, str]], run_id: str,
    usage: Usage, notes: list[str], product: str = "", signals: frozenset[str] = frozenset(),
) -> Lead:
    # Pages: the result that named the company + a search about the company itself.
    # Only pages that mention the company are kept, to avoid a different company with the same name.
    pages, urls = [source], {source.url}
    try:
        extra = web.search(f"{cand.name} {cand.website or ''} company".strip(), max_results=3, usage=usage)
    except web.SearchError:
        extra = []  # still qualify from the page that named the company
        notes.append(f"{cand.name}: the extra search failed, only one page was read.")
    for p in extra:
        if p.url not in urls and normalize(cand.name) in normalize(p.text):
            pages.append(p)
            urls.add(p.url)
    pages = pages[:QUALIFY_MAX_PAGES]
    lead_id = f"{_slug(cand.name)}-{run_id.removeprefix('run-')}"  # unique across runs
    shown = [_around_name(p.text, cand.name) for p in pages]

    listing = "\n".join(f"{i}. {text}" for i, (text, _) in enumerate(criteria, start=1))
    body = "\n\n".join(
        f"[page {i}] {p.title}\nURL: {p.url}\nDate: {p.date or 'unknown'}\n{s}"
        for i, (p, s) in enumerate(zip(pages, shown), start=1)
    )
    titles = [p.title for p in pages]
    q = chat_json(
        QUALIFY_SYSTEM,
        f"Founder's product: {product or 'not given'}\nCompany to check: {cand.name}\n\n"
        f"Criteria:\n{listing}\n\nPages:\n{body}",
        Qualification, temperature=0.1,
        check=lambda q: qualify_problems(q, len(criteria), shown, titles, cand.name), usage=usage,
    )

    # Code decides what counts: a "met"/"not_met" without a verifiable quote becomes "unknown"
    by_number = {c.criterion: c for c in q.checks if 1 <= c.criterion <= len(criteria)}
    out_criteria, evidence = [], []
    for i, (label, _) in enumerate(criteria, start=1):
        c = by_number.get(i)
        status = c.status if c else "unknown"
        verified = (
            c is not None and c.page is not None and 1 <= c.page <= len(shown)
            and _about_company(c.quote, shown[c.page - 1], pages[c.page - 1].title, cand.name)
        )
        note = (c.note if c else "") or ""
        if status != "unknown" and not verified:
            notes.append(f"{cand.name}: '{label}' downgraded to unknown, no quote about the company was found on the page.")
            status = "unknown"
        if status != "unknown":
            page = pages[c.page - 1]
            year = year_of(page.date)
            # Code, not the model, decides that a 2021 funding round is not a current signal
            is_signal = label in signals
            if is_signal and year and year < date.today().year - MAX_SIGNAL_AGE_YEARS:
                notes.append(f"{cand.name}: '{label}' downgraded to unknown, the evidence is from {year}.")
                note = f"Evidence found, but it is from {year}: too old to count as a current signal."
                status = "unknown"
            else:
                if is_signal and not year:
                    note = (note + " " if note else "") + "Date of this evidence is unknown: check it before relying on it."
                evidence.append(Evidence(
                    id=f"{lead_id}-{i}", type=c.kind, source=_domain(page.url), url=page.url,
                    title=page.title, snippet=c.quote.strip(), date=page.date,
                    confidence=1.0, criterion=label,
                ))
        note = note or ("Not found in the pages read." if status == "unknown" else "")
        out_criteria.append(Criterion(label=label, score=int(status == "met"), status=status, note=note))

    met = sum(c.score for c in out_criteria)
    return Lead(
        id=lead_id, company=cand.name,
        domain=_company_domain(cand.name, cand.website),
        industry=q.industry or "Unknown", location=q.location or "Unknown",
        summary=q.summary or "No summary.", reasoning=q.reasoning or "No reasoning given.",
        score=round(100 * met / len(out_criteria)),
        tags=[c.label for c in out_criteria if c.status == "met"],
        criteria=out_criteria, evidence=evidence, runId=run_id,
    )


# ---------- the whole run ----------

def research(req: ResearchRequest, max_leads: int) -> ResearchResponse:
    usage, notes = Usage(), []
    run_id = f"run-{uuid.uuid4().hex[:6]}"
    criteria = build_criteria(req)

    pages, urls = [], set()
    for query in plan_queries(req, usage):
        for p in web.search(query, max_results=5, usage=usage):
            if p.url not in urls:
                pages.append(p)
                urls.add(p.url)
    if not pages:
        return ResearchResponse(run_id=run_id, leads=[], notes=["Search returned no pages."], usage=usage.as_dict())

    candidates = find_candidates(req, pages, usage, notes)[: min(req.max_leads, max_leads)]
    leads = []
    for cand, page in candidates:
        try:
            leads.append(qualify(cand, page, criteria, run_id, usage, notes,
                                 product=req.product, signals=frozenset(req.signals)))
        except LLMError:
            # One unreadable answer skips that company, not the whole run
            notes.append(f"{cand.name}: skipped, the model's answer could not be read twice.")
    leads.sort(key=lambda lead: lead.score, reverse=True)
    if not leads:
        notes.append("No company in the search results could be verified. Try a broader description.")
    return ResearchResponse(run_id=run_id, leads=leads, notes=notes, usage=usage.as_dict())


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "company"


def _company_domain(name: str, website: str | None) -> str:
    """The company's own domain, or "" if the model gave a news site or directory instead."""
    if not website:
        return ""
    domain = _domain(website)
    letters = re.sub(r"[^a-z0-9]", "", name.lower())
    host = re.sub(r"[^a-z0-9]", "", domain.split(".")[0])
    return domain if letters and (letters[:6] in host or host in letters) else ""


def _domain(url: str) -> str:
    host = urlparse(url if "//" in url else f"https://{url}").netloc
    return host.removeprefix("www.")