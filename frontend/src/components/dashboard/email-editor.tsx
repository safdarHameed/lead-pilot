"use client"

import * as React from "react"
import { Check, Copy, Loader2, RefreshCw, Send, ShieldCheck, Sparkles, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useLeadStore } from "@/lib/store"
import type { EmailDraft, Lead } from "@/lib/types"
import { cn } from "@/lib/utils"
import { EmailStatusBadge } from "./lead-badges"

const tones: { value: EmailDraft["tone"]; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "concise", label: "Concise" },
  { value: "formal", label: "Formal" },
]

export function EmailEditor({ lead }: { lead: Lead }) {
  // remount the editor whenever the stored draft changes (regenerate, switching leads)
  return <EmailEditorInner key={`${lead.id}|${lead.email.subject}|${lead.email.body}`} lead={lead} />
}

function EmailEditorInner({ lead }: { lead: Lead }) {
  const { updateEmail, regenerateEmail, logActivity } = useLeadStore()
  const [subject, setSubject] = React.useState(lead.email.subject)
  const [body, setBody] = React.useState(lead.email.body)
  const [regenerating, setRegenerating] = React.useState(false)
  const [confirm, setConfirm] = React.useState(false)
  const [sending, setSending] = React.useState(false)

  const dirty = subject !== lead.email.subject || body !== lead.email.body
  const locked = lead.email.status === "sent"
  const words = body.trim().split(/\s+/).filter(Boolean).length

  function save() {
    updateEmail(lead.id, { subject, body, status: "draft" })
    toast.success("Draft saved")
  }

  function regenerate(tone: EmailDraft["tone"]) {
    setRegenerating(true)
    setTimeout(() => {
      regenerateEmail(lead.id, tone)
      setRegenerating(false)
      toast.success(`Rewritten in a ${tone} tone`)
    }, 700)
  }

  function approve() {
    updateEmail(lead.id, { subject, body, status: "approved" })
    logActivity({ kind: "approved", title: "Email approved", detail: `${lead.company} · by you`, leadId: lead.id })
    toast.success("Email approved", { description: "It's queued and ready to send." })
  }

  function send() {
    setSending(true)
    setTimeout(() => {
      updateEmail(lead.id, { subject, body, status: "sent" })
      logActivity({ kind: "sent", title: `Email sent to ${lead.contact.name}`, detail: `${lead.company} · ${lead.contact.title}`, leadId: lead.id })
      setSending(false)
      setConfirm(false)
      toast.success(`Sent to ${lead.contact.email}`)
    }, 900)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-2.5">
        <Sparkles className="size-4 text-brand" />
        <span className="text-sm font-medium">AI draft</span>
        <EmailStatusBadge status={lead.email.status} />
        <span className="text-xs text-muted-foreground">· edited {lead.email.updatedAt}</span>
        <div className="ml-auto flex items-center gap-1 rounded-lg bg-muted p-0.5">
          {tones.map((t) => (
            <button
              key={t.value}
              disabled={locked || regenerating}
              onClick={() => regenerate(t.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50",
                lead.email.tone === t.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-0 divide-y divide-border/70">
        <div className="flex items-center gap-3 px-4 py-2.5 text-sm">
          <span className="w-14 shrink-0 text-muted-foreground">To</span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-xs">
            {lead.contact.name} &lt;{lead.contact.email}&gt;
          </span>
        </div>
        <div className="flex items-center gap-3 px-4 py-1.5 text-sm">
          <span className="w-14 shrink-0 text-muted-foreground">Subject</span>
          <Input
            value={subject}
            disabled={locked}
            onChange={(e) => setSubject(e.target.value)}
            className="h-8 border-0 bg-transparent px-0 font-medium shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
        <div className="relative">
          {regenerating && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/70 backdrop-blur-[2px]">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" /> Rewriting with research context…
              </span>
            </div>
          )}
          <Textarea
            value={body}
            disabled={locked}
            onChange={(e) => setBody(e.target.value)}
            rows={14}
            className="min-h-72 resize-y rounded-none border-0 bg-transparent px-4 py-3 leading-relaxed shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 bg-muted/30 px-4 py-3">
        <span className="text-xs text-muted-foreground">
          {words} words · ~{Math.max(1, Math.round(words / 200))} min read
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              navigator.clipboard?.writeText(`${subject}\n\n${body}`)
              toast.success("Copied to clipboard")
            }}
          >
            <Copy /> Copy
          </Button>
          {locked ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Check className="size-4 text-emerald-500" /> Sent {lead.email.updatedAt}
            </span>
          ) : (
            <>
              {dirty && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSubject(lead.email.subject)
                      setBody(lead.email.body)
                    }}
                  >
                    <Undo2 /> Discard
                  </Button>
                  <Button variant="outline" size="sm" onClick={save}>
                    Save draft
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" disabled={regenerating} onClick={() => regenerate(lead.email.tone)}>
                <RefreshCw className={cn(regenerating && "animate-spin")} /> Regenerate
              </Button>
              {lead.email.status === "approved" && !dirty ? (
                <Button size="sm" onClick={() => setConfirm(true)}>
                  <Send /> Send now
                </Button>
              ) : (
                <Button size="sm" onClick={approve}>
                  <ShieldCheck /> Approve
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send this email?</DialogTitle>
            <DialogDescription>
              This will send the approved email to {lead.contact.name} ({lead.contact.email}) from alex@acme.com.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border/70 bg-muted/30 p-3 text-sm">
            <div className="font-medium">{subject}</div>
            <p className="mt-1 line-clamp-3 text-muted-foreground">{body}</p>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button onClick={send} disabled={sending}>
              {sending ? <Loader2 className="animate-spin" /> : <Send />} Send email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
