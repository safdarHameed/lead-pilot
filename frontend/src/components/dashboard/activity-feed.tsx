import Link from "next/link"
import { CheckCircle2, Mail, MessageSquareReply, Search, Send, Sparkles } from "lucide-react"
import type { Activity } from "@/lib/types"
import { cn } from "@/lib/utils"

const icons = {
  research: { icon: Search, className: "bg-sky-500/10 text-sky-500" },
  qualified: { icon: CheckCircle2, className: "bg-emerald-500/10 text-emerald-500" },
  email: { icon: Sparkles, className: "bg-brand/10 text-brand" },
  approved: { icon: Mail, className: "bg-amber-500/10 text-amber-500" },
  sent: { icon: Send, className: "bg-violet-500/10 text-violet-500" },
  reply: { icon: MessageSquareReply, className: "bg-pink-500/10 text-pink-500" },
}

export function ActivityFeed({ items }: { items: Activity[] }) {
  return (
    <ol className="relative space-y-1">
      {items.map((a, i) => {
        const meta = icons[a.kind]
        const body = (
          <div className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50">
            <div className="relative flex flex-col items-center">
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", meta.className)}>
                <meta.icon className="size-3.5" />
              </span>
              {i < items.length - 1 && <span className="absolute top-8 h-[calc(100%-4px)] w-px bg-border" />}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-medium">{a.title}</p>
                <span className="shrink-0 text-[11px] text-muted-foreground">{a.time}</span>
              </div>
              <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
            </div>
          </div>
        )
        return (
          <li key={a.id}>
            {a.leadId ? <Link href={`/dashboard/leads/${a.leadId}`}>{body}</Link> : body}
          </li>
        )
      })}
    </ol>
  )
}
