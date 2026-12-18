"use client"

import * as React from "react"
import { AlertTriangle, Copy, Loader2, RefreshCw, Sparkles, Undo2 } from "lucide-react"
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
import { errorMessage } from "@/lib/api"
import { toneOptions } from "@/lib/options"
import { approvedEvidence, useLeadStore } from "@/lib/store"
import type { Lead, Tone } from "@/lib/types"
import { cn, timeAgo } from "@/lib/utils"

function ToneButtons({ value, disabled, onPick }: { value: Tone; disabled?: boolean; onPick: (t: Tone) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
      {toneOptions.map((t) => (
        <button
          key={t.value}
          type="button"
          disabled={disabled}
          onClick={() => onPick(t.value)}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50",
            value === t.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function EmailEditor({ lead }: { lead: Lead }) {
  // remount whenever the stored draft changes (new draft, save, switching leads)
  return <EmailEditorInner key={`${lead.id}|${lead.email?.updatedAt ?? "none"}`} lead={lead} />
}

function EmailEditorInner({ lead }: { lead: Lead }) {
  const { draftEmail, updateEmail, drafting, senderName } = useLeadStore()
  const email = lead.email
  const [subject, setSubject] = React.useState(email?.subject ?? "")
  const [body, setBody] = React.useState(email?.body ?? "")
  const [tone, setTone] = React.useState<Tone>(email?.tone ?? "concise")
  const [confirmTone, setConfirmTone] = React.useState<Tone | null>(null)

  const busy = drafting.includes(lead.id)
  const evidenceCount = approvedEvidence(lead).length

  async function generate(t: Tone) {
    setConfirmTone(null)
    try {
      await draftEmail(lead.id, t)
      toast.success(`Draft written in a ${t} tone`)
    } catch (error) {
      toast.error("Could not draft the email", { description: errorMessage(error) })
    }
  }

  /* ---------- no draft yet ---------- */
  if (!email) {
    return (
      <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10">
            {busy ? <Loader2 className="size-5 animate-spin text-brand" /> : <Sparkles className="size-5 text-brand" />}
          </span>
          <h3 className="mt-4 font-semibold">{busy ? "Writing the draft…" : "No email drafted yet"}</h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            The draft is written only from the evidence you approved ({evidenceCount} of {lead.evidence.length}) and your
            product description. {senderName.trim() ? `It is signed as ${senderName.trim()}.` : "Add your name in Settings to sign it."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <ToneButtons value={tone} disabled={busy} onPick={setTone} />
            <Button disabled={busy || evidenceCount === 0} onClick={() => generate(tone)}>
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} Draft email
            </Button>
          </div>
          {evidenceCount === 0 && (
            <p className="mt-3 text-xs text-destructive">
              {lead.evidence.length === 0
                ? "This lead has no verified evidence, so there is nothing to write from."
                : "Approve at least one piece of evidence first."}
            </p>
          )}
        </div>
      </div>
    )
  }

  /* ---------- draft ---------- */
  const dirty = subject !== email.subject || body !== email.body
  const words = body.trim().split(/\s+/).filter(Boolean).length

  function requestRegenerate(t: Tone) {
    if (dirty) setConfirmTone(t)
    else void generate(t)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-2.5">
        <Sparkles className="size-4 text-brand" />
        <span className="text-sm font-medium">AI draft</span>
        <span className="text-xs text-muted-foreground">· updated {timeAgo(email.updatedAt)}</span>
        <div className="ml-auto">
          <ToneButtons value={email.tone} disabled={busy} onPick={requestRegenerate} />
        </div>
      </div>

      <div className="space-y-0 divide-y divide-border/70">
        <div className="flex items-center gap-3 px-4 py-1.5 text-sm">
          <span className="w-14 shrink-0 text-muted-foreground">Subject</span>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-8 border-0 bg-transparent px-0 font-medium shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
        <div className="relative">
          {busy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/70 backdrop-blur-[2px]">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" /> Rewriting from the approved evidence…
              </span>
            </div>
          )}
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={14}
            className="min-h-72 resize-y rounded-none border-0 bg-transparent px-4 py-3 leading-relaxed shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
        {email.warnings.length > 0 && (
          <div className="bg-amber-500/5 px-4 py-3 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
              <AlertTriangle className="size-3.5" /> Problems the code still found in the generated draft
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
              {email.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 bg-muted/30 px-4 py-3">
        <span className="text-xs text-muted-foreground">
          {words} words · {body.length} characters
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
          {dirty && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSubject(email.subject)
                  setBody(email.body)
                }}
              >
                <Undo2 /> Discard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  updateEmail(lead.id, { subject, body })
                  toast.success("Draft saved")
                }}
              >
                Save draft
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" disabled={busy} onClick={() => requestRegenerate(email.tone)}>
            <RefreshCw className={cn(busy && "animate-spin")} /> Regenerate
          </Button>
        </div>
      </div>

      <Dialog open={confirmTone !== null} onOpenChange={(open) => !open && setConfirmTone(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace this draft?</DialogTitle>
            <DialogDescription>Your unsaved edits will be replaced by a new draft.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep it</DialogClose>
            <Button onClick={() => confirmTone && generate(confirmTone)}>
              <RefreshCw /> Write a new draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
