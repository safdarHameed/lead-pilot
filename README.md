# LeadPilot — AI Lead Research & Qualification Agent

LeadPilot is an AI-powered sales research assistant. You describe your product and ideal customer profile (ICP); the agent researches companies, scores each one against your criteria with transparent reasoning and cited evidence, and drafts personalized outreach emails that a human reviews and approves before anything is sent.

## Repository structure

```
lead-pilot/
├── frontend/   # Next.js web application (landing page, auth, dashboard)
└── README.md
```

| Folder | Description |
| --- | --- |
| [`frontend/`](./frontend) | The web app — Next.js (App Router), TypeScript, Tailwind CSS and shadcn/ui. See its [README](./frontend/README.md). |

## Current status

The frontend is a complete, navigable prototype running on realistic sample data with client-side state. There is **no backend or AI API integration yet** — research runs, scoring and email generation are simulated in the browser.

Planned next steps:

- Backend API and database for workspaces, leads, research runs and email drafts
- Authentication
- AI research agent (company search, enrichment, scoring, email drafting)
- CRM / sequencer integrations (HubSpot, Salesforce, Outreach)

## Quick start

```bash
cd frontend
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).
