"""Outreach email draft, written ONLY from evidence the founder approved."""

import re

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


EMAIL_SYSTEM = """You write a first outreach email FROM a startup founder TO a potential customer company.
Who is who:
- The SENDER is the founder. The sender's product is the "Product" below.
- The RECIPIENT is the "Recipient company". The evidence is news about the RECIPIENT, never about the sender.
- Write in the sender's voice: "I", "we", "our product" mean the sender. The recipient is "you" / "your team".
- Mention a fact from the evidence as something you noticed about THEM ("I saw that you..."),
  then say in one sentence how the sender's product could help them.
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
    # The sender must not speak as the recipient ("I'm Nikita from Wonnda", "we at Wonnda")
    company = re.escape(req.company)
    if re.search(rf"\b(I'm|I am|we're|we are|we at|here at|from)\b[^.!?\n]{{0,40}}\b{company}\b", e.body, re.IGNORECASE):
        problems.append(
            f"The email speaks as if the sender works at {req.company}. "
            f"The sender writes TO {req.company}: refer to them as 'you' or by name."
        )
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
        f"SENDER: {req.sender_name or 'the founder'}, founder of a startup.\n"
        f"Product (the sender's): {req.product}\n\n"
        f"RECIPIENT company: {req.company}\n"
        f"About the recipient: {req.summary or 'not given'}\n"
        f"Approved evidence about the recipient:\n{evidence}\n\n"
        f"Tone: {TONES[req.tone]}"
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