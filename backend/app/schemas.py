"""Request and response shapes of the API. Field names follow frontend/src/lib/types.ts."""

from typing import Literal

from pydantic import BaseModel, Field

EvidenceType = Literal["news", "hiring", "tech", "funding", "social", "website"]
Tone = Literal["concise", "friendly", "formal"]


# ---------- /research ----------

class ResearchRequest(BaseModel):
    product: str = Field(min_length=20, max_length=1000)
    icp: str = Field(min_length=20, max_length=1000)
    industries: list[str] = []
    regions: list[str] = []
    signals: list[str] = []          # e.g. "Hiring SDRs / AEs", "Recent funding"
    company_size: str | None = None  # e.g. "100-1500"
    max_leads: int = Field(default=5, ge=1, le=10)


class Criterion(BaseModel):
    label: str
    score: int        # 1 if met, otherwise 0: the lead score is computed from these by code
    max: int = 1
    status: Literal["met", "not_met", "unknown"]
    note: str


class Evidence(BaseModel):
    id: str
    type: EvidenceType
    source: str       # domain of the page
    url: str
    title: str
    snippet: str      # the exact quote from the page
    date: str = ""    # not known from search results
    confidence: float  # 1.0 = quote found on the page by code
    criterion: str    # which criterion this quote supports


class Lead(BaseModel):
    id: str
    company: str
    domain: str
    industry: str
    location: str
    summary: str
    reasoning: str
    score: int        # 0-100, share of criteria met, computed by code
    status: Literal["new"] = "new"
    tags: list[str]
    criteria: list[Criterion]
    evidence: list[Evidence]
    runId: str
    researchedAt: str = "Just now"


class ResearchResponse(BaseModel):
    run_id: str
    leads: list[Lead]
    notes: list[str]  # what code dropped or downgraded, shown to the founder
    usage: dict


# ---------- /email ----------

class ApprovedEvidence(BaseModel):
    id: str
    snippet: str
    title: str = ""
    url: str = ""


class EmailRequest(BaseModel):
    product: str = Field(min_length=20, max_length=1000)
    company: str
    summary: str = ""
    evidence: list[ApprovedEvidence] = Field(min_length=1)  # only evidence the founder approved
    tone: Tone = "concise"
    sender_name: str | None = None


class EmailResponse(BaseModel):
    subject: str
    body: str
    status: Literal["draft"] = "draft"
    tone: Tone
    used_evidence_ids: list[str]
    warnings: list[str]  # problems code still found after the retry, shown to the founder
    usage: dict
