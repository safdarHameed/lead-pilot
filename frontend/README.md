# LeadPilot — Frontend

The web application for LeadPilot, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** and **shadcn/ui** (Base UI primitives), with Lucide icons and a dark/light theme.

It is a client of the LeadPilot API in [`../backend`](../backend) and shows only what that API provides. The API is stateless, so leads, runs and email drafts are saved in the browser's `localStorage`. There are no accounts: the API has no authentication.

## Getting started

Requirements: Node.js 20+ and npm, and the API running (see [`../backend/README.md`](../backend/README.md)).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app calls the API at `http://localhost:8000`. To use another address, set `NEXT_PUBLIC_API_URL` before starting or building, for example in `.env.local`:

```bash
NEXT_PUBLIC_API_URL=https://api.example.com
```

The API must list the frontend's origin in its `CORS_ORIGINS` setting (default `http://localhost:3000`).

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Pages

| Route | Description | API |
| --- | --- | --- |
| `/` | Landing page | — |
| `/dashboard` | Overview: counts, top leads, last run, score distribution | — |
| `/dashboard/research` | Product + ICP form (up to 5 companies per run, the API's `MAX_LEADS`), then the run and its result (leads, verification notes, usage) | `POST /research` |
| `/dashboard/leads` | Leads table: search, filters, sorting, CSV export | — |
| `/dashboard/leads/[id]` | Lead detail: summary, criteria, evidence to approve or reject, email draft | `POST /email` |
| `/dashboard/outreach` | Leads still to draft, and the email drafts | `POST /email` |
| `/dashboard/history` | Past runs with the form used, usage and notes; a run's form can be reused | — |
| `/dashboard/settings` | Sender name for emails, API status, delete saved data | `GET /health` |

The sidebar shows whether the API is reachable and which model it uses (`GET /health`).

## How the two human checkpoints work

1. You read each lead's criteria and quotes, and untick any evidence you do not trust. Only the evidence left ticked is sent to `POST /email`.
2. You edit the draft and copy it into your email client. The app never sends email.

Leads and emails have no status in the app: the API returns every lead as `new` and every email as `draft`, so there is nothing else to show.

## What is kept in the browser

Rejected evidence, email drafts, run history, the research form and the sender name are client state. They live in `localStorage` under the key `leadpilot:v1`, are not shared between browsers or devices, and can be deleted in Settings.

A research run is one request that takes 1–3 minutes and reports no progress. You can move between dashboard pages while it runs, but reloading or closing the tab loses the result.

## Project structure

```
src/
├── app/
│   ├── page.tsx               # Landing page
│   └── dashboard/             # App shell layout + dashboard routes
├── components/
│   ├── marketing/             # Landing page sections
│   ├── dashboard/             # Dashboard features (shell, tables, editor…)
│   ├── shared/                # Providers, logo, theme toggle, select helper
│   └── ui/                    # shadcn/ui components
└── lib/
    ├── types.ts               # API shapes (follow backend/app/schemas.py) and client types
    ├── api.ts                 # fetch calls: /health, /research, /email
    ├── store.ts               # Client state, saved to localStorage (useLeadStore)
    ├── options.ts             # Choices offered by the research form, and MAX_LEADS
    └── utils.ts
```

Theme colors and design tokens live in `src/app/globals.css`.
