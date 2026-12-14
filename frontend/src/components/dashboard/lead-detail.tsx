"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DollarSign,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  Mail,
  MapPin,
  Newspaper,
  Quote,
  RefreshCw,
  Rocket,
  SearchX,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useLeadStore } from "@/lib/store"
import type { EvidenceType, LeadStatus } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PageContainer } from "./app-shell"
import { CompanyAvatar, ScoreRing, StatusBadge, scoreTone, statusMeta, statusOrder } from "./lead-badges"
import { EmailEditor } from "./email-editor"

const evidenceIcon: Record<EvidenceType, React.ElementType> = {
  news: Newspaper,
  hiring: Briefcase,
  tech: Cpu,
  funding: DollarSign,
  social: Link2,
  website: Globe,
}

export function LeadDetail({ id, initialTab = "overview" }: { id: string; initialTab?: string }) {
  const { leads, getLead, setStatus, logActivity } = useLeadStore()
  const lead = getLead(id)
  const [tab, setTab] = React.useState(initialTab)
  const [refreshing, setRefreshing] = React.useState(false)

  if (!lead) {
    return (
      <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <SearchX className="size-10 text-muted-foreground/50" />
        <h1 className="mt-4 text-xl font-semibold">Lead not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">It may have been removed or belongs to another workspace.</p>
        <Link href="/dashboard/leads" className={cn(buttonVariants({ variant: "outline" }), "mt-6")}>
          <ArrowLeft className="size-4" /> Back to leads
        </Link>
      </PageContainer>
    )
  }

  const idx = leads.findIndex((l) => l.id === id)
  const prev = leads[idx - 1]
  const next = leads[idx + 1]
  const tone = scoreTone(lead.score)

  const facts = [
    { icon: Users, label: "Employees", value: lead.employees },
    { icon: DollarSign, label: "Revenue (est.)", value: lead.revenue },
    { icon: Rocket, label: "Funding", value: lead.funding },
    { icon: MapPin, label: "Headquarters", value: lead.location },
    { icon: Calendar, label: "Founded", value: String(lead.founded) },
    { icon: Building2, label: "Industry", value: lead.industry },
  ]

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <Link href="/dashboard/leads" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> All leads
        </Link>
        <div className="flex items-center gap-1">
          {prev ? (
            <Link href={`/dashboard/leads/${prev.id}`} aria-label="Previous lead" className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
              <ChevronLeft />
            </Link>
          ) : (
            <Button variant="ghost" size="icon-sm" disabled aria-label="Previous lead">
              <ChevronLeft />
            </Button>
          )}
          <span className="text-xs text-muted-foreground tabular-nums">
            {idx + 1} / {leads.length}
          </span>
          {next ? (
            <Link href={`/dashboard/leads/${next.id}`} aria-label="Next lead" className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
              <ChevronRight />
            </Link>
          ) : (
            <Button variant="ghost" size="icon-sm" disabled aria-label="Next lead">
              <ChevronRight />
            </Button>
          )}
        </div>
      </div>

      {/* Header */}
      <Card className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-20"
          style={{ background: `linear-gradient(90deg, ${lead.color}, transparent)` }}
        />
        <CardContent className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <CompanyAvatar name={lead.company} color={lead.color} className="size-14 rounded-xl text-lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">{lead.company}</h1>
                <StatusBadge status={lead.status} />
              </div>
              <a
                href={`https://${lead.domain}`}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                {lead.domain} <ExternalLink className="size-3" />
              </a>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {lead.tags.map((t) => (
                  <span key={t} className="rounded-md border border-border/80 bg-background/60 px-2 py-0.5 text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5 md:border-l md:border-border/70 md:pl-6">
            <ScoreRing score={lead.score} />
            <div className="space-y-2">
              <div>
                <div className={cn("text-sm font-medium", tone.text)}>{tone.label}</div>
                <div className="text-xs text-muted-foreground">Researched {lead.researchedAt}</div>
              </div>
              <div className="flex gap-2">
                <SimpleSelect
                  size="sm"
                  className="min-w-32"
                  value={lead.status}
                  onChange={(v) => {
                    setStatus([lead.id], v as LeadStatus)
                    if (v === "qualified")
                      logActivity({ kind: "qualified", title: `${lead.company} qualified`, detail: `Score ${lead.score} · marked by you`, leadId: lead.id })
                    toast.success(`Status changed to ${statusMeta[v as LeadStatus].label}`)
                  }}
                  options={statusOrder.map((s) => ({ value: s, label: statusMeta[s].label }))}
                />
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Re-run research"
                  onClick={() => {
                    setRefreshing(true)
                    setTimeout(() => {
                      setRefreshing(false)
                      toast.success("Research refreshed", { description: "No new signals since last run." })
                    }, 1200)
                  }}
                >
                  <RefreshCw className={cn(refreshing && "animate-spin")} />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList variant="line" className="h-9">
          <TabsTrigger value="overview" className="px-3">Overview</TabsTrigger>
          <TabsTrigger value="qualification" className="px-3">Qualification</TabsTrigger>
          <TabsTrigger value="evidence" className="px-3">
            Evidence <span className="text-xs text-muted-foreground">{lead.evidence.length}</span>
          </TabsTrigger>
          <TabsTrigger value="outreach" className="px-3">Outreach</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Company research</CardTitle>
                  <CardDescription>Summary generated from {lead.evidence.length} sources</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="leading-relaxed">{lead.summary}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {facts.map((f) => (
                      <div key={f.label} className="rounded-lg border border-border/70 bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <f.icon className="size-3.5" /> {f.label}
                        </div>
                        <div className="mt-1 truncate text-sm font-medium">{f.value}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Quote className="size-4 text-brand" /> Why this lead
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="leading-relaxed text-muted-foreground">{lead.reasoning}</p>
                  <Button variant="link" className="mt-2 h-auto px-0" onClick={() => setTab("qualification")}>
                    See full score breakdown →
                  </Button>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recommended contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className="bg-muted text-sm font-medium">{lead.contact.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{lead.contact.name}</div>
                      <div className="text-xs text-muted-foreground">{lead.contact.title}</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-4" /> {lead.contact.email}
                      <span className="ml-auto rounded bg-emerald-500/10 px-1.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        Verified
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Link2 className="size-4" /> linkedin.com/in/{lead.contact.name.toLowerCase().replace(/\s/g, "-")}
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setTab("outreach")}>
                    <Mail /> Review outreach draft
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Tech stack</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5">
                  {lead.techStack.map((t) => (
                    <span key={t} className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                      {t}
                    </span>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* QUALIFICATION */}
        <TabsContent value="qualification" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Score breakdown</CardTitle>
                <CardDescription>Weighted against your ICP criteria</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {lead.criteria.map((c) => {
                  const pct = (c.score / c.max) * 100
                  return (
                    <div key={c.label}>
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="font-medium">{c.label}</span>
                        <span className="tabular-nums text-muted-foreground">
                          <span className="font-medium text-foreground">{c.score}</span> / {c.max}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                        <div className={cn("h-full rounded-full transition-all duration-700", scoreTone(pct).bar)} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">{c.note}</p>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Agent reasoning</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <ScoreRing score={lead.score} size={64} />
                  <div>
                    <div className={cn("font-medium", tone.text)}>{tone.label}</div>
                    <div className="text-xs text-muted-foreground">Confidence: high</div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{lead.reasoning}</p>
                <div className="space-y-2 rounded-lg border border-border/70 bg-muted/20 p-3 text-sm">
                  <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Key signals</div>
                  {lead.evidence.slice(0, 3).map((e) => (
                    <div key={e.id} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                      <span className="text-xs">{e.snippet}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* EVIDENCE */}
        <TabsContent value="evidence" className="mt-4">
          <div className="grid gap-3 md:grid-cols-2">
            {lead.evidence.map((e) => {
              const Icon = evidenceIcon[e.type]
              return (
                <Card key={e.id} className="transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10">
                        <Icon className="size-4 text-brand" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{e.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {e.source} · {e.date}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-medium",
                          e.confidence >= 90
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : e.confidence >= 80
                              ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        )}
                      >
                        {e.confidence}% confidence
                      </span>
                    </div>
                    <p className="border-l-2 border-brand/40 pl-3 text-sm leading-relaxed text-muted-foreground">{e.snippet}</p>
                    <button
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                      onClick={() => toast("Opening source (demo)", { description: `${e.source} for ${lead.domain}` })}
                    >
                      <FileText className="size-3" /> View source
                    </button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* OUTREACH */}
        <TabsContent value="outreach" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
            <EmailEditor lead={lead} />
            <Card className="self-start">
              <CardHeader>
                <CardTitle>Personalization used</CardTitle>
                <CardDescription>Facts the agent referenced</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {lead.evidence.slice(0, 3).map((e) => {
                  const Icon = evidenceIcon[e.type]
                  return (
                    <div key={e.id} className="flex gap-2.5 text-xs">
                      <Icon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      <span className="text-muted-foreground">{e.snippet}</span>
                    </div>
                  )
                })}
                <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                  Human approval is required before any email is sent. You can change this in Settings → Agent.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
