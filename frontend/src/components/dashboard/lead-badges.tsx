import { cn } from "@/lib/utils"
import type { EmailStatus, LeadStatus } from "@/lib/types"

export const statusMeta: Record<LeadStatus, { label: string; className: string; dot: string }> = {
  new: { label: "New", className: "bg-sky-500/10 text-sky-600 dark:text-sky-300 ring-sky-500/20", dot: "bg-sky-500" },
  qualified: { label: "Qualified", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20", dot: "bg-emerald-500" },
  contacted: { label: "Contacted", className: "bg-violet-500/10 text-violet-600 dark:text-violet-300 ring-violet-500/20", dot: "bg-violet-500" },
  nurture: { label: "Nurture", className: "bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20", dot: "bg-amber-500" },
  disqualified: { label: "Disqualified", className: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 ring-zinc-500/20", dot: "bg-zinc-400" },
}

export const statusOrder: LeadStatus[] = ["new", "qualified", "contacted", "nurture", "disqualified"]

export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const m = statusMeta[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        m.className,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  )
}

const emailMeta: Record<EmailStatus, { label: string; className: string }> = {
  draft: { label: "Needs review", className: "bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20" },
  approved: { label: "Approved", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20" },
  sent: { label: "Sent", className: "bg-violet-500/10 text-violet-600 dark:text-violet-300 ring-violet-500/20" },
}

export function EmailStatusBadge({ status }: { status: EmailStatus }) {
  const m = emailMeta[status]
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", m.className)}>
      {m.label}
    </span>
  )
}

export function scoreTone(score: number) {
  if (score >= 85) return { text: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500", stroke: "stroke-emerald-500", label: "Excellent fit" }
  if (score >= 70) return { text: "text-sky-600 dark:text-sky-400", bar: "bg-sky-500", stroke: "stroke-sky-500", label: "Good fit" }
  if (score >= 55) return { text: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500", stroke: "stroke-amber-500", label: "Moderate fit" }
  return { text: "text-zinc-500", bar: "bg-zinc-400", stroke: "stroke-zinc-400", label: "Poor fit" }
}

export function ScoreBar({ score, className }: { score: number; className?: string }) {
  const t = scoreTone(score)
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className={cn("w-7 text-sm font-semibold tabular-nums", t.text)}>{score}</span>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", t.bar)} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

export function ScoreRing({ score, size = 72 }: { score: number; size?: number }) {
  const t = scoreTone(score)
  const r = (size - 8) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth="6" className="fill-none stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth="6"
          strokeLinecap="round"
          className={cn("fill-none transition-all duration-700", t.stroke)}
          strokeDasharray={c}
          strokeDashoffset={c - (score / 100) * c}
        />
      </svg>
      <span className={cn("absolute text-lg font-semibold tabular-nums", t.text)}>{score}</span>
    </div>
  )
}

export function CompanyAvatar({
  name,
  color,
  className,
}: {
  name: string
  color: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white shadow-sm ring-1 ring-black/5",
        className
      )}
      style={{ background: `linear-gradient(135deg, ${color}, color-mix(in oklch, ${color} 60%, black))` }}
    >
      {name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")}
    </span>
  )
}
