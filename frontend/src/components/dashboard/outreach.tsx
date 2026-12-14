"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, CheckCheck, Inbox, MailCheck, Send } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLeadStore } from "@/lib/store"
import type { EmailStatus } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, EmailStatusBadge } from "./lead-badges"
import { EmailEditor } from "./email-editor"

export function Outreach() {
  const { leads, updateEmail, logActivity } = useLeadStore()
  const pool = leads.filter((l) => l.status !== "disqualified")
  const [filter, setFilter] = React.useState<EmailStatus>("draft")
  const list = pool.filter((l) => l.email.status === filter)
  const [activeId, setActiveId] = React.useState<string | null>(list[0]?.id ?? null)
  const active = pool.find((l) => l.id === activeId && l.email.status === filter) ?? list[0]

  const counts = {
    draft: pool.filter((l) => l.email.status === "draft").length,
    approved: pool.filter((l) => l.email.status === "approved").length,
    sent: pool.filter((l) => l.email.status === "sent").length,
  }

  function approveAll() {
    list.forEach((l) => updateEmail(l.id, { status: "approved" }))
    logActivity({ kind: "approved", title: `${list.length} emails approved`, detail: "Bulk approval · by you" })
    toast.success(`${list.length} drafts approved`)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Outreach"
        description="Review, edit and approve AI-drafted emails. Nothing is sent without your sign-off."
        actions={
          filter === "draft" &&
          list.length > 0 && (
            <Button variant="outline" onClick={approveAll}>
              <CheckCheck /> Approve all {list.length}
            </Button>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { k: "Needs review", v: counts.draft, icon: Inbox, c: "text-amber-500" },
          { k: "Approved & queued", v: counts.approved, icon: MailCheck, c: "text-emerald-500" },
          { k: "Sent this week", v: counts.sent, icon: Send, c: "text-violet-500" },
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
            <Tabs value={filter} onValueChange={(v) => setFilter(v as EmailStatus)}>
              <TabsList className="w-full">
                <TabsTrigger value="draft">Review {counts.draft > 0 && <span className="text-xs opacity-60">{counts.draft}</span>}</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="sent">Sent</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="max-h-[640px] overflow-y-auto p-1.5">
            {list.length === 0 ? (
              <div className="px-4 py-14 text-center">
                <CheckCheck className="mx-auto size-8 text-emerald-500/70" />
                <div className="mt-3 text-sm font-medium">All caught up</div>
                <p className="mt-1 text-xs text-muted-foreground">No emails in this queue.</p>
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
                  <CompanyAvatar name={l.company} color={l.color} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{l.contact.name}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{l.email.updatedAt}</span>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">{l.company}</div>
                    <div className="mt-1 truncate text-xs">{l.email.subject}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {active ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <CompanyAvatar name={active.company} color={active.color} />
              <div>
                <div className="font-medium">{active.company}</div>
                <div className="text-xs text-muted-foreground">
                  Score {active.score} · {active.industry}
                </div>
              </div>
              <EmailStatusBadge status={active.email.status} />
              <Link
                href={`/dashboard/leads/${active.id}`}
                className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                View research <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <EmailEditor lead={active} />
          </div>
        ) : (
          <Card className="flex min-h-80 items-center justify-center text-sm text-muted-foreground">
            Select an email to review
          </Card>
        )}
      </div>
    </PageContainer>
  )
}
