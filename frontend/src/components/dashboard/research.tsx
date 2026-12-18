"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Gauge,
  Globe2,
  Info,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Wand2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { SimpleSelect } from "@/components/shared/simple-select"
import { MAX_LEADS, industryOptions, regionOptions, signalOptions, sizeOptions } from "@/lib/options"
import { useLeadStore, type ActiveRun } from "@/lib/store"
import type { ResearchRequest } from "@/lib/types"
import { cn, formatSeconds, runName } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar } from "./lead-badges"

const TEXT_MIN = 20
const TEXT_MAX = 1000

/* What POST /research does on the server. It is one request with no progress events,
   so these are shown as a description, not as live progress. */
const pipeline = [
  { icon: Search, label: "Search", detail: "The model writes 3 search queries from your product and ICP; web search returns the pages." },
  { icon: FileSearch, label: "Pick companies", detail: "The model names companies from those pages. Code drops any without an exact quote naming it." },
  { icon: Gauge, label: "Qualify", detail: "Each criterion is marked met, not met or unknown with an exact quote. Code verifies every quote and computes the score." },
]

export function Research() {
  const { activeRun } = useLeadStore()
  if (activeRun?.status === "running") return <Running run={activeRun} />
  if (activeRun?.status === "done") return <Done run={activeRun} />
  if (activeRun?.status === "error") return <Failed run={activeRun} />
  return <ResearchForm />
}

/* ------------------------------ form ------------------------------ */

