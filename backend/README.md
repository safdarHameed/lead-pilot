# LeadPilot API

FastAPI backend of the LeadPilot agent. The model reads web pages and proposes; code verifies
every quote against the page, downgrades what it cannot verify, and computes the score.
Nothing is stored: the API is stateless, the frontend keeps the leads.

## Run

```bash
cd backend
cp .env.example .env      # set LLM_API_KEY (Groq) and TAVILY_API_KEY
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
# or: docker compose up --build
```

API docs: http://localhost:8000/docs · tests: `.venv/bin/python -m pytest`

## Free services used at runtime

| Service | Role | Plan |
|---|---|---|
| Groq, Llama 3.3 70B (open weights) | search queries, picking companies, qualification, email draft | free tier |
| Tavily Search | web search with page text | free plan, 1,000 credits a month |

A research run with 5 companies makes about 7–12 model calls and 6–9 searches; the exact numbers
are returned in `usage` of every response.

## How a run works

1. `POST /research`: the model writes 3 search queries from the product and ICP.
2. Tavily returns pages. The model names companies from them, each with an exact quote;
   code drops a company if the quote is not in the page or does not contain its name.
3. For each company code searches again and keeps only pages that mention it.
   The model checks every criterion: `met`, `not_met` or `unknown`, with an exact quote.
   Code verifies each quote; an unverifiable `met` becomes `unknown`.
   **Score = share of criteria met, computed by code.**
4. **Human checkpoint 1**: the founder approves or rejects leads and evidence.
5. `POST /email` with the approved evidence only. Code rejects numbers that are not in the
   evidence, unknown evidence ids, links and placeholders; what remains after one retry
   comes back in `warnings`.
6. **Human checkpoint 2**: the founder edits and approves the draft. The app never sends email.

## API

### `POST /research` (takes 1–3 minutes)

```json
{
  "product": "An AI agent that researches and qualifies B2B leads for sales teams.",
  "icp": "B2B logistics software companies with a growing outbound sales team.",
  "industries": ["Logistics"],
  "regions": ["North America"],
  "signals": ["Hiring SDRs / AEs"],
  "company_size": "100-1500",
  "max_leads": 5
}
```

Response (fields follow `frontend/src/lib/types.ts`; `employees`, `revenue`, `funding`, `contact`
are not returned because free search cannot verify them):

```json
{
  "run_id": "run-b859f5",
  "leads": [{
    "id": "lumen-freight-b859f5",
    "company": "Lumen Freight",
    "domain": "lumenfreight.io",
    "industry": "Logistics",
    "location": "Chicago, IL",
    "summary": "Digital freight brokerage.",
    "reasoning": "Hiring SDRs and in logistics.",
    "score": 67,
    "status": "new",
    "tags": ["Industry", "Hiring SDRs / AEs"],
    "criteria": [
      {"label": "ICP fit", "score": 0, "max": 1, "status": "unknown", "note": "Not found in the pages read."},
      {"label": "Industry", "score": 1, "max": 1, "status": "met", "note": ""},
      {"label": "Hiring SDRs / AEs", "score": 1, "max": 1, "status": "met", "note": ""}
    ],
    "evidence": [{
      "id": "lumen-freight-b859f5-3",
      "type": "hiring",
      "source": "lumenfreight.io",
      "url": "https://lumenfreight.io/careers",
      "title": "Careers at Lumen Freight",
      "snippet": "Lumen Freight is hiring 9 SDRs",
      "date": "",
      "confidence": 1.0,
      "criterion": "Hiring SDRs / AEs"
    }],
    "runId": "run-b859f5",
    "researchedAt": "Just now"
  }],
  "notes": ["Some company: 'Region' downgraded to unknown, its quote was not found on the page."],
  "usage": {"llm_calls": 9, "prompt_tokens": 21000, "completion_tokens": 2400, "searches": 8, "seconds": 74.2}
}
```

### `POST /email`

```json
{
  "product": "An AI agent that researches and qualifies B2B leads for sales teams.",
  "company": "Lumen Freight",
  "summary": "Digital freight brokerage.",
  "evidence": [{"id": "lumen-freight-b859f5-3", "snippet": "Lumen Freight is hiring 9 SDRs", "title": "Careers at Lumen Freight"}],
  "tone": "concise",
  "sender_name": "Nikita"
}
```

Response: `{"subject", "body", "status": "draft", "tone", "used_evidence_ids", "warnings", "usage"}`.

Errors: `422` invalid input, `502` model or search unavailable (`detail` says which).
