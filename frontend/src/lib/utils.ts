import type { ResearchRequest } from "./types"

export { cn } from "cn"

/** "just now", "5 min ago", "3 h ago", "2 d ago", then the date. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ""
  const minutes = Math.floor((Date.now() - then) / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}

/** 74.2 -> "1m 14s" */
export function formatSeconds(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  return total < 60 ? `${total}s` : `${Math.floor(total / 60)}m ${String(total % 60).padStart(2, "0")}s`
}

/** A short label for a run, built from what the founder chose in the form. */
export function runName(request: ResearchRequest): string {
  const { industries, regions } = request
  const what = industries.length
    ? industries.slice(0, 2).join(" & ") + (industries.length > 2 ? ` +${industries.length - 2}` : "")
    : "Any industry"
  return `${what} · ${regions[0] ?? "Any region"}`
}