function ResearchForm() {
  const { form, setForm, startResearch } = useLeadStore()
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const update = (patch: Partial<ResearchRequest>) => setForm({ ...form, ...patch })
  const toggle = (key: "industries" | "regions" | "signals", value: string) =>
    update({ [key]: form[key].includes(value) ? form[key].filter((x) => x !== value) : [...form[key], value] })

  function start() {
    const e: Record<string, string> = {}
    const product = form.product.trim()
    const icp = form.icp.trim()
    if (product.length < TEXT_MIN) e.product = `Describe your product in at least ${TEXT_MIN} characters.`
    if (icp.length < TEXT_MIN) e.icp = `Describe your ideal customer in at least ${TEXT_MIN} characters.`
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error("Please complete the required fields")
      return
    }
    void startResearch({ ...form, product, icp })
  }

  // an error disappears as soon as the field is long enough again
  const productError = form.product.trim().length < TEXT_MIN ? errors.product : undefined
  const icpError = form.icp.trim().length < TEXT_MIN ? errors.icp : undefined

  const criteriaCount = 1 + (form.industries.length ? 1 : 0) + (form.regions.length ? 1 : 0) + (form.company_size ? 1 : 0) + form.signals.length

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="New research"
        description="Describe what you sell and who you sell to. The agent searches the web and checks every company against your criteria."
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
                maxLength={TEXT_MAX}
                value={form.product}
                onChange={(e) => update({ product: e.target.value })}
                aria-invalid={!!productError}
                placeholder="e.g. We help mid-market finance teams close their books faster…"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className="text-destructive">{productError}</span>
                <span>
                  {form.product.length} / {TEXT_MAX}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-md bg-brand/10 text-xs font-semibold text-brand">2</span>
                Ideal customer profile
              </CardTitle>
              <CardDescription>Every choice below becomes one criterion the agent checks for each company.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>ICP description</Label>
                <Textarea
                  rows={3}
                  maxLength={TEXT_MAX}
                  value={form.icp}
                  onChange={(e) => update({ icp: e.target.value })}
                  aria-invalid={!!icpError}
                  placeholder="e.g. B2B logistics software companies with a growing outbound sales team."
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="text-destructive">{icpError}</span>
                  <span>
                    {form.icp.length} / {TEXT_MAX}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Label>Industries (optional)</Label>
                <div className="flex flex-wrap gap-2">
                  {industryOptions.map((i) => {
                    const on = form.industries.includes(i)
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggle("industries", i)}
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
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Company size</Label>
                  <SimpleSelect
                    className="w-full"
                    value={form.company_size ?? "any"}
                    onChange={(v) => update({ company_size: v === "any" ? null : v })}
                    options={sizeOptions}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Companies to research</Label>
                  <SimpleSelect
                    className="w-full"
                    value={String(form.max_leads)}
                    onChange={(v) => update({ max_leads: Number(v) })}
                    options={Array.from({ length: MAX_LEADS }, (_, i) => ({
                      value: String(i + 1),
                      label: `Up to ${i + 1} ${i ? "companies" : "company"}`,
                    }))}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <Label className="flex items-center gap-1.5">
                  <Globe2 className="size-3.5" /> Regions (optional)
                </Label>
                <div className="flex flex-wrap gap-2">
                  {regionOptions.map((r) => {
                    const on = form.regions.includes(r)
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggle("regions", r)}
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
                  <Sparkles className="size-3.5" /> Buying signals (optional)
                </Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {signalOptions.map((s) => {
                    const on = form.signals.includes(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggle("signals", s)}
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
                <p className="text-xs text-muted-foreground">
                  A signal counts only when its evidence is recent: older than a year is marked unknown.
                </p>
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
                ["Industries", form.industries.length ? `${form.industries.length} selected` : "Any"],
                ["Regions", form.regions.join(", ") || "Any"],
                ["Signals", form.signals.length ? `${form.signals.length} selected` : "None"],
                ["Companies", `Up to ${form.max_leads}`],
                ["Criteria checked", String(criteriaCount)],
                ["Expected time", "1–3 min"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="truncate text-right font-medium">{v}</span>
                </div>
              ))}
              <Button className="h-10 w-full glow-brand" onClick={start}>
                <Wand2 /> Start research
              </Button>
            </CardContent>
          </Card>
          <div className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">How scoring works:</span> the score is the share of criteria
            met. A criterion counts as met only when an exact quote from a page about that company supports it.
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

/* ------------------------------ running ------------------------------ */

function Running({ run }: { run: ActiveRun }) {
  const { cancelResearch } = useLeadStore()
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const elapsed = Math.max(0, (now - run.startedAt) / 1000)

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-brand" />
            </span>
            Agent is researching…
          </span>
        }
        description={runName(run.request)}
        actions={
          <Button
            variant="destructive"
            onClick={() => {
              cancelResearch()
              toast("Stopped waiting for this run")
            }}
          >
            <Square /> Cancel
          </Button>
        }
      />

      <Card className="overflow-hidden py-0">
        <div className="p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-medium">
              <Loader2 className="size-4 animate-spin text-brand" /> Waiting for the research API
            </span>
            <span className="tabular-nums text-muted-foreground">{formatSeconds(elapsed)} elapsed</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-full animate-pulse rounded-full bg-brand-gradient" />
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            A run usually takes 1–3 minutes and reports no progress until it finishes. You can open other pages of the
            dashboard, but reloading or closing this tab loses the result.
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What the agent does in this run</CardTitle>
          <CardDescription>Up to {run.request.max_leads} companies, checked against your criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-3 md:grid-cols-3">
            {pipeline.map((s, i) => (
              <li key={s.label} className="rounded-lg border border-border/70 bg-muted/20 p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <s.icon className="size-4 text-brand" /> {i + 1}. {s.label}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.detail}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

/* ------------------------------ finished ------------------------------ */

function Done({ run }: { run: ActiveRun }) {
  const { leads, runs, resetRun } = useLeadStore()
  const record = runs.find((r) => r.id === run.runId)
  const found = leads.filter((l) => l.runId === run.runId).sort((a, b) => b.score - a.score)
  const usage = record?.usage

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            <CheckCircle2 className="size-5 text-emerald-500" /> Research complete
          </span>
        }
        description={`${runName(run.request)} · ${run.runId}`}
        actions={
          <>
            <Button variant="outline" onClick={resetRun}>
              <RotateCcw /> New research
            </Button>
            <Link href="/dashboard/leads" className={buttonVariants()}>
              Review leads <ArrowRight className="size-4" />
            </Link>
          </>
        }
      />

      {usage && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { k: "Leads verified", v: found.length },
            { k: "Model calls", v: usage.llm_calls },
            { k: "Tokens", v: (usage.prompt_tokens + usage.completion_tokens).toLocaleString() },
            { k: "Web searches", v: usage.searches },
            { k: "Duration", v: formatSeconds(usage.seconds) },
          ].map((s) => (
            <Card key={s.k} className="gap-0 px-4 py-3">
              <div className="text-xl font-semibold tabular-nums">{s.v}</div>
              <div className="text-xs text-muted-foreground">{s.k}</div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader>
            <CardTitle>Leads from this run</CardTitle>
            <CardDescription>Open one to read its criteria and evidence</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-3">
            {found.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                No company could be verified in this run. Try a broader description.
              </p>
            ) : (
              found.map((l) => (
                <Link
                  key={l.id}
                  href={`/dashboard/leads/${l.id}`}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50"
                >
                  <CompanyAvatar name={l.company} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{l.company}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {l.tags.length ? `Met: ${l.tags.join(" · ")}` : "No criterion verified"}
                    </div>
                  </div>
                  <ScoreBar score={l.score} />
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <RunNotes notes={record?.notes ?? []} />
      </div>
    </PageContainer>
  )
}

export function RunNotes({ notes }: { notes: string[] }) {
  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Verification notes</CardTitle>
        <CardDescription>What the code dropped or downgraded</CardDescription>
      </CardHeader>
      <CardContent>
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing was dropped or downgraded.</p>
        ) : (
          <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
            {notes.map((n, i) => (
              <li key={i} className="flex gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-amber-500" /> <span>{n}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function Failed({ run }: { run: ActiveRun }) {
  const { resetRun, startResearch } = useLeadStore()
  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            <AlertTriangle className="size-5 text-red-500" /> Research failed
          </span>
        }
        description={runName(run.request)}
      />
      <Card>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm break-words">{run.error}</div>
          <p className="text-sm text-muted-foreground">Your form is kept, so you can change it or run it again as it is.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={resetRun}>
              <RotateCcw /> Back to the form
            </Button>
            <Button onClick={() => void startResearch(run.request)}>
              <Wand2 /> Try again
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
