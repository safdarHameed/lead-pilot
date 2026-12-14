"use client"

import * as React from "react"
import { buildEmail, initialActivity, initialLeads, initialRuns, leadHooks } from "./data"
import type { Activity, EmailDraft, Lead, LeadStatus, ResearchRun } from "./types"

interface LeadStore {
  leads: Lead[]
  runs: ResearchRun[]
  activity: Activity[]
  getLead: (id: string) => Lead | undefined
  setStatus: (ids: string[], status: LeadStatus) => void
  updateEmail: (id: string, patch: Partial<EmailDraft>) => void
  regenerateEmail: (id: string, tone: EmailDraft["tone"]) => void
  addRun: (run: ResearchRun) => void
  logActivity: (a: Omit<Activity, "id" | "time">) => void
}

const Ctx = React.createContext<LeadStore | null>(null)

export function LeadStoreProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = React.useState<Lead[]>(initialLeads)
  const [runs, setRuns] = React.useState<ResearchRun[]>(initialRuns)
  const [activity, setActivity] = React.useState<Activity[]>(initialActivity)

  const logActivity = React.useCallback((a: Omit<Activity, "id" | "time">) => {
    setActivity((prev) => [{ ...a, id: crypto.randomUUID(), time: "Just now" }, ...prev].slice(0, 20))
  }, [])

  const value = React.useMemo<LeadStore>(
    () => ({
      leads,
      runs,
      activity,
      getLead: (id) => leads.find((l) => l.id === id),
      setStatus: (ids, status) =>
        setLeads((prev) => prev.map((l) => (ids.includes(l.id) ? { ...l, status } : l))),
      updateEmail: (id, patch) =>
        setLeads((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, email: { ...l.email, ...patch, updatedAt: "Just now" } } : l
          )
        ),
      regenerateEmail: (id, tone) =>
        setLeads((prev) =>
          prev.map((l) => {
            if (l.id !== id) return l
            const h = leadHooks[id] ?? { pain: "scaling outbound research", hook: "your recent growth" }
            const next = buildEmail(l, h.pain, h.hook, tone)
            return { ...l, email: { ...l.email, ...next, tone, status: "draft", updatedAt: "Just now" } }
          })
        ),
      addRun: (run) => setRuns((prev) => [run, ...prev]),
      logActivity,
    }),
    [leads, runs, activity, logActivity]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLeadStore() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error("useLeadStore must be used inside LeadStoreProvider")
  return ctx
}
