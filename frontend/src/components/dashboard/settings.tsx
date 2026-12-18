"use client"

import * as React from "react"
import { Database, PenLine, RefreshCw, Server, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { API_URL } from "@/lib/api"
import { useHydrated, useLeadStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader, useApiHealth } from "./app-shell"
import { PageSkeleton } from "./page-skeleton"

export function Settings() {
  const hydrated = useHydrated()
  const { senderName, setSenderName, leads, runs, clearAll } = useLeadStore()
  const health = useApiHealth()
  const [confirm, setConfirm] = React.useState(false)

  if (!hydrated) return <PageSkeleton />

  const drafts = leads.filter((l) => l.email).length

  return (
    <PageContainer className="max-w-3xl">
      <PageHeader title="Settings" description="The sender name for emails, the API connection and the data saved in this browser." />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PenLine className="size-4 text-brand" /> Email sender
          </CardTitle>
          <CardDescription>The name email drafts are signed with. It is sent to the API with each draft request.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="sender-name">Your name</Label>
          <Input
            id="sender-name"
            className="sm:max-w-sm"
            value={senderName}
            maxLength={80}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="e.g. Nikita"
          />
          <p className="text-xs text-muted-foreground">Leave it empty to sign as &ldquo;the founder&rdquo;. Existing drafts do not change.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="size-4 text-brand" /> API connection
          </CardTitle>
          <CardDescription>
            Set <code className="rounded bg-muted px-1 py-0.5 text-[11px]">NEXT_PUBLIC_API_URL</code> before starting the app to use another address.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {[
            ["Address", API_URL],
            ["Status", health.state === "ok" ? "Connected" : health.state === "down" ? "Unreachable" : "Checking…"],
            ["Model", health.model ?? "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">{k}</span>
              <span
                className={cn(
                  "truncate font-medium",
                  k === "Status" && health.state === "ok" && "text-emerald-600 dark:text-emerald-400",
                  k === "Status" && health.state === "down" && "text-red-600 dark:text-red-400"
                )}
              >
                {v}
              </span>
            </div>
          ))}
          {health.state === "down" && <p className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs break-words">{health.error}</p>}
          <Button variant="outline" size="sm" disabled={health.state === "checking"} onClick={health.recheck}>
            <RefreshCw className={cn(health.state === "checking" && "animate-spin")} /> Check again
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-4 text-brand" /> Saved data
          </CardTitle>
          <CardDescription>
            The API stores nothing. Leads, runs and drafts are kept in this browser only and are not shared with other devices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { k: "Leads", v: leads.length },
              { k: "Runs", v: runs.length },
              { k: "Email drafts", v: drafts },
            ].map((x) => (
              <div key={x.k} className="rounded-lg border border-border/70 bg-muted/30 py-2.5">
                <div className="text-lg font-semibold tabular-nums">{x.v}</div>
                <div className="text-[11px] text-muted-foreground">{x.k}</div>
              </div>
            ))}
          </div>
          <Button variant="destructive" size="sm" disabled={leads.length + runs.length === 0} onClick={() => setConfirm(true)}>
            <Trash2 /> Delete all saved data
          </Button>
        </CardContent>
      </Card>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete all saved data?</DialogTitle>
            <DialogDescription>
              This removes {leads.length} lead{leads.length === 1 ? "" : "s"}, {runs.length} run{runs.length === 1 ? "" : "s"} and {drafts} email
              draft{drafts === 1 ? "" : "s"} from this browser. It cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                clearAll()
                setConfirm(false)
                toast.success("Saved data deleted")
              }}
            >
              <Trash2 /> Delete everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
