"""The whole research run with a fake model and fake search: no network, no keys."""

import json

import pytest

from app import llm
from app import search as web
from app.research import build_criteria, research
from app.schemas import ResearchRequest

REQ = ResearchRequest(
    product="An AI agent that researches and qualifies B2B leads for sales teams.",
    icp="B2B logistics software companies with a growing outbound sales team.",
    industries=["Logistics"],
    signals=["Hiring SDRs / AEs"],
)

LIST_PAGE = web.Page(
    url="https://news.example.com/top-logistics-startups",
    title="Top logistics startups",
    text="Lumen Freight is a digital freight brokerage in Chicago. Other names: Acme Media.",
)
COMPANY_PAGE = web.Page(
    url="https://lumenfreight.io/careers",
    title="Careers at Lumen Freight",
    text="Lumen Freight is hiring 9 SDRs to grow enterprise sales. We build logistics software.",
)
OTHER_PAGE = web.Page(url="https://other.example.com", title="Unrelated", text="Nothing about that company here.")


def fake_search(query, max_results=5, usage=None):
    if usage is not None:
        usage.searches += 1
    return [COMPANY_PAGE, OTHER_PAGE] if "Lumen Freight" in query else [LIST_PAGE]


def run_with_answers(monkeypatch, answers):
    """The fake model returns the given answers in order and records the prompts it got."""
    calls = []

    def fake_complete(messages, temperature, usage):
        calls.append(messages)
        if usage is not None:
            usage.add_llm(100, 50)
        answer = answers[len(calls) - 1]
        return answer if isinstance(answer, str) else json.dumps(answer)

    monkeypatch.setattr(llm, "_complete", fake_complete)
    monkeypatch.setattr(web, "search", fake_search)
    return research(REQ, max_leads=5), calls


PLAN = {"queries": ["logistics software startups hiring SDRs"]}
CANDIDATES = {"companies": [{"name": "Lumen Freight", "website": "lumenfreight.io", "source": 1,
                             "quote": "Lumen Freight is a digital freight brokerage in Chicago."}]}


def qualification(checks):
    return {"summary": "Digital freight brokerage.", "industry": "Logistics", "location": "Chicago, IL",
            "checks": checks, "reasoning": "Hiring SDRs and in logistics."}


GOOD_CHECKS = [
    {"criterion": 1, "status": "unknown"},
    {"criterion": 2, "status": "met", "page": 2, "quote": "We build logistics software.", "kind": "website"},
    {"criterion": 3, "status": "met", "page": 2, "quote": "Lumen Freight is hiring 9 SDRs", "kind": "hiring"},
]


def test_criteria_come_from_the_form():
    labels = [label for label, _ in build_criteria(REQ)]
    assert labels == ["ICP fit", "Industry", "Hiring SDRs / AEs"]


def test_verified_lead_and_score_by_code(monkeypatch):
    result, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(GOOD_CHECKS)])
    assert len(calls) == 3
    lead = result.leads[0]
    assert lead.company == "Lumen Freight"
    assert lead.score == 67                      # 2 of 3 criteria met, computed by code
    assert lead.tags == ["Industry", "Hiring SDRs / AEs"]
    assert {e.criterion for e in lead.evidence} == {"Industry", "Hiring SDRs / AEs"}
    assert all(e.confidence == 1.0 for e in lead.evidence)
    assert lead.domain == "lumenfreight.io"
    assert result.usage["llm_calls"] == 3 and result.usage["searches"] == 2


def test_unrelated_page_is_not_shown_to_the_model(monkeypatch):
    _, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(GOOD_CHECKS)])
    qualify_prompt = calls[2][1]["content"]
    assert "careers" in qualify_prompt.lower()
    assert "Nothing about that company" not in qualify_prompt


def test_invented_quote_gets_a_retry_then_is_downgraded(monkeypatch):
    bad = [dict(c) for c in GOOD_CHECKS]
    bad[2]["quote"] = "Lumen Freight is hiring 40 SDRs"   # not on the page
    result, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(bad), qualification(bad)])
    assert len(calls) == 4                                  # one retry with the problem listed
    assert "not on page 2" in calls[3][-1]["content"]
    lead = result.leads[0]
    hiring = next(c for c in lead.criteria if c.label == "Hiring SDRs / AEs")
    assert hiring.status == "unknown" and hiring.score == 0
    assert lead.score == 33
    assert any("downgraded" in n for n in result.notes)


def test_company_not_named_in_its_quote_is_dropped(monkeypatch):
    invented = {"companies": [{"name": "Globex", "source": 1,
                               "quote": "Lumen Freight is a digital freight brokerage in Chicago."}]}
    result, calls = run_with_answers(monkeypatch, [PLAN, invented, invented])
    assert len(calls) == 3                                  # plan, candidates, retry; no qualification
    assert result.leads == []
    assert result.notes


@pytest.mark.parametrize("missing", [[1], [1, 2, 3]])
def test_missing_checks_become_unknown(monkeypatch, missing):
    checks = [c for c in GOOD_CHECKS if c["criterion"] not in missing]
    result, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(checks), qualification(checks)])
    lead = result.leads[0]
    assert all(c.status == "unknown" for c in lead.criteria if c.label in
               {label for i, (label, _) in enumerate(build_criteria(REQ), 1) if i in missing})


def test_formatting_slips_are_fixed_not_fatal(monkeypatch):
    sloppy = [
        {"criterion": 1, "status": "Unknown", "kind": None, "note": None},
        {"criterion": 2, "status": "MET", "page": 2, "quote": "We build logistics software.", "kind": "Website"},
        {"criterion": 3, "status": "yes", "page": 2, "quote": "Lumen Freight is hiring 9 SDRs", "kind": "job post"},
    ]
    result, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(sloppy)])
    assert len(calls) == 3                                  # no retry needed
    lead = result.leads[0]
    assert lead.score == 67
    assert {e.type for e in lead.evidence} == {"website"}   # unknown kinds become "website"


