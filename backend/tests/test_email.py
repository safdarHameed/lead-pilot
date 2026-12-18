import json

from app import llm
from app.email_draft import draft_email
from app.schemas import ApprovedEvidence, EmailRequest

REQ = EmailRequest(
    product="An AI agent that researches and qualifies B2B leads for sales teams.",
    company="Lumen Freight",
    evidence=[ApprovedEvidence(id="lumen-freight-3", snippet="Lumen Freight is hiring 9 SDRs")],
    sender_name="Nikita",
)

GOOD = {"subject": "Ramping 9 new SDRs", "used_evidence": ["lumen-freight-3"],
        "body": "Hi there,\n\nI saw Lumen Freight is hiring 9 SDRs. ...\n\nWorth a short call?\n\nBest,\nNikita"}


def fake_model(monkeypatch, answers):
    calls = []

    def fake_complete(messages, temperature, usage):
        calls.append(messages)
        return json.dumps(answers[len(calls) - 1])

    monkeypatch.setattr(llm, "_complete", fake_complete)
    return calls


def test_good_email_passes(monkeypatch):
    calls = fake_model(monkeypatch, [GOOD])
    out = draft_email(REQ)
    assert len(calls) == 1
    assert out.used_evidence_ids == ["lumen-freight-3"]
    assert out.warnings == []


def test_invented_number_gets_a_retry_and_a_warning(monkeypatch):
    bad = dict(GOOD, body="Hi there,\n\nTeams like yours save 40% of research time.\n\nBest,\nNikita")
    calls = fake_model(monkeypatch, [bad, bad])
    out = draft_email(REQ)
    assert len(calls) == 2
    assert "['40']" in calls[1][-1]["content"]
    assert out.warnings  # the founder sees it on the review screen


def test_unknown_evidence_id_is_dropped(monkeypatch):
    bad = dict(GOOD, used_evidence=["lumen-freight-3", "made-up"])
    fake_model(monkeypatch, [bad, bad])
    out = draft_email(REQ)
    assert out.used_evidence_ids == ["lumen-freight-3"]


def test_sender_speaking_as_the_recipient_gets_a_retry(monkeypatch):
    wrong = dict(GOOD, body="Hi there,\n\nI'm Nikita from Lumen Freight and we are hiring 9 SDRs.\n\nBest,\nNikita")
    calls = fake_model(monkeypatch, [wrong, GOOD])
    out = draft_email(REQ)
    assert len(calls) == 2
    assert "TO Lumen Freight" in calls[1][-1]["content"]
    assert out.warnings == []


def test_prompt_says_who_is_who(monkeypatch):
    calls = fake_model(monkeypatch, [GOOD])
    draft_email(REQ)
    user = calls[0][1]["content"]
    assert "SENDER: Nikita" in user and "RECIPIENT company: Lumen Freight" in user