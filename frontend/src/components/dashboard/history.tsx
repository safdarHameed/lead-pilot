"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertTriangle, CheckCircle2, ChevronDown, Clock, Copy, Globe2, History as HistoryIcon, Info, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useHydrated, useLeadStore } from "@/lib/store"
import type { ResearchRun } from "@/lib/types"
import { cn, formatDateTime, formatSeconds, runName } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar } from "./lead-badges"
import { PageSkeleton } from "./page-skeleton"

function RunStatus({ status }: { status: ResearchRun["status"] }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="size-3" /> Completed
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
      <AlertTriangle className="size-3" /> Failed
    </span>
  )
}

export function History() {
  const router = useRouter()
  const hydrated = useHydrated()
  const { runs, leads, setForm, resetRun, activeRun } = useLeadStore()
  const [q, setQ] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const [picked, setOpen] = React.useState<string | null | undefined>(undefined)

  if (!hydrated) return <PageSkeleton />

  const open = picked === undefined ? (runs[0]?.id ?? null) : picked

  const list = runs
    .filter((r) => status === "all" || r.status === status)
    .filter((r) => `${runName(r.request)} ${r.request.product} ${r.request.icp} ${r.id}`.toLowerCase().includes(q.toLowerCase()))

  const totals = {
    runs: runs.length,
    leads: runs.reduce((a, r) => a + r.leadsFound, 0),
    searches: runs.reduce((a, r) => a + (r.usage?.searches ?? 0), 0),
    calls: runs.reduce((a, r) => a + (r.usage?.llm_calls ?? 0), 0),
  }

  return (
    <PageContainer>
      <PageHeader
        title="Research history"
        description="Every run made from this browser: what you asked for, what it found and what it cost."
        actions={
          <Link href="/dashboard/research" className={buttonVariants()}>
            <Plus className="size-4" /> New research
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { k: "Total runs", v: totals.runs },
          { k: "Leads found", v: totals.leads },
          { k: "Web searches", v: totals.searches },
          { k: "Model calls", v: totals.calls },
        ].map((s) => (
          <Card key={s.k} className="px-5">
            <div className="text-xs text-muted-foreground">{s.k}</div>
            <div className="text-2xl font-semibold tabular-nums">{s.v}</div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8 sm:max-w-xs" placeholder="Search runs…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <SimpleSelect
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All statuses" },
            { value: "completed", label: "Completed" },
            { value: "failed", label: "Failed" },
          ]}
        />
      </div>

      <div className="space-y-3">
        {runs.length === 0 ? (
          <Card className="items-center py-14 text-center">
            <HistoryIcon className="size-8 text-muted-foreground/50" />
            <div className="text-sm font-medium">No runs yet</div>
            <p className="text-sm text-muted-foreground">Your research runs will be listed here.</p>
          </Card>
        ) : (
          list.length === 0 && <Card className="py-14 text-center text-sm text-muted-foreground">No runs match your filters.</Card>
        )}
        {list.map((r) => {
          const expanded = open === r.id
          const runLeads = leads.filter((l) => l.runId === r.id).sort((a, b) => b.score - a.score)
          const req = r.request
          return (
            <Card key={r.id} className="gap-0 py-0 transition-shadow hover:shadow-md">
              <button
                onClick={() => setOpen(expanded ? null : r.id)}
                className="flex w-full flex-col gap-3 p-5 text-left md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{runName(req)}</span>
                    <RunStatus status={r.status} />
                    {r.status === "completed" && <span className="font-mono text-[11px] text-muted-foreground">{r.id}</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" /> {formatDateTime(r.startedAt)}
                      {r.usage && ` · ${formatSeconds(r.usage.seconds)}`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe2 className="size-3" /> {req.regions.join(", ") || "Any region"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.leadsFound}</div>
                    <div className="text-[11px] text-muted-foreground">Leads</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.leadsFound ? r.avgScore : "—"}</div>
                    <div className="text-[11px] text-muted-foreground">Avg score</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.usage ? (r.usage.prompt_tokens + r.usage.completion_tokens).toLocaleString() : "—"}</div>
                    <div className="text-[11px] text-muted-foreground">Tokens</div>
                  </div>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")} />
                </div>
              </button>
              {expanded && (
                <CardContent className="border-t border-border/70 py-5 animate-in fade-in slide-in-from-top-1">
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-3 text-sm">
                      <div>
                        <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Product</div>
                        <p className="mt-1">{req.product}</p>
                      </div>
                      <div>
                        <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Ideal customer profile</div>
                        <p className="mt-1">{req.icp}</p>
                      </div>
                      <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
                        {[
                          ["Industries", req.industries.join(", ") || "Any"],
                          ["Company size", req.company_size ?? "Any"],
                          ["Buying signals", req.signals.join(", ") || "None"],
                          ["Companies asked", `Up to ${req.max_leads}`],
                          ["Web searches", r.usage ? String(r.usage.searches) : "—"],
                          ["Model calls", r.usage ? String(r.usage.llm_calls) : "—"],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <dt className="text-xs text-muted-foreground">{k}</dt>
                            <dd className="font-medium">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={activeRun?.status === "running"}
                          onClick={() => {
                            resetRun()
                            setForm(req)
                            toast.success("Form filled from this run")
                            router.push("/dashboard/research")
                          }}
                        >
                          <Copy /> Reuse this form
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Leads</div>
                        {r.status === "failed" ? (
                          <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm break-words">{r.error}</div>
                        ) : runLeads.length === 0 ? (
                          <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                            {r.leadsFound === 0 ? "No company could be verified in this run." : "The leads of this run are no longer saved."}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {runLeads.map((l) => (
                              <Link
                                key={l.id}
                                href={`/dashboard/leads/${l.id}`}
                                className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50"
                              >
                                <CompanyAvatar name={l.company} className="size-7" />
                                <span className="flex-1 truncate text-sm font-medium">{l.company}</span>
                                <ScoreBar score={l.score} />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                      {r.notes.length > 0 && (
                        <div>
                          <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Verification notes</div>
                          <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                            {r.notes.map((n, i) => (
                              <li key={i} className="flex gap-2">
                                <Info className="mt-0.5 size-3.5 shrink-0 text-amber-500" /> <span>{n}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </PageContainer>
  )
}
