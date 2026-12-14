import {
  BarChart3,
  Bot,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react"
import { LogoMark } from "@/components/shared/logo"
import { CompanyAvatar, ScoreBar, StatusBadge } from "@/components/dashboard/lead-badges"
import type { LeadStatus } from "@/lib/types"

const rows: { company: string; color: string; industry: string; score: number; status: LeadStatus }[] = [
  { company: "Lumen Freight", color: "#6366f1", industry: "Logistics", score: 94, status: "qualified" },
  { company: "Arcadia Health Cloud", color: "#10b981", industry: "Healthcare SaaS", score: 91, status: "qualified" },
  { company: "Stackwise", color: "#22c55e", industry: "B2B SaaS", score: 90, status: "contacted" },
  { company: "Quanta Ledger", color: "#8b5cf6", industry: "FinTech", score: 86, status: "qualified" },
  { company: "Cobalt Shield", color: "#3b82f6", industry: "Cybersecurity", score: 84, status: "new" },
]

const steps = [
  { label: "Parsed ICP & product", done: true },
  { label: "Scanned 1,284 sources", done: true },
  { label: "Scoring 42 companies", done: false },
]

export function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-10 rounded-[40px] bg-brand-gradient opacity-20 blur-3xl dark:opacity-25" />
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-2xl shadow-black/10 ring-1 ring-white/5 backdrop-blur">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-border/70 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-red-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
          <div className="mx-auto flex h-6 w-64 items-center justify-center rounded-md bg-muted/70 text-[11px] text-muted-foreground">
            app.leadpilot.ai/dashboard
          </div>
        </div>
        <div className="flex text-left">
          {/* sidebar */}
          <aside className="hidden w-48 shrink-0 border-r border-border/70 bg-sidebar/60 p-3 sm:block">
            <div className="mb-4 flex items-center gap-2 px-1.5 text-sm font-semibold">
              <LogoMark className="size-6" /> LeadPilot
            </div>
            {[
              { icon: LayoutDashboard, label: "Overview", active: true },
              { icon: Search, label: "Research" },
              { icon: Users, label: "Leads" },
              { icon: Inbox, label: "Outreach" },
              { icon: BarChart3, label: "History" },
              { icon: Settings, label: "Settings" },
            ].map((i) => (
              <div
                key={i.label}
                className={`mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-xs ${
                  i.active ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground"
                }`}
              >
                <i.icon className="size-3.5" /> {i.label}
              </div>
            ))}
          </aside>
          {/* main */}
          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { k: "Total leads", v: "1,284", d: "+18%" },
                { k: "Qualified", v: "412", d: "+24%" },
                { k: "Reply rate", v: "31.4%", d: "+6.2pt" },
                { k: "Hours saved", v: "326", d: "this month" },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border border-border/70 bg-background/60 p-3">
                  <div className="text-[11px] text-muted-foreground">{s.k}</div>
                  <div className="mt-1 text-lg font-semibold tracking-tight">{s.v}</div>
                  <div className="text-[10px] font-medium text-emerald-500">{s.d}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_220px]">
              <div className="overflow-hidden rounded-xl border border-border/70 bg-background/60">
                <div className="flex items-center justify-between border-b border-border/70 px-3 py-2 text-xs font-medium">
                  Top qualified leads
                  <span className="text-[10px] text-muted-foreground">Sorted by score</span>
                </div>
                {rows.map((r) => (
                  <div key={r.company} className="flex items-center gap-3 border-b border-border/50 px-3 py-2 last:border-0">
                    <CompanyAvatar name={r.company} color={r.color} className="size-6 rounded-md text-[9px]" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium">{r.company}</div>
                      <div className="text-[10px] text-muted-foreground">{r.industry}</div>
                    </div>
                    <ScoreBar score={r.score} className="hidden sm:flex [&_span]:text-xs" />
                    <StatusBadge status={r.status} className="text-[10px]" />
                  </div>
                ))}
              </div>
              <div className="hidden flex-col gap-3 lg:flex">
                <div className="rounded-xl border border-border/70 bg-background/60 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <Bot className="size-3.5 text-brand" /> Agent running
                    <span className="ml-auto size-1.5 animate-pulse rounded-full bg-emerald-500" />
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {steps.map((s) => (
                      <div key={s.label} className="flex items-center gap-2 text-[11px]">
                        {s.done ? (
                          <CheckCircle2 className="size-3.5 text-emerald-500" />
                        ) : (
                          <span className="size-3.5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                        )}
                        <span className={s.done ? "text-muted-foreground" : ""}>{s.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-2/3 rounded-full bg-brand-gradient" />
                  </div>
                </div>
                <div className="rounded-xl border border-border/70 bg-background/60 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <Sparkles className="size-3.5 text-brand" /> Draft ready
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                    “Hi Dana — congrats on the Series C. Teams ramping 9 new SDRs often find research is the
                    bottleneck…”
                  </p>
                  <div className="mt-2.5 flex gap-1.5">
                    <span className="rounded-md bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground">
                      Approve
                    </span>
                    <span className="rounded-md border border-border px-2 py-1 text-[10px]">Edit</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
