"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type Point = { label: string; [k: string]: number | string }

export function AreaChart({
  data,
  series,
  height = 220,
}: {
  data: Point[]
  series: { key: string; label: string; color: string }[]
  height?: number
}) {
  const [hover, setHover] = React.useState<number | null>(null)
  const w = 600
  const h = height
  const pad = { t: 12, r: 8, b: 24, l: 8 }
  const max = Math.max(...data.flatMap((d) => series.map((s) => Number(d[s.key])))) * 1.15
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1)
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b)

  const path = (key: string) => {
    const pts = data.map((d, i) => [x(i), y(Number(d[key]))] as const)
    // smooth curve via cubic bezier midpoints
    let p = `M ${pts[0][0]} ${pts[0][1]}`
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const cx = (x0 + x1) / 2
      p += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
    }
    return p
  }

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full overflow-visible"
        style={{ height }}
        preserveAspectRatio="none"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={pad.l}
            x2={w - pad.r}
            y1={pad.t + g * (h - pad.t - pad.b)}
            y2={pad.t + g * (h - pad.t - pad.b)}
            className="stroke-border"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {series.map((s) => (
          <g key={s.key}>
            <path
              d={`${path(s.key)} L ${x(data.length - 1)} ${h - pad.b} L ${x(0)} ${h - pad.b} Z`}
              fill={`url(#grad-${s.key})`}
            />
            <path d={path(s.key)} fill="none" stroke={s.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={pad.t}
            y2={h - pad.b}
            className="stroke-muted-foreground/40"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {data.map((d, i) => (
          <rect
            key={i}
            x={x(i) - (w / data.length) / 2}
            y={0}
            width={w / data.length}
            height={h}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-1 text-[11px] text-muted-foreground">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-36 -translate-x-1/2 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg"
          style={{ left: `clamp(70px, ${(x(hover) / w) * 100}%, calc(100% - 70px))` }}
        >
          <div className="mb-1 font-medium">{data[hover].label}</div>
          {series.map((s) => (
            <div key={s.key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: s.color }} /> {s.label}
              </span>
              <span className="font-medium tabular-nums">{data[hover][s.key]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const w = 100
  const h = 28
  const max = Math.max(...values)
  const min = Math.min(...values)
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 4) - 2}`)
    .join(" ")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("h-7 w-24", className)} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}
