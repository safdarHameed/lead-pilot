"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Circle,
  FileSearch,
  Gauge,
  Globe2,
  Loader2,
  MailPlus,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Target,
  Wand2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { SimpleSelect } from "@/components/shared/simple-select"
import { industryOptions } from "@/lib/data"
import { useLeadStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar } from "./lead-badges"

const signalOptions = [
  "Hiring SDRs / AEs",
  "Recent funding",
  "New sales leadership",
  "Launching new product",
  "Expanding to new market",
  "Using competitor tools",
  "Tech stack match",
]

const regionOptions = ["North America", "Europe", "UK & Ireland", "APAC", "LATAM"]

const steps = [
  { key: "parse", label: "Understanding product & ICP", icon: Target, detail: "Extracting firmographic and intent criteria" },
  { key: "search", label: "Searching company sources", icon: Search, detail: "News, job boards, funding databases, web" },
  { key: "enrich", label: "Enriching firmographics", icon: Building2, detail: "Headcount, revenue, location, tech stack" },
  { key: "signals", label: "Analyzing buying signals", icon: FileSearch, detail: "Hiring, funding, leadership and launch triggers" },
  { key: "score", label: "Scoring & qualification", icon: Gauge, detail: "Weighted scoring with written reasoning" },
  { key: "draft", label: "Drafting personalized outreach", icon: MailPlus, detail: "Evidence-based first-touch emails" },
]

const logLines = [
  "Parsed 4 firmographic filters and 3 intent signals from ICP",
  "Expanded industry taxonomy → 38 sub-verticals",
  "Querying funding database for rounds in last 18 months…",
  "Scanning 412 careers pages for SDR / AE openings",
  "Found 9 open SDR roles at Lumen Freight",
  "Matched press release: Arcadia Health Cloud launches mid-market tier",
  "Enriching 186 companies with headcount and revenue",
  "Detected HubSpot + Apollo stack at 41 companies",
  "Cobalt Shield: hiring 10 Commercial SDRs for SMB segment",
  "Kinetic Labs: revenue tripled YoY (founder keynote)",
  "Discarding 74 companies below size threshold",
  "Scoring 112 candidates against 5 weighted criteria",
  "Lumen Freight scored 94 — excellent fit",
  "Helix Robotics scored 82 — good fit",
  "Generating reasoning summaries with citations",
  "Drafting outreach for 18 qualified leads",
  "Run complete. Results ready for review.",
]

type Phase = "form" | "running" | "done"

