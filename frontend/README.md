# LeadPilot — Frontend

The web application for LeadPilot, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** and **shadcn/ui** (Base UI primitives), with Lucide icons and a dark/light theme.

> This is a frontend prototype. All data is fictional sample data held in client-side state — there is no backend or AI integration yet, and changes reset on page reload.

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Pages

| Route | Description |
| --- | --- |
| `/` | Landing page — hero, product preview, features, how it works, benefits, pricing |
| `/login`, `/signup`, `/forgot-password` | Authentication screens with validation and loading states |
| `/dashboard` | Overview — metrics, pipeline chart, agent status, top leads, recent activity |
| `/dashboard/research` | Product + ICP form and a simulated live agent run (steps, log, discovered leads) |
| `/dashboard/leads` | Leads table — status tabs, search, filters, sorting, bulk actions, CSV export, pagination |
| `/dashboard/leads/[id]` | Lead detail — company research, score breakdown, evidence, outreach draft |
| `/dashboard/outreach` | Email review queue — edit, change tone, regenerate, approve and send |
| `/dashboard/history` | Past research runs with ICP details and results |
| `/dashboard/settings` | Profile, workspace/ICP defaults, agent scoring, notifications, integrations, billing |

The login form is pre-filled for the demo; any valid email and a password of 6+ characters will sign you in.

## Project structure

```
src/
├── app/
│   ├── page.tsx               # Landing page
│   ├── (auth)/                # Login, sign-up, forgot password
│   └── dashboard/             # App shell layout + dashboard routes
├── components/
│   ├── marketing/             # Landing page sections
│   ├── auth/                  # Auth layout and forms
│   ├── dashboard/             # Dashboard features (shell, tables, editor, charts…)
│   ├── shared/                # Providers, logo, theme toggle, select helper
│   └── ui/                    # shadcn/ui components
└── lib/
    ├── types.ts               # Domain types (Lead, ResearchRun, EmailDraft…)
    ├── data.ts                # Sample data
    ├── store.tsx              # Client-side state (React context)
    └── utils.ts
```

## Connecting a backend

All reads and mutations go through the `useLeadStore()` hook in `src/lib/store.tsx` (`setStatus`, `updateEmail`, `regenerateEmail`, `addRun`, …). Replacing those implementations with API calls is the main integration point — page components don't need to change.

Theme colors and design tokens live in `src/app/globals.css`.
