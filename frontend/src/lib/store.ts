"use client"

/*
 * Client state of the app. The API is stateless ("the frontend keeps the leads"),
 * so leads, runs and drafts live here and are saved in the browser's localStorage.
 */

import * as React from "react"
import { toast } from "sonner"
import { api, errorMessage, isAbort } from "./api"
import { MAX_LEADS } from "./options"
import type { EmailDraft, Lead, ResearchRequest, ResearchRun, Tone } from "./types"

const STORAGE_KEY = "leadpilot:v1"

export const emptyForm: ResearchRequest = {
  product: "",
  icp: "",
  industries: [],
  regions: [],
  signals: [],
  company_size: null,
  max_leads: MAX_LEADS,
}

export interface ActiveRun {
  status: "running" | "done" | "error"
  startedAt: number
  request: ResearchRequest
  runId?: string
  error?: string
}

interface Saved {
  leads: Lead[]
  runs: ResearchRun[]
  senderName: string
  form: ResearchRequest // the research form as last edited
}

interface State extends Saved {
  activeRun: ActiveRun | null // the request in flight; lost on page reload
  drafting: string[] // lead ids with an email request in flight
}

const EMPTY: State = { leads: [], runs: [], senderName: "", form: emptyForm, activeRun: null, drafting: [] }

let state: State = EMPTY
let loaded = false
let controller: AbortController | null = null
const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const saved = JSON.parse(raw) as Partial<Saved>
    return {
      ...EMPTY,
      leads: Array.isArray(saved.leads) ? saved.leads : [],
      runs: Array.isArray(saved.runs) ? saved.runs : [],
      senderName: typeof saved.senderName === "string" ? saved.senderName : "",
      form: { ...emptyForm, ...saved.form, max_leads: Math.min(MAX_LEADS, saved.form?.max_leads ?? MAX_LEADS) },
    }
  } catch {
    return EMPTY
  }
}

function getSnapshot(): State {
  if (!loaded) {
    loaded = true
    state = load()
  }
  return state
}

function set(patch: Partial<State>) {
  const previous = getSnapshot()
  state = { ...previous, ...patch }
  const changed = (["leads", "runs", "senderName", "form"] as const).some((k) => state[k] !== previous[k])
  if (changed) {
    try {
      const { leads, runs, senderName, form } = state
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ leads, runs, senderName, form } satisfies Saved))
    } catch {
      // storage full or blocked: the state still works for this session
    }
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function patchLead(id: string, patch: (lead: Lead) => Lead) {
  set({ leads: getSnapshot().leads.map((l) => (l.id === id ? patch(l) : l)) })
}

/** Evidence the founder has not rejected: the only evidence an email may use. */
export function approvedEvidence(lead: Lead) {
  return lead.evidence.filter((e) => !lead.excludedEvidence.includes(e.id))
}

const actions = {
  setForm(form: ResearchRequest) {
    set({ form })
  },

  /** POST /research. Takes 1-3 minutes; the result lands in `activeRun`, `leads` and `runs`. */
  async startResearch(request: ResearchRequest) {
    controller?.abort()
    const own = new AbortController()
    controller = own
    const startedAt = Date.now()
    const startedIso = new Date(startedAt).toISOString()
    set({ form: request, activeRun: { status: "running", startedAt, request } })
    try {
      const result = await api.research(request, own.signal)
      const now = new Date().toISOString()
      const leads: Lead[] = result.leads.map((l) => ({
        ...l,
        researchedAt: now,
        excludedEvidence: [],
        email: null,
      }))
      const run: ResearchRun = {
        id: result.run_id,
        request,
        startedAt: startedIso,
        status: "completed",
        leadsFound: leads.length,
        avgScore: leads.length ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length) : 0,
        notes: result.notes,
        usage: result.usage,
        error: null,
      }
      const current = getSnapshot()
      set({
        leads: [...leads, ...current.leads],
        runs: [run, ...current.runs],
        activeRun: { status: "done", startedAt, request, runId: run.id },
      })
      toast.success("Research complete", {
        description: leads.length ? `${leads.length} verified lead${leads.length > 1 ? "s" : ""} ready for review.` : "No company could be verified.",
      })
    } catch (error) {
      if (isAbort(error)) return // cancelled by the founder: cancelResearch() already reset the state
      const message = errorMessage(error)
      const run: ResearchRun = {
        id: `failed-${startedAt.toString(36)}`,
        request,
        startedAt: startedIso,
        status: "failed",
        leadsFound: 0,
        avgScore: 0,
        notes: [],
        usage: null,
        error: message,
      }
      set({
        runs: [run, ...getSnapshot().runs],
        activeRun: { status: "error", startedAt, request, error: message },
      })
      toast.error("Research failed", { description: message })
    } finally {
      if (controller === own) controller = null
    }
  },

  /** Stops waiting for the answer. The server may still finish the run it started. */
  cancelResearch() {
    controller?.abort()
    controller = null
    set({ activeRun: null })
  },

  /** Back to the form after a finished or failed run. */
  resetRun() {
    if (getSnapshot().activeRun?.status !== "running") set({ activeRun: null })
  },

  toggleEvidence(leadId: string, evidenceId: string) {
    patchLead(leadId, (l) => ({
      ...l,
      excludedEvidence: l.excludedEvidence.includes(evidenceId)
        ? l.excludedEvidence.filter((id) => id !== evidenceId)
        : [...l.excludedEvidence, evidenceId],
    }))
  },

  /** POST /email with the approved evidence only. Throws when the request fails. */
  async draftEmail(leadId: string, tone: Tone) {
    const current = getSnapshot()
    const lead = current.leads.find((l) => l.id === leadId)
    if (!lead) throw new Error("Lead not found.")
    const run = current.runs.find((r) => r.id === lead.runId)
    if (!run) throw new Error("The research run of this lead is no longer saved, so its product description is missing.")
    const evidence = approvedEvidence(lead)
    if (!evidence.length) throw new Error("Approve at least one piece of evidence first.")

    set({ drafting: [...current.drafting, leadId] })
    try {
      const result = await api.email({
        product: run.request.product,
        company: lead.company,
        summary: lead.summary,
        evidence: evidence.map((e) => ({ id: e.id, snippet: e.snippet, title: e.title, url: e.url })),
        tone,
        sender_name: current.senderName.trim() || null,
      })
      patchLead(leadId, (l) => ({
        ...l,
        email: {
          subject: result.subject,
          body: result.body,
          tone: result.tone,
          usedEvidenceIds: result.used_evidence_ids,
          warnings: result.warnings,
          updatedAt: new Date().toISOString(),
        },
      }))
    } finally {
      set({ drafting: getSnapshot().drafting.filter((id) => id !== leadId) })
    }
  },

  updateEmail(leadId: string, patch: Partial<EmailDraft>) {
    patchLead(leadId, (l) =>
      l.email ? { ...l, email: { ...l.email, ...patch, updatedAt: new Date().toISOString() } } : l
    )
  },

  setSenderName(senderName: string) {
    set({ senderName })
  },

  /** Removes every lead, run and draft saved in this browser. */
  clearAll() {
    const { senderName, activeRun, drafting } = getSnapshot()
    set({ ...EMPTY, senderName, activeRun: activeRun?.status === "running" ? activeRun : null, drafting })
  },
}

export function useLeadStore() {
  const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
  return { ...snapshot, ...actions }
}

const never = () => () => {}

/** False on the server and during hydration, true once the saved state is readable. */
export function useHydrated() {
  return React.useSyncExternalStore(never, () => true, () => false)
}
