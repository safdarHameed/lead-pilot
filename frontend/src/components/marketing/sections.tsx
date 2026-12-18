import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Brain,
  CheckCircle2,
  Clock,
  FileSearch,
  Gauge,
  Layers,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Zap,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DashboardPreview } from "./dashboard-preview"

function SectionHeader({ eyebrow, title, desc }: { eyebrow: string; title: React.ReactNode; desc: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-brand" />
        {eyebrow}
      </div>
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">{desc}</p>
    </div>
  )
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24">
      <div className="bg-grid mask-radial pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div className="pointer-events-none absolute top-[-200px] left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]" />
      <div className="mx-auto max-w-6xl px-5 text-center">
        <div className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur animate-in fade-in slide-in-from-bottom-2 duration-700">
          <span className="size-1.5 rounded-full bg-brand" /> Every claim backed by an exact quote, checked by code
        </div>
        <h1 className="mx-auto max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="text-gradient">Your AI research agent for</span>{" "}
          <span className="text-gradient">qualified leads</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Describe your product and ideal customer. LeadPilot searches the web for matching companies, checks each
          criterion against exact quotes from the pages it read, and drafts outreach from the evidence you approve.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-in fade-in slide-in-from-bottom-6 duration-1000">
          <Link
            href="/dashboard/research"
            className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-[15px] glow-brand")}
          >
            <Sparkles className="size-4" /> Start a research run <ArrowRight className="size-4" />
          </Link>
          <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-[15px]")}>
            Open the dashboard
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">No account needed · A run takes 1–3 minutes</p>
        <div className="mt-16 animate-in fade-in zoom-in-95 duration-1000 [perspective:2000px]">
          <div className="transition-transform duration-700 lg:[transform:rotateX(8deg)] lg:hover:[transform:rotateX(0deg)]">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  )
}

const features = [
  { icon: Brain, title: "ICP-aware research", desc: "The agent writes web searches from your product and ideal customer, then picks companies that are named in the pages it found." },
  { icon: Gauge, title: "Transparent scoring", desc: "Every criterion is marked met, not met or unknown. The 0–100 score is the share of criteria met, computed by code, not by the model." },
  { icon: FileSearch, title: "Quoted evidence", desc: "Each met criterion carries an exact quote and a link to its page. A quote that is not on the page is discarded." },
  { icon: Clock, title: "Stale signals filtered", desc: "A hiring or funding signal older than a year is not counted as current, and undated evidence is flagged." },
  { icon: MailCheck, title: "Drafts from approved facts", desc: "Outreach is written only from the evidence you approved, in a concise, friendly or formal tone. Invented numbers are flagged." },
  { icon: UserCheck, title: "Human in the loop", desc: "You approve the evidence, then edit each draft. The app never sends email." },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          eyebrow="Features"
          title={<>Research before the first email — <span className="text-brand">with proof</span></>}
          desc="The model reads and proposes. Code verifies every quote and downgrades what it cannot verify."
        />
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/70 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group relative bg-background p-7 transition-colors hover:bg-muted/30">
              <div className="mb-5 inline-flex size-10 items-center justify-center rounded-xl border border-border/80 bg-gradient-to-b from-muted/80 to-background shadow-sm transition-transform group-hover:-translate-y-0.5">
                <f.icon className="size-5 text-brand" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const steps = [
  { icon: Target, title: "Describe your ICP", desc: "Tell LeadPilot what you sell and who you sell to: industries, size, regions and buying signals." },
  { icon: Bot, title: "Agent researches", desc: "It searches the web, names candidate companies and checks each criterion with an exact quote." },
  { icon: BadgeCheck, title: "Review the leads", desc: "See the score, reasoning and evidence for each company. Keep the quotes you trust." },
  { icon: MailCheck, title: "Edit the draft", desc: "Get an email written from the approved evidence, edit it and send it yourself." },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 border-y border-border/60 bg-muted/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          eyebrow="How it works"
          title="From ICP to an outreach draft in four steps"
          desc="One run takes a few minutes. Results stay in your browser."
        />
        <ol className="relative mt-16 grid gap-6 md:grid-cols-4">
          <div className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative text-center">
              <div className="relative mx-auto flex size-12 items-center justify-center rounded-2xl border border-border bg-background shadow-sm">
                <s.icon className="size-5 text-brand" />
                <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-brand-gradient text-[10px] font-semibold text-white">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-semibold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[240px] text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const stats = [
  { icon: Clock, value: "1–3 min", label: "for one research run" },
  { icon: Zap, value: "3", label: "web searches planned per run" },
  { icon: TrendingUp, value: "0–100", label: "score = share of criteria met" },
  { icon: Layers, value: "3", label: "email tones: concise, friendly, formal" },
]

const checklist = [
  "Criteria built from your own form: ICP, industry, region, size, signals",
  "Every met criterion backed by a quote you can open at its source",
  "\u201cUnknown\u201d is an honest answer: the agent does not guess",
  "Numbers in a draft must come from the evidence or your product description",
]

export function Benefits() {
  return (
    <section id="benefits" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-2">
        <div>
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" /> Benefits
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Spend time selling, not searching
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            LeadPilot does the reading for you and shows its work, so you decide on evidence instead of on a
            model&apos;s word.
          </p>
          <ul className="mt-8 space-y-3.5">
            {checklist.map((c) => (
              <li key={c} className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-brand" />
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 text-sm">
            <ShieldCheck className="size-5 shrink-0 text-emerald-500" />
            <span className="text-muted-foreground">
              Nothing is stored on the server: leads and drafts stay in your browser. Outreach is always sent by you, never by the app.
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                "relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-sm",
                i % 2 === 1 && "translate-y-6"
              )}
            >
              <div className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-brand/10 blur-2xl" />
              <s.icon className="size-5 text-brand" />
              <div className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient px-6 py-16 text-center text-white sm:px-16">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_70%)]" />
          <h2 className="relative text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Find your next customers, with the evidence
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80 sm:text-lg">
            Describe your product and ideal customer, and review the first leads in a few minutes.
          </p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard/research"
              className={cn(buttonVariants({ size: "lg" }), "h-11 bg-white px-5 text-[15px] text-zinc-900 hover:bg-white/90")}
            >
              Start a research run <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "h-11 px-5 text-[15px] text-white hover:bg-white/10 hover:text-white"
              )}
            >
              View the dashboard
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
