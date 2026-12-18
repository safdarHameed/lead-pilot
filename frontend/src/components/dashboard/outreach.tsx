"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, CheckCheck, Inbox, PenLine } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useHydrated, useLeadStore } from "@/lib/store"
import type { Lead } from "@/lib/types"
import { cn, timeAgo } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar } from "./lead-badges"
import { EmailEditor } from "./email-editor"
import { PageSkeleton } from "./page-skeleton"

type Queue = "todo" | "draft"

/** Which queue a lead is in. A lead without verified evidence has nothing to write an email from. */
function queueOf(lead: Lead): Queue | null {
  if (lead.email) return "draft"
  return lead.evidence.length ? "todo" : null
}

export function Outreach() {
  const hydrated = useHydrated()
  const { leads } = useLeadStore()
  const [picked, setFilter] = React.useState<Queue | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)

  if (!hydrated) return <PageSkeleton />

  const counts: Record<Queue, number> = { todo: 0, draft: 0 }
  for (const l of leads) {
    const q = queueOf(l)
    if (q) counts[q] += 1
  }
  // until a tab is picked, open the first queue that has something in it
  const filter: Queue = picked ?? (counts.draft || !counts.todo ? "draft" : "todo")
  const list = leads.filter((l) => queueOf(l) === filter)
  // keep the open email on screen while it moves between queues (to draft -> drafts)
  const active = leads.find((l) => l.id === activeId && queueOf(l) !== null) ?? list[0]

  return (
    <PageContainer>
      <PageHeader
        title="Outreach"
        description="Draft and edit emails written from the evidence you approved. LeadPilot never sends email: copy the text into your email client."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { k: "Leads without a draft", v: counts.todo, icon: PenLine, c: "text-sky-500" },
          { k: "Email drafts", v: counts.draft, icon: Inbox, c: "text-amber-500" },
        ].map((s) => (
          <Card key={s.k} className="flex-row items-center gap-4 px-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted">
              <s.icon className={cn("size-5", s.c)} />
            </span>
            <div>
              <div className="text-2xl font-semibold tabular-nums">{s.v}</div>
              <div className="text-xs text-muted-foreground">{s.k}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="gap-0 self-start py-0">
          <div className="border-b border-border/70 p-3">
            <Tabs
              value={filter}
              onValueChange={(v) => {
                setFilter(v as Queue)
                setActiveId(null)
              }}
            >
              <TabsList className="w-full">
                <TabsTrigger value="todo">To draft {counts.todo > 0 && <span className="text-xs opacity-60">{counts.todo}</span>}</TabsTrigger>
                <TabsTrigger value="draft">Drafts {counts.draft > 0 && <span className="text-xs opacity-60">{counts.draft}</span>}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="max-h-[640px] overflow-y-auto p-1.5">
            {list.length === 0 ? (
              <div className="px-4 py-14 text-center">
                <CheckCheck className="mx-auto size-8 text-emerald-500/70" />
                <div className="mt-3 text-sm font-medium">Nothing here</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {filter === "todo" ? (
                    <>
                      Every lead with evidence has a draft.{" "}
                      <Link href="/dashboard/research" className="font-medium text-brand hover:underline">
                        Run a research
                      </Link>{" "}
                      to find more.
                    </>
                  ) : (
                    "No email has been drafted yet."
                  )}
                </p>
              </div>
            ) : (
              list.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setActiveId(l.id)}
                  className={cn(
                    "flex w-full gap-3 rounded-lg p-2.5 text-left transition-colors",
                    active?.id === l.id ? "bg-accent" : "hover:bg-muted/50"
                  )}
                >
                  <CompanyAvatar name={l.company} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{l.company}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(l.email?.updatedAt ?? l.researchedAt)}</span>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      Score {l.score} · {l.industry}
                    </div>
                    <div className="mt-1 truncate text-xs">{l.email?.subject ?? "No draft yet"}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {active ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <CompanyAvatar name={active.company} />
              <div>
                <div className="font-medium">{active.company}</div>
                <div className="text-xs text-muted-foreground">
                  Score {active.score} · {active.industry}
                </div>
              </div>
              <Link
                href={`/dashboard/leads/${active.id}?tab=evidence`}
                className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                View evidence <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <EmailEditor lead={active} />
          </div>
        ) : (
          <Card className="flex min-h-80 items-center justify-center text-sm text-muted-foreground">
            Select a lead to work on its email
          </Card>
        )}
      </div>
    </PageContainer>
  )
}
