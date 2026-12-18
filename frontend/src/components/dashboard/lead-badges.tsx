import { CheckCircle2, CircleHelp, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CriterionStatus } from "@/lib/types"

const criterionMeta: Record<CriterionStatus, { label: string; icon: React.ElementType; className: string }> = {
  met: { label: "Met", icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-400" },
  not_met: { label: "Not met", icon: XCircle, className: "text-red-600 dark:text-red-400" },
  unknown: { label: "Unknown", icon: CircleHelp, className: "text-muted-foreground" },
}

export function CriterionStatusLabel({ status, className }: { status: CriterionStatus; className?: string }) {
  const m = criterionMeta[status]
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap", m.className, className)}>
      <m.icon className="size-3.5" /> {m.label}
    </span>
  )
}

/** The score is the share of criteria met (0-100), computed by the backend. */
export function scoreTone(score: number) {
  if (score >= 85) return { text: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500", stroke: "stroke-emerald-500" }
  if (score >= 70) return { text: "text-sky-600 dark:text-sky-400", bar: "bg-sky-500", stroke: "stroke-sky-500" }
  if (score >= 55) return { text: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500", stroke: "stroke-amber-500" }
  return { text: "text-zinc-500", bar: "bg-zinc-400", stroke: "stroke-zinc-400" }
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

const avatarColors = ["#6366f1", "#10b981", "#22c55e", "#8b5cf6", "#3b82f6", "#f59e0b", "#ec4899", "#14b8a6", "#ef4444", "#0ea5e9"]

/** The API gives no logo or brand color, so the color is picked from the company name. */
export function companyColor(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return avatarColors[hash % avatarColors.length]
}

export function CompanyAvatar({ name, color, className }: { name: string; color?: string; className?: string }) {
  const c = color ?? companyColor(name)
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white shadow-sm ring-1 ring-black/5",
        className
      )}
      style={{ background: `linear-gradient(135deg, ${c}, color-mix(in oklch, ${c} 60%, black))` }}
    >
      {name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("")}
    </span>
  )
}
