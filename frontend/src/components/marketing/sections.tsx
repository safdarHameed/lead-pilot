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
  Globe,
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
        <Link
          href="/signup"
          className="group mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/60 py-1 pr-3 pl-1 text-xs backdrop-blur transition-colors hover:border-brand/40 animate-in fade-in slide-in-from-bottom-2 duration-700"
        >
          <span className="rounded-full bg-brand-gradient px-2 py-0.5 font-medium text-white">New</span>
          <span className="text-muted-foreground">Agent v2 with cited evidence & human approval</span>
          <ArrowRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
        <h1 className="mx-auto max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="text-gradient">Your AI research agent for</span>{" "}
          <span className="text-gradient">qualified pipeline</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Describe your product and ideal customer. LeadPilot researches thousands of companies, scores each one
          with transparent reasoning, and drafts personalized outreach — ready for your approval.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-in fade-in slide-in-from-bottom-6 duration-1000">
          <Link
            href="/signup"
            className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-[15px] glow-brand")}
          >
            Start free — 100 leads <ArrowRight className="size-4" />
          </Link>
          <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-[15px]")}>
            <Sparkles className="size-4" /> Explore live demo
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">No credit card required · Set up in under 3 minutes</p>
        <div className="mt-16 animate-in fade-in zoom-in-95 duration-1000 [perspective:2000px]">
          <div className="transition-transform duration-700 lg:[transform:rotateX(8deg)] lg:hover:[transform:rotateX(0deg)]">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  )
}

const logos = ["Northbeam", "Quill & Co", "Ardent", "Polymath", "Basecamp Labs", "Ironclad Ops", "Sundial", "Waypoint", "Halcyon", "Mosaic"]

export function LogoCloud() {
  return (
    <section className="border-y border-border/60 bg-muted/20 py-10">
      <p className="text-center text-xs font-medium tracking-wider text-muted-foreground uppercase">
        Trusted by fast-growing revenue teams
      </p>
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)]">
        <div className="flex w-max animate-marquee gap-14">
          {[...logos, ...logos].map((l, i) => (
            <span key={i} className="text-lg font-semibold tracking-tight whitespace-nowrap text-muted-foreground/70">
              {l}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

const features = [
  { icon: Brain, title: "ICP-aware research", desc: "The agent understands your product and ideal customer, then searches news, hiring, technographics and funding data to find true matches." },
  { icon: Gauge, title: "Transparent scoring", desc: "Every lead gets a 0–100 qualification score broken down by fit, intent, budget, timing and tech stack — no black boxes." },
  { icon: FileSearch, title: "Cited evidence", desc: "Each recommendation links to the signals behind it, with confidence levels, so your team can trust and verify." },
  { icon: MailCheck, title: "Personalized drafts", desc: "Outreach drafted from real research — referencing the trigger, the pain and the person. Adjust tone in one click." },
  { icon: UserCheck, title: "Human in the loop", desc: "Nothing goes out without approval. Edit, approve or reject drafts with a full audit trail of every change." },
  { icon: Layers, title: "Works with your stack", desc: "Sync qualified leads and approved emails to Salesforce, HubSpot, Outreach and Slack in a click." },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          eyebrow="Features"
          title={<>Everything an SDR does before the first email — <span className="text-brand">automated</span></>}
          desc="LeadPilot replaces hours of tab-switching research with an agent that explains its work."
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
  { icon: Bot, title: "Agent researches", desc: "It scans thousands of sources, enriches firmographics and detects intent signals in minutes." },
  { icon: BadgeCheck, title: "Review qualified leads", desc: "See scored leads with reasoning and evidence. Promote, nurture or disqualify in a click." },
  { icon: MailCheck, title: "Approve & send", desc: "Edit personalized drafts, approve them, and sync to your sequencer or CRM." },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 border-y border-border/60 bg-muted/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          eyebrow="How it works"
          title="From ICP to approved outreach in four steps"
          desc="Set it up once. Run it whenever you need fresh pipeline."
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
  { icon: Clock, value: "14 hrs", label: "saved per rep, every week" },
  { icon: TrendingUp, value: "3.2×", label: "more qualified meetings" },
  { icon: Zap, value: "6 min", label: "average research run" },
  { icon: Globe, value: "40M+", label: "companies covered" },
]

const checklist = [
  "Qualification criteria you control and can tune",
  "Every score backed by sourced, dated evidence",
  "Drafts reference real triggers — not mail-merge fields",
  "SOC 2 Type II, SSO and role-based access",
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
            SDRs spend up to 40% of their week researching accounts. LeadPilot gives that time back — and makes every
            touch more relevant.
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
              Your data is never used to train shared models. Outreach is always human-approved.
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

export function Testimonial() {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-4xl px-5">
        <figure className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-3/4 rounded-full bg-brand/15 blur-3xl" />
          <blockquote className="relative text-xl font-medium tracking-tight text-balance sm:text-2xl">
            “LeadPilot found accounts we didn&apos;t know existed and told us exactly why they were a fit. Our SDRs went
            from researching all morning to booking meetings by 10am.”
          </blockquote>
          <figcaption className="relative mt-7 flex items-center justify-center gap-3 text-sm">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-gradient font-semibold text-white">
              MK
            </span>
            <div className="text-left">
              <div className="font-medium">Morgan Kessler</div>
              <div className="text-muted-foreground">VP Sales, Waypoint</div>
            </div>
          </figcaption>
        </figure>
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
            Put your pipeline research on autopilot
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80 sm:text-lg">
            Start with 100 free researched leads. No credit card, no sales call.
          </p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "h-11 bg-white px-5 text-[15px] text-zinc-900 hover:bg-white/90")}
            >
              Get started free <ArrowRight className="size-4" />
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
