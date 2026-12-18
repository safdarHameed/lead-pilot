"use client"

import Link from "next/link"
import { ArrowRight, Bot, Clock, Gauge, Inbox, Loader2, Sparkles, Target, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { useHydrated, useLeadStore } from "@/lib/store"
import { cn, formatDateTime, formatSeconds, runName } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar } from "./lead-badges"
import { PageSkeleton } from "./page-skeleton"

export function Overview() {
  const hydrated = useHydrated()
  const { leads, runs, activeRun } = useLeadStore()
  if (!hydrated) return <PageSkeleton />

  const running = activeRun?.status === "running"

  if (leads.length === 0 && runs.length === 0) {
    return (
      <PageContainer className="flex min-h-[70vh] flex-col items-center justify-center text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10">
          {running ? <Loader2 className="size-6 animate-spin text-brand" /> : <Sparkles className="size-6 text-brand" />}
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{running ? "Your first run is in progress" : "No research yet"}</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Describe your product and ideal customer. The agent finds matching companies on the web, checks each
          criterion against exact quotes, and drafts emails from the evidence you approve.
        </p>
        <Link href="/dashboard/research" className={cn(buttonVariants(), "mt-6")}>
          <Sparkles className="size-4" /> {running ? "View the run" : "Start your first research"}
        </Link>
      </PageContainer>
    )
  }

  const avgScore = leads.length ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length) : 0
  const drafts = leads.filter((l) => l.email).length
  const withEvidence = leads.filter((l) => l.evidence.length > 0).length
  const lastRun = runs[0]

  const stats = [
    { label: "Leads researched", value: leads.length, icon: Users },
    { label: "Leads with evidence", value: withEvidence, icon: Target },
    { label: "Average score", value: avgScore, icon: Gauge },
    { label: "Email drafts", value: drafts, icon: Inbox },
  ]

  const top = [...leads].sort((a, b) => b.score - a.score).slice(0, 5)

  const buckets = [
    { label: "85–100", min: 85, max: 101 },
    { label: "70–84", min: 70, max: 85 },
    { label: "55–69", min: 55, max: 70 },
    { label: "<55", min: 0, max: 55 },
  ].map((b) => ({ ...b, count: leads.filter((l) => l.score >= b.min && l.score < b.max).length }))
  const maxBucket = Math.max(...buckets.map((b) => b.count))

  return (
    <PageContainer>
      <PageHeader
        title="Overview"
        description={`${leads.length} lead${leads.length === 1 ? "" : "s"} from ${runs.length} research run${runs.length === 1 ? "" : "s"}, saved in this browser.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="gap-0 py-0">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {s.label}
                <s.icon className="size-4" />
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top leads</CardTitle>
            <CardDescription>Highest share of criteria met, across all runs</CardDescription>
            <Link
              href="/dashboard/leads"
              data-slot="card-action"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "col-start-2 row-span-2 row-start-1 self-start justify-self-end")}
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="px-2 sm:px-3">
            {top.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">No leads yet.</p>
            ) : (
              top.map((l) => (
                <Link
                  key={l.id}
                  href={`/dashboard/leads/${l.id}`}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/50"
                >
                  <CompanyAvatar name={l.company} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{l.company}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {l.industry} · {l.location}
                    </div>
                  </div>
                  <div className="hidden gap-1.5 md:flex">
                    {l.tags.slice(0, 2).map((t) => (
                      <span key={t} className="rounded-md border border-border/70 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                        {t}
                      </span>
                    ))}
                  </div>
                  <ScoreBar score={l.score} className="hidden sm:flex" />
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-brand/15 blur-3xl" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="size-4 text-brand" /> {running ? "Run in progress" : "Last run"}
              </CardTitle>
              <CardDescription>{activeRun?.status === "running" ? runName(activeRun.request) : lastRun ? runName(lastRun.request) : "No runs yet"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!running && lastRun && (
                <>
                  {lastRun.status === "failed" ? (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs break-words">{lastRun.error}</div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { k: "Leads", v: lastRun.leadsFound },
                        { k: "Searches", v: lastRun.usage?.searches ?? "—" },
                        { k: "Model calls", v: lastRun.usage?.llm_calls ?? "—" },
                      ].map((x) => (
                        <div key={x.k} className="rounded-lg border border-border/70 bg-muted/30 py-2.5">
                          <div className="text-lg font-semibold tabular-nums">{x.v}</div>
                          <div className="text-[11px] text-muted-foreground">{x.k}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between rounded-lg border border-border/70 p-3 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="size-4" /> {formatDateTime(lastRun.startedAt)}
                    </span>
                    {lastRun.usage && <span className="font-medium">{formatSeconds(lastRun.usage.seconds)}</span>}
                  </div>
                </>
              )}
              {drafts > 0 && (
                <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
                  <span className="flex items-center gap-2">
                    <Sparkles className="size-4 text-amber-500" /> {drafts} email draft{drafts === 1 ? "" : "s"}
                  </span>
                  <Link href="/dashboard/outreach" className="text-xs font-medium text-brand hover:underline">
                    Open
                  </Link>
                </div>
              )}
              <Link href="/dashboard/research" className={cn(buttonVariants(), "w-full")}>
                {running ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {running ? "View the run" : "Start new research"}
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Score distribution</CardTitle>
              <CardDescription>Share of criteria met, per lead</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {buckets.map((b) => (
                <div key={b.label} className="flex items-center gap-3 text-xs">
                  <span className="w-12 text-muted-foreground tabular-nums">{b.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-gradient transition-all duration-700"
                      style={{ width: `${(b.count / (maxBucket || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="w-4 text-right font-medium tabular-nums">{b.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
