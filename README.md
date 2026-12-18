# LeadPilot — AI Lead Research & Qualification Agent

LeadPilot is an AI-powered sales research assistant. You describe your product and ideal customer profile (ICP); the agent researches companies, scores each one against your criteria with transparent reasoning and cited evidence, and drafts personalized outreach emails that a human reviews and approves before anything is sent.

## Repository structure

```
lead-pilot/
├── backend/    # FastAPI service: research and email drafting with code-verified evidence
├── frontend/   # Next.js web application (landing page and dashboard)
└── README.md
```

| Folder | Description |
| --- | --- |
| [`backend/`](./backend) | The API — FastAPI, an OpenAI-compatible model (Groq by default) and Tavily web search. Stateless. See its [README](./backend/README.md). |
| [`frontend/`](./frontend) | The web app — Next.js (App Router), TypeScript, Tailwind CSS and shadcn/ui. See its [README](./frontend/README.md). |

## Current status

The frontend is connected to the backend: research runs, lead scoring and email drafts all come from the API. The API stores nothing, so leads, runs and drafts are kept in the browser that made them.

Not built yet:

- A database and authentication (there are no accounts)
- Sending email, and CRM / sequencer integrations

## Quick start

Start the API (needs a model key and a Tavily key, see the [backend README](./backend/README.md)):

```bash
cd backend
cp .env.example .env      # set LLM_API_KEY and TAVILY_API_KEY
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
```

Then the web app, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app expects the API at `http://localhost:8000`; set `NEXT_PUBLIC_API_URL` to change that.
