"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Bot, Clock, Mail, Sparkles, Target, TrendingUp, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLeadStore } from "@/lib/store"
import { pipelineSeries } from "@/lib/data"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { AreaChart, Sparkline } from "./charts"
import { ActivityFeed } from "./activity-feed"
import { CompanyAvatar, ScoreBar, StatusBadge } from "./lead-badges"

const ranges = {
  "30d": { mult: 1, label: "last 30 days" },
  "90d": { mult: 2.6, label: "last 90 days" },
  "12m": { mult: 8.4, label: "last 12 months" },
}

export function Overview() {
  const { leads, activity, runs } = useLeadStore()
  const [range, setRange] = React.useState<keyof typeof ranges>("30d")
  const m = ranges[range].mult

  const qualified = leads.filter((l) => l.status === "qualified" || l.status === "contacted").length
  const drafts = leads.filter((l) => l.email.status === "draft" && l.status !== "disqualified").length
  const lastRun = runs[0]

  const stats = [
    { label: "Total leads", value: Math.round(1284 * m).toLocaleString(), delta: "+18.2%", icon: Users, spark: [12, 18, 15, 22, 28, 26, 34, 40] },
    { label: "Qualified leads", value: Math.round(412 * m + qualified).toLocaleString(), delta: "+24.5%", icon: Target, spark: [5, 8, 7, 11, 14, 13, 18, 22] },
    { label: "Qualification rate", value: "32.1%", delta: "+3.4pt", icon: TrendingUp, spark: [24, 26, 25, 28, 27, 30, 31, 32] },
    { label: "Reply rate", value: "31.4%", delta: "+6.2pt", icon: Mail, spark: [18, 20, 22, 21, 25, 27, 29, 31] },
  ]

  const top = [...leads].filter((l) => l.status !== "disqualified").sort((a, b) => b.score - a.score).slice(0, 5)

  const buckets = [
    { label: "90–100", min: 90, max: 101 },
    { label: "80–89", min: 80, max: 90 },
    { label: "70–79", min: 70, max: 80 },
    { label: "60–69", min: 60, max: 70 },
    { label: "<60", min: 0, max: 60 },
  ].map((b) => ({ ...b, count: leads.filter((l) => l.score >= b.min && l.score < b.max).length }))
  const maxBucket = Math.max(...buckets.map((b) => b.count))

  return (
    <PageContainer>
      <PageHeader
        title="Good morning, Alex"
        description={`Here's what your research agent found in the ${ranges[range].label}.`}
        actions={
          <Tabs value={range} onValueChange={(v) => setRange(v as keyof typeof ranges)}>
            <TabsList>
              <TabsTrigger value="30d">30 days</TabsTrigger>
              <TabsTrigger value="90d">90 days</TabsTrigger>
              <TabsTrigger value="12m">12 months</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="gap-0 py-0">
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {s.label}
                <s.icon className="size-4" />
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <div className="text-2xl font-semibold tracking-tight tabular-nums">{s.value}</div>
                  <div className="mt-1 inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <ArrowUpRight className="size-3" /> {s.delta}
                    <span className="ml-1 font-normal text-muted-foreground">vs prior</span>
                  </div>
                </div>
                <Sparkline values={s.spark} className="text-brand" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline growth</CardTitle>
            <CardDescription>Researched vs. qualified leads per month</CardDescription>
            <div data-slot="card-action" className="col-start-2 row-span-2 row-start-1 flex items-center gap-4 self-start justify-self-end text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1" /> Researched</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-3" /> Qualified</span>
            </div>
          </CardHeader>
          <CardContent>
            <AreaChart
              data={pipelineSeries.map((p) => ({ ...p, leads: Math.round(p.leads * m), qualified: Math.round(p.qualified * m) }))}
              series={[
                { key: "leads", label: "Researched", color: "var(--chart-1)" },
                { key: "qualified", label: "Qualified", color: "var(--chart-3)" },
              ]}
            />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-brand/15 blur-3xl" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="size-4 text-brand" /> Agent status
            </CardTitle>
            <CardDescription>Last run: {lastRun.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { k: "Sources", v: lastRun.sourcesScanned.toLocaleString() },
                { k: "Found", v: lastRun.leadsFound },
                { k: "Qualified", v: lastRun.qualified },
              ].map((x) => (
                <div key={x.k} className="rounded-lg border border-border/70 bg-muted/30 py-2.5">
                  <div className="text-lg font-semibold tabular-nums">{x.v}</div>
                  <div className="text-[11px] text-muted-foreground">{x.k}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/70 p-3 text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4" /> {lastRun.startedAt}
              </span>
              <span className="font-medium">{lastRun.duration}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
              <span className="flex items-center gap-2">
                <Sparkles className="size-4 text-amber-500" /> {drafts} drafts awaiting review
              </span>
              <Link href="/dashboard/outreach" className="text-xs font-medium text-brand hover:underline">
                Review
              </Link>
            </div>
            <Link href="/dashboard/research" className={cn(buttonVariants(), "w-full")}>
              <Sparkles className="size-4" /> Start new research
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top qualified leads</CardTitle>
            <CardDescription>Highest scoring accounts across all runs</CardDescription>
            <Link
              href="/dashboard/leads"
              data-slot="card-action"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "col-start-2 row-span-2 row-start-1 self-start justify-self-end")}
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="px-2 sm:px-3">
            {top.map((l) => (
              <Link
                key={l.id}
                href={`/dashboard/leads/${l.id}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/50"
              >
                <CompanyAvatar name={l.company} color={l.color} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{l.company}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {l.industry} · {l.employees} employees · {l.location}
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
                <StatusBadge status={l.status} />
              </Link>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Score distribution</CardTitle>
              <CardDescription>{leads.length} leads in workspace</CardDescription>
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

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Agent and team events</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-x-6 px-2 sm:px-3 md:grid-cols-2">
          <ActivityFeed items={activity.slice(0, 4)} />
          <ActivityFeed items={activity.slice(4, 8)} />
        </CardContent>
      </Card>
    </PageContainer>
  )
}
