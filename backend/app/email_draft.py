"""Outreach email draft, written ONLY from evidence the founder approved."""

from pydantic import BaseModel, Field

from app.evidence import numbers_in
from app.llm import chat_json
from app.schemas import EmailRequest, EmailResponse
from app.usage import Usage

MAX_BODY_CHARS = 1200

TONES = {
    "concise": "short and direct, 4-6 sentences",
    "friendly": "warm and personal, 5-7 sentences",
    "formal": "polite and formal, 5-7 sentences",
}


class EmailOut(BaseModel):
    subject: str
    body: str
    used_evidence: list[str] = Field(min_length=1)  # ids of the evidence the email refers to


EMAIL_SYSTEM = """You write a first outreach email from a startup founder to a potential customer company.
Rules:
- Use ONLY the facts in the approved evidence and the product description. Invent nothing:
  no numbers, names, events or claims that are not there.
- Refer to at least one piece of evidence and list the ids you used in "used_evidence".
- Start with "Hi there," (the founder adds the person's name). No links, no placeholders in brackets.
- End with one clear, low-pressure question, then "Best," and the sender name if given."""


def email_problems(e: EmailOut, req: EmailRequest) -> list[str]:
    problems = []
    known_ids = {ev.id for ev in req.evidence}
    unknown = [i for i in e.used_evidence if i not in known_ids]
    if unknown:
        problems.append(f"used_evidence has ids that were not given: {unknown}.")
    if len(e.body) > MAX_BODY_CHARS:
        problems.append(f"The body is {len(e.body)} characters, keep it under {MAX_BODY_CHARS}.")
    if any(mark in e.body for mark in ("[", "{", "http")):
        problems.append("The body has a link or a placeholder in brackets. Remove it.")
    # Every number in the email must come from the evidence or the product description
    allowed = numbers_in(req.product) | numbers_in(req.company)
    for ev in req.evidence:
        allowed |= numbers_in(ev.snippet)
    invented = sorted(numbers_in(e.subject + " " + e.body) - allowed)
    if invented:
        problems.append(f"These numbers are not in the evidence or the product: {invented}. Remove them.")
    return problems


def draft_email(req: EmailRequest) -> EmailResponse:
    usage = Usage()
    evidence = "\n".join(f"- id {ev.id}: \"{ev.snippet}\" ({ev.title})" for ev in req.evidence)
    user = (
        f"Product: {req.product}\nCompany: {req.company}\n"
        f"About the company: {req.summary or 'not given'}\n"
        f"Approved evidence:\n{evidence}\n"
        f"Tone: {TONES[req.tone]}\nSender name: {req.sender_name or 'not given'}"
    )
    out = chat_json(EMAIL_SYSTEM, user, EmailOut, temperature=0.5,
                    check=lambda e: email_problems(e, req), usage=usage)
    known_ids = {ev.id for ev in req.evidence}
    return EmailResponse(
        subject=out.subject.strip(), body=out.body.strip(), tone=req.tone,
        used_evidence_ids=[i for i in out.used_evidence if i in known_ids],
        warnings=email_problems(out, req),
        usage=usage.as_dict(),
    )
