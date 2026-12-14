"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronDown, Clock, Copy, Globe2, Loader2, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useLeadStore } from "@/lib/store"
import type { ResearchRun } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar } from "./lead-badges"

function RunStatus({ status }: { status: ResearchRun["status"] }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="size-3" /> Completed
      </span>
    )
  if (status === "running")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
        <Loader2 className="size-3 animate-spin" /> Running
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
  const { runs, leads } = useLeadStore()
  const [q, setQ] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const [open, setOpen] = React.useState<string | null>(runs[0]?.id ?? null)

  const list = runs
    .filter((r) => status === "all" || r.status === status)
    .filter((r) => `${r.name} ${r.icp} ${r.industries.join(" ")}`.toLowerCase().includes(q.toLowerCase()))

  const totals = {
    runs: runs.length,
    leads: runs.reduce((a, r) => a + r.leadsFound, 0),
    qualified: runs.reduce((a, r) => a + r.qualified, 0),
    sources: runs.reduce((a, r) => a + r.sourcesScanned, 0),
  }

  return (
    <PageContainer>
      <PageHeader
        title="Research history"
        description="Every agent run, the ICP it used and what it found."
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
          { k: "Qualified", v: totals.qualified },
          { k: "Sources scanned", v: totals.sources.toLocaleString() },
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
        {list.length === 0 && (
          <Card className="py-14 text-center text-sm text-muted-foreground">No runs match your filters.</Card>
        )}
        {list.map((r) => {
          const expanded = open === r.id
          const runLeads = leads.filter((l) => l.runId === r.id).sort((a, b) => b.score - a.score)
          return (
            <Card key={r.id} className="gap-0 py-0 transition-shadow hover:shadow-md">
              <button
                onClick={() => setOpen(expanded ? null : r.id)}
                className="flex w-full flex-col gap-3 p-5 text-left md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.name}</span>
                    <RunStatus status={r.status} />
                    <span className="font-mono text-[11px] text-muted-foreground">{r.id}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" /> {r.startedAt} · {r.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe2 className="size-3" /> {r.regions.join(", ")}
                    </span>
                    <span>{r.industries.join(", ")}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.leadsFound}</div>
                    <div className="text-[11px] text-muted-foreground">Leads</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.qualified}</div>
                    <div className="text-[11px] text-muted-foreground">Qualified</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold tabular-nums">{r.avgScore || "—"}</div>
                    <div className="text-[11px] text-muted-foreground">Avg score</div>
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
                        <p className="mt-1">{r.product}</p>
                      </div>
                      <div>
                        <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Ideal customer profile</div>
                        <p className="mt-1">{r.icp}</p>
                      </div>
                      <div className="flex gap-6">
                        <div>
                          <div className="text-xs text-muted-foreground">Company size</div>
                          <div className="font-medium">{r.companySize}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Sources scanned</div>
                          <div className="font-medium">{r.sourcesScanned.toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            toast.success("ICP copied to a new research run")
                            router.push("/dashboard/research")
                          }}
                        >
                          <Copy /> Re-run with this ICP
                        </Button>
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Top results
                      </div>
                      {r.status === "failed" ? (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm">
                          The run stopped after a data provider timeout. No credits were consumed.
                        </div>
                      ) : runLeads.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                          Results from this run were merged into your workspace leads.
                          <Link href="/dashboard/leads" className="ml-1 font-medium text-brand hover:underline">
                            View leads
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {runLeads.slice(0, 4).map((l) => (
                            <Link
                              key={l.id}
                              href={`/dashboard/leads/${l.id}`}
                              className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50"
                            >
                              <CompanyAvatar name={l.company} color={l.color} className="size-7" />
                              <span className="flex-1 truncate text-sm font-medium">{l.company}</span>
                              <ScoreBar score={l.score} />
                            </Link>
                          ))}
                          <Link href="/dashboard/leads" className="inline-flex items-center gap-1 px-2 pt-2 text-xs font-medium text-brand hover:underline">
                            All leads from this run <ArrowRight className="size-3" />
                          </Link>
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
