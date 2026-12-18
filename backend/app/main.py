from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.email_draft import draft_email
from app.llm import LLMError
from app.research import research
from app.schemas import EmailRequest, EmailResponse, ResearchRequest, ResearchResponse
from app.search import SearchError

app = FastAPI(title="LeadPilot API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "model": settings.llm_model}


# Plain "def" (not async): FastAPI runs these in a thread pool, so one long run
# does not block other requests. A research run takes about 1-3 minutes.
@app.post("/research", response_model=ResearchResponse)
def run_research(req: ResearchRequest) -> ResearchResponse:
    try:
        return research(req, max_leads=settings.max_leads)
    except (LLMError, SearchError) as e:
        raise HTTPException(status_code=502, detail=str(e)) from e


@app.post("/email", response_model=EmailResponse)
def write_email(req: EmailRequest) -> EmailResponse:
    try:
        return draft_email(req)
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e