export function Research() {
  const { leads, runs, addRun, logActivity } = useLeadStore()
  const [phase, setPhase] = React.useState<Phase>("form")
  const [product, setProduct] = React.useState(
    "LeadPilot is an AI research agent for B2B sales teams. It finds companies that match your ICP, qualifies them with transparent reasoning and evidence, and drafts personalized outreach for human approval."
  )
  const [icp, setIcp] = React.useState(
    "B2B companies with 100–1,500 employees that are actively building or scaling an outbound sales team, ideally after a recent funding round or new sales leadership hire."
  )
  const [industries, setIndustries] = React.useState<string[]>(["B2B SaaS", "FinTech", "Logistics", "Cybersecurity"])
  const [regions, setRegions] = React.useState<string[]>(["North America"])
  const [signals, setSignals] = React.useState<string[]>(["Hiring SDRs / AEs", "Recent funding", "New sales leadership"])
  const [size, setSize] = React.useState("100-1500")
  const [count, setCount] = React.useState("50")
  const [autoDraft, setAutoDraft] = React.useState(true)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const [progress, setProgress] = React.useState(0)
  const progressRef = React.useRef(0)
  const [paused, setPaused] = React.useState(false)
  const [runName, setRunName] = React.useState("")

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  function finish() {
    setPhase("done")
    addRun({
      id: `run-${2042 + runs.length}`,
      name: runName,
      product,
      icp,
      industries,
      regions,
      companySize: size,
      startedAt: "Just now",
      duration: "2m 14s",
      sourcesScanned: 1312,
      leadsFound: Math.min(38, Number(count)),
      qualified: 14,
      avgScore: 83,
      status: "completed",
    })
    logActivity({ kind: "research", title: "Research run completed", detail: `${runName} · 38 leads, 14 qualified` })
    toast.success("Research complete", { description: "14 qualified leads are ready for review." })
  }
  const finishRef = React.useRef(finish)
  React.useEffect(() => {
    finishRef.current = finish
  })

  // simulate the agent
  React.useEffect(() => {
    if (phase !== "running" || paused) return
    let current = progressRef.current
    const t = setInterval(() => {
      current = Math.min(100, current + 1 + Math.random() * 1.6)
      progressRef.current = current
      setProgress(current)
      if (current >= 100) {
        clearInterval(t)
        finishRef.current()
      }
    }, 120)
    return () => clearInterval(t)
  }, [phase, paused])

  function start() {
    const e: Record<string, string> = {}
    if (product.trim().length < 20) e.product = "Describe your product in at least a sentence."
    if (icp.trim().length < 20) e.icp = "Describe your ideal customer in at least a sentence."
    if (!industries.length) e.industries = "Select at least one industry."
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error("Please complete the required fields")
      return
    }
    setRunName(`${industries.slice(0, 2).join(" & ")}${industries.length > 2 ? ` +${industries.length - 2}` : ""} · ${regions[0] ?? "Global"}`)
    setProgress(0)
    progressRef.current = 0
    setPaused(false)
    setPhase("running")
  }

  const stepIndex = Math.min(steps.length - 1, Math.floor((progress / 100) * steps.length))
  const visibleLogs = logLines.slice(0, Math.max(1, Math.ceil((progress / 100) * logLines.length)))
  const discovered = [...leads]
    .filter((l) => l.runId === "run-2041" || l.score > 80)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.floor((progress / 100) * 8))

  if (phase !== "form") {
    return (
      <PageContainer>
        <PageHeader
          title={
            <span className="flex items-center gap-2.5">
              {phase === "running" ? (
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-brand" />
                </span>
              ) : (
                <CheckCircle2 className="size-5 text-emerald-500" />
              )}
              {phase === "running" ? (paused ? "Research paused" : "Agent is researching…") : "Research complete"}
            </span>
          }
          description={runName}
          actions={
            phase === "running" ? (
              <>
                <Button variant="outline" onClick={() => setPaused((p) => !p)}>
                  {paused ? <Play /> : <Pause />} {paused ? "Resume" : "Pause"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setPhase("form")
                    toast("Research run cancelled")
                  }}
                >
                  <Square /> Stop
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setPhase("form")}>
                  <RotateCcw /> New research
                </Button>
                <Link href="/dashboard/leads" className={buttonVariants()}>
                  Review leads <ArrowRight className="size-4" />
                </Link>
              </>
            )
          }
        />

        <Card className="overflow-hidden py-0">
          <div className="relative p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{phase === "done" ? "All steps finished" : steps[stepIndex].label}</span>
              <span className="tabular-nums text-muted-foreground">{Math.floor(progress)}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full bg-brand-gradient transition-all duration-300", phase === "running" && !paused && "animate-pulse")}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { k: "Sources scanned", v: Math.floor(progress * 13.12) },
                { k: "Companies found", v: Math.floor(progress * 1.86) },
                { k: "Candidates scored", v: Math.floor(Math.max(0, progress - 60) * 2.8) },
                { k: "Qualified", v: Math.floor(Math.max(0, progress - 70) * 0.47) },
              ].map((s) => (
                <div key={s.k} className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5">
                  <div className="text-xl font-semibold tabular-nums">{s.v.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{s.k}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Agent steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-1">
                {steps.map((s, i) => {
                  const done = phase === "done" || i < stepIndex
                  const active = phase === "running" && i === stepIndex
                  return (
                    <li
                      key={s.key}
                      className={cn(
                        "flex gap-3 rounded-lg p-2.5 transition-colors",
                        active && "bg-brand/5 ring-1 ring-brand/20"
                      )}
                    >
                      <span className="mt-0.5">
                        {done ? (
                          <CheckCircle2 className="size-4 text-emerald-500" />
                        ) : active ? (
                          <Loader2 className={cn("size-4 text-brand", !paused && "animate-spin")} />
                        ) : (
                          <Circle className="size-4 text-muted-foreground/40" />
                        )}
                      </span>
                      <div>
                        <div className={cn("text-sm font-medium", !done && !active && "text-muted-foreground")}>{s.label}</div>
                        <div className="text-xs text-muted-foreground">{s.detail}</div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <Card className="gap-0 py-0">
              <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3 text-sm font-medium">
                <Bot className="size-4 text-brand" /> Live agent log
                <span className="ml-auto font-mono text-[11px] font-normal text-muted-foreground">{visibleLogs.length} events</span>
              </div>
              <div className="flex h-64 flex-col-reverse overflow-y-auto bg-muted/20 p-4 font-mono text-xs">
                <div className="space-y-1.5">
                  {visibleLogs.map((l, i) => (
                    <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-bottom-1">
                      <span className="shrink-0 text-muted-foreground/60">{String(9 + Math.floor(i / 6)).padStart(2, "0")}:{String(12 + i * 3).padStart(2, "0")}:{String((i * 17) % 60).padStart(2, "0")}</span>
                      <span className={cn(i === visibleLogs.length - 1 && phase === "running" ? "text-foreground" : "text-muted-foreground")}>
                        {l}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Discovered leads</CardTitle>
                <CardDescription>Qualified accounts appear here as they are scored</CardDescription>
              </CardHeader>
              <CardContent className="px-2 sm:px-3">
                {discovered.length === 0 ? (
                  <div className="space-y-2 px-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-11 animate-shimmer rounded-lg bg-gradient-to-r from-muted/40 via-muted to-muted/40" />
                    ))}
                  </div>
                ) : (
                  discovered.map((l) => (
                    <Link
                      key={l.id}
                      href={`/dashboard/leads/${l.id}`}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50 animate-in fade-in slide-in-from-left-2"
                    >
                      <CompanyAvatar name={l.company} color={l.color} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{l.company}</div>
                        <div className="truncate text-xs text-muted-foreground">{l.tags.join(" · ")}</div>
                      </div>
                      <ScoreBar score={l.score} />
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="New research"
        description="Describe what you sell and who you sell to. The agent handles the rest."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-md bg-brand/10 text-xs font-semibold text-brand">1</span>
                Your product
              </CardTitle>
              <CardDescription>What problem do you solve, and for whom?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Textarea
                rows={4}
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                aria-invalid={!!errors.product}
                placeholder="e.g. We help mid-market finance teams close their books 5x faster…"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className="text-destructive">{errors.product}</span>
                <span>{product.length} / 1000</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-md bg-brand/10 text-xs font-semibold text-brand">2</span>
                Ideal customer profile
              </CardTitle>
              <CardDescription>The more specific, the better the qualification.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>ICP description</Label>
                <Textarea rows={3} value={icp} onChange={(e) => setIcp(e.target.value)} aria-invalid={!!errors.icp} />
                {errors.icp && <p className="text-xs text-destructive">{errors.icp}</p>}
              </div>

              <div className="space-y-2.5">
                <Label>Industries</Label>
                <div className="flex flex-wrap gap-2">
                  {industryOptions.map((i) => {
                    const on = industries.includes(i)
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggle(industries, setIndustries, i)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-all",
                          on
                            ? "border-brand/40 bg-brand/10 text-brand"
                            : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                        )}
                      >
                        {i}
                        {on && <X className="size-3" />}
                      </button>
                    )
                  })}
                </div>
                {errors.industries && <p className="text-xs text-destructive">{errors.industries}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Company size</Label>
                  <SimpleSelect
                    className="w-full"
                    value={size}
                    onChange={setSize}
                    options={[
                      { value: "1-50", label: "1–50 employees" },
                      { value: "50-200", label: "50–200 employees" },
                      { value: "100-1500", label: "100–1,500 employees" },
                      { value: "1000+", label: "1,000+ employees" },
                    ]}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Leads to research</Label>
                  <SimpleSelect
                    className="w-full"
                    value={count}
                    onChange={setCount}
                    options={[
                      { value: "25", label: "25 leads" },
                      { value: "50", label: "50 leads" },
                      { value: "100", label: "100 leads" },
                      { value: "250", label: "250 leads" },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <Label className="flex items-center gap-1.5">
                  <Globe2 className="size-3.5" /> Regions
                </Label>
                <div className="flex flex-wrap gap-2">
                  {regionOptions.map((r) => {
                    const on = regions.includes(r)
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggle(regions, setRegions, r)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                          on ? "border-foreground/30 bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {r}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <Label className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5" /> Buying signals to prioritize
                </Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {signalOptions.map((s) => {
                    const on = signals.includes(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggle(signals, setSignals, s)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-all",
                          on ? "border-brand/40 bg-brand/5" : "border-border hover:bg-muted/40"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-4 items-center justify-center rounded border transition-colors",
                            on ? "border-brand bg-brand text-white" : "border-muted-foreground/40"
                          )}
                        >
                          {on && <CheckCircle2 className="size-3" />}
                        </span>
                        {s}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Exclude companies (optional)</Label>
                <Input placeholder="e.g. existing customers, competitors — comma separated" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Run summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                ["Industries", industries.length ? `${industries.length} selected` : "—"],
                ["Regions", regions.join(", ") || "Global"],
                ["Signals", `${signals.length} prioritized`],
                ["Lead target", `${count} leads`],
                ["Est. time", `~${Math.max(2, Math.round(Number(count) / 12))} min`],
                ["Credits", `${count} of 1,388 remaining`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="truncate text-right font-medium">{v}</span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-lg border border-border/70 p-3">
                <div>
                  <div className="text-sm font-medium">Auto-draft emails</div>
                  <div className="text-xs text-muted-foreground">Held for your approval</div>
                </div>
                <Switch checked={autoDraft} onCheckedChange={setAutoDraft} />
              </div>
              <Button className="h-10 w-full glow-brand" onClick={start}>
                <Wand2 /> Start research
              </Button>
            </CardContent>
          </Card>
          <div className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Tip:</span> mention concrete triggers like “just raised a
            Series B” or “hiring their first SDRs”. The agent weighs these heavily when scoring.
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
