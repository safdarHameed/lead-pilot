"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DollarSign,
  ExternalLink,
  Globe,
  Hash,
  Link2,
  Mail,
  MapPin,
  Newspaper,
  Quote,
  SearchX,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { approvedEvidence, useHydrated, useLeadStore } from "@/lib/store"
import type { EvidenceType } from "@/lib/types"
import { cn, timeAgo } from "@/lib/utils"
import { PageContainer } from "./app-shell"
import { CompanyAvatar, CriterionStatusLabel, ScoreRing, companyColor, scoreTone } from "./lead-badges"
import { EmailEditor } from "./email-editor"
import { PageSkeleton } from "./page-skeleton"

const evidenceIcon: Record<EvidenceType, React.ElementType> = {
  news: Newspaper,
  hiring: Briefcase,
  tech: Cpu,
  funding: DollarSign,
  social: Link2,
  website: Globe,
}

export function LeadDetail({ id, initialTab = "overview" }: { id: string; initialTab?: string }) {
  const hydrated = useHydrated()
  const { leads, toggleEvidence } = useLeadStore()
  const [tab, setTab] = React.useState(initialTab)

  if (!hydrated) return <PageSkeleton />

  const lead = leads.find((l) => l.id === id)
  if (!lead) {
    return (
      <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <SearchX className="size-10 text-muted-foreground/50" />
        <h1 className="mt-4 text-xl font-semibold">Lead not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">Leads are saved in the browser that ran the research. This one is not here.</p>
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
  const met = lead.criteria.filter((c) => c.status === "met").length
  const approved = approvedEvidence(lead)
  const used = new Set(lead.email?.usedEvidenceIds ?? [])

  const facts = [
    { icon: Building2, label: "Industry", value: lead.industry },
    { icon: MapPin, label: "Location", value: lead.location },
    { icon: Calendar, label: "Researched", value: timeAgo(lead.researchedAt) },
    { icon: Hash, label: "Run", value: lead.runId },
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
          style={{ background: `linear-gradient(90deg, ${companyColor(lead.company)}, transparent)` }}
        />
        <CardContent className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <CompanyAvatar name={lead.company} className="size-14 rounded-xl text-lg" />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight">{lead.company}</h1>
              {lead.domain ? (
                <a
                  href={`https://${lead.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  {lead.domain} <ExternalLink className="size-3" />
                </a>
              ) : (
                <div className="mt-0.5 text-sm text-muted-foreground">Website not found in the pages read</div>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {lead.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background/60 px-2 py-0.5 text-xs">
                    <CheckCircle2 className="size-3 text-emerald-500" /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5 md:border-l md:border-border/70 md:pl-6">
            <ScoreRing score={lead.score} />
            <div>
              <div className={cn("text-sm font-medium", tone.text)}>
                {met} of {lead.criteria.length} criteria met
              </div>
              <div className="text-xs text-muted-foreground">Score = share of criteria met</div>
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
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Company research</CardTitle>
                <CardDescription>Summary written by the model from the pages it read</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <p className="leading-relaxed">{lead.summary}</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {facts.map((f) => (
                    <div key={f.label} className="rounded-lg border border-border/70 bg-muted/20 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <f.icon className="size-3.5" /> {f.label}
                      </div>
                      <div className="mt-1 truncate text-sm font-medium" title={f.value}>{f.value}</div>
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
                <p className="text-sm leading-relaxed text-muted-foreground">{lead.reasoning}</p>
                <Button variant="link" className="mt-2 h-auto px-0" onClick={() => setTab("qualification")}>
                  See each criterion →
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* QUALIFICATION */}
        <TabsContent value="qualification" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Criteria</CardTitle>
              <CardDescription>
                Score {lead.score} = {met} of {lead.criteria.length} criteria met. &ldquo;Unknown&rdquo; means the pages did not say, or the quote could not be verified.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border/70">
              {lead.criteria.map((c) => {
                const quote = lead.evidence.find((e) => e.criterion === c.label)
                return (
                  <div key={c.label} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium">{c.label}</span>
                      <CriterionStatusLabel status={c.status} />
                    </div>
                    {c.note && <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>}
                    {quote && (
                      <p className="mt-2 border-l-2 border-brand/40 pl-3 text-xs leading-relaxed text-muted-foreground">
                        &ldquo;{quote.snippet}&rdquo;{" "}
                        <a href={quote.url} target="_blank" rel="noreferrer" className="font-medium text-brand hover:underline">
                          {quote.source}
                        </a>
                      </p>
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* EVIDENCE */}
        <TabsContent value="evidence" className="mt-4 space-y-3">
          {lead.evidence.length === 0 ? (
            <Card className="py-12 text-center text-sm text-muted-foreground">
              No quote about this company could be verified, so there is no evidence.
            </Card>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {approved.length} of {lead.evidence.length} approved. Only approved evidence is given to the email writer.
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {lead.evidence.map((e) => {
                  const Icon = evidenceIcon[e.type] ?? Globe
                  const on = !lead.excludedEvidence.includes(e.id)
                  return (
                    <Card key={e.id} className={cn("transition-all hover:shadow-md", !on && "opacity-60")}>
                      <CardContent className="space-y-3">
                        <div className="flex items-start gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10">
                            <Icon className="size-4 text-brand" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-2 text-sm font-medium">{e.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {e.source} · {e.date || "date unknown"}
                            </div>
                          </div>
                          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                            <Checkbox checked={on} onCheckedChange={() => toggleEvidence(lead.id, e.id)} aria-label="Approve this evidence" />
                            Approved
                          </label>
                        </div>
                        <p className="border-l-2 border-brand/40 pl-3 text-sm leading-relaxed text-muted-foreground">&ldquo;{e.snippet}&rdquo;</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                          <span className="rounded-md border border-border/80 px-1.5 py-0.5 text-muted-foreground">{e.criterion}</span>
                          {e.confidence >= 1 && (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <BadgeCheck className="size-3.5" /> Quote found on the page
                            </span>
                          )}
                          <a href={e.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 font-medium text-brand hover:underline">
                            Open source <ExternalLink className="size-3" />
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </>
          )}
        </TabsContent>

        {/* OUTREACH */}
        <TabsContent value="outreach" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
            <EmailEditor lead={lead} />
            <Card className="self-start">
              <CardHeader>
                <CardTitle>Approved evidence</CardTitle>
                <CardDescription>The only facts the email may use</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {approved.length === 0 && <p className="text-xs text-muted-foreground">No evidence is approved.</p>}
                {approved.map((e) => {
                  const Icon = evidenceIcon[e.type] ?? Globe
                  return (
                    <div key={e.id} className="flex gap-2.5 text-xs">
                      <Icon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      <span className="text-muted-foreground">
                        {e.snippet}
                        {used.has(e.id) && (
                          <span className="ml-1.5 inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                            <Mail className="size-3" /> used in the draft
                          </span>
                        )}
                      </span>
                    </div>
                  )
                })}
                <Button variant="link" className="h-auto px-0 text-xs" onClick={() => setTab("evidence")}>
                  Change approved evidence →
                </Button>
                <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                  LeadPilot never sends email. You edit the draft, then send it yourself.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