def test_unreadable_company_is_skipped_not_the_whole_run(monkeypatch):
    result, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, "not json", "still not json"])
    assert result.leads == []
    assert any("skipped" in n for n in result.notes)


def test_page_date_from_tavily_or_url():
    assert web.page_date("2021-08-12T10:00:00Z", "https://x.com/a") == "2021-08-12"
    assert web.page_date(None, "https://www.eu-startups.com/2021/08/berlin-based-elopage-raises") == "2021-08"
    assert web.page_date(None, "https://lumenfreight.io/careers") == ""


def test_old_funding_news_does_not_count(monkeypatch):
    old = web.Page(url="https://news.example.com/2021/08/lumen-raise", title="Lumen raises",
                   text="Lumen Freight is hiring 9 SDRs after its round.", date="2021-08")
    monkeypatch.setattr(web, "search", lambda q, max_results=5, usage=None: [old] if "Lumen Freight" in q else [LIST_PAGE])
    checks = [{"criterion": 1, "status": "unknown"}, {"criterion": 2, "status": "unknown"},
              {"criterion": 3, "status": "met", "page": 2, "quote": "Lumen Freight is hiring 9 SDRs", "kind": "hiring"}]

    def fake_complete(messages, temperature, usage):
        answers = [PLAN, CANDIDATES, qualification(checks)]
        fake_complete.n += 1
        return json.dumps(answers[fake_complete.n - 1])
    fake_complete.n = 0
    monkeypatch.setattr(llm, "_complete", fake_complete)

    result = research(REQ, max_leads=5)
    hiring = next(c for c in result.leads[0].criteria if c.label == "Hiring SDRs / AEs")
    assert hiring.status == "unknown" and "2021" in hiring.note
    assert result.leads[0].evidence == []
    assert any("from 2021" in n for n in result.notes)


def test_news_site_is_not_the_company_domain(monkeypatch):
    wrong = {"companies": [dict(CANDIDATES["companies"][0], website="thesaasnews.com")]}
    result, _ = run_with_answers(monkeypatch, [PLAN, wrong, qualification(GOOD_CHECKS)])
    assert result.leads[0].domain == ""


def test_notes_say_how_many_companies_were_verified(monkeypatch):
    result, _ = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(GOOD_CHECKS)])
    assert any("1 companies proposed" in n and "1 verified" in n for n in result.notes)


def test_time_sensitive_evidence_without_date_is_flagged(monkeypatch):
    result, _ = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(GOOD_CHECKS)])
    hiring = next(c for c in result.leads[0].criteria if c.label == "Hiring SDRs / AEs")
    assert hiring.status == "met" and "Date of this evidence is unknown" in hiring.note


def test_age_check_applies_only_to_buying_signals(monkeypatch):
    old = web.Page(url="https://news.example.com/2021/08/lumen", title="Lumen Freight in 2021",
                   text="Lumen Freight builds logistics software in Chicago. Lumen Freight is hiring 9 SDRs.",
                   date="2021-08")
    monkeypatch.setattr(web, "search", lambda q, max_results=5, usage=None: [old] if "Lumen Freight" in q else [LIST_PAGE])
    checks = [{"criterion": 1, "status": "unknown"},
              {"criterion": 2, "status": "met", "page": 2, "quote": "Lumen Freight builds logistics software", "kind": "news"},
              {"criterion": 3, "status": "met", "page": 2, "quote": "Lumen Freight is hiring 9 SDRs", "kind": "news"}]
    answers = [PLAN, CANDIDATES, qualification(checks)]
    monkeypatch.setattr(llm, "_complete", lambda m, t, u: json.dumps(answers.pop(0)))
    lead = research(REQ, max_leads=5).leads[0]
    status = {c.label: c.status for c in lead.criteria}
    assert status["Industry"] == "met"                 # a fact, does not expire
    assert status["Hiring SDRs / AEs"] == "unknown"    # a buying signal from 2021


def test_quote_about_the_market_is_not_evidence_about_the_company(monkeypatch):
    listing = web.Page(url="https://list.example.com", title="Top logistics startups",
                       text="Logistics software is booming across Europe this year. " + "Filler text here. " * 22
                            + "Lumen Freight is hiring 9 SDRs to grow enterprise sales.")
    monkeypatch.setattr(web, "search", lambda q, max_results=5, usage=None: [listing] if "Lumen Freight" in q else [LIST_PAGE])
    checks = [{"criterion": 1, "status": "unknown"},
              {"criterion": 2, "status": "met", "page": 2, "quote": "Logistics software is booming across Europe this year."},
              {"criterion": 3, "status": "met", "page": 2, "quote": "Lumen Freight is hiring 9 SDRs", "kind": "hiring"}]
    answers = [PLAN, CANDIDATES, qualification(checks), qualification(checks)]
    prompts = []

    def fake(messages, t, u):
        prompts.append(messages)
        return json.dumps(answers.pop(0))
    monkeypatch.setattr(llm, "_complete", fake)
    lead = research(REQ, max_leads=5).leads[0]
    assert "not about Lumen Freight" in prompts[-1][-1]["content"]   # retry told the model why
    status = {c.label: c.status for c in lead.criteria}
    assert status["Industry"] == "unknown" and status["Hiring SDRs / AEs"] == "met"


def test_qualify_prompt_includes_the_founders_product(monkeypatch):
    _, calls = run_with_answers(monkeypatch, [PLAN, CANDIDATES, qualification(GOOD_CHECKS)])
    assert "Founder's product: An AI agent that researches" in calls[2][1]["content"]