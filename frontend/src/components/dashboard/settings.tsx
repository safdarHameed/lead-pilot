"use client"

import * as React from "react"
import { Bot, Check, CreditCard, Plug, Bell, User, Building2, Monitor, Moon, Sun, KeyRound, Eye, EyeOff } from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SimpleSelect } from "@/components/shared/simple-select"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "workspace", label: "Workspace & ICP", icon: Building2 },
  { id: "agent", label: "Agent", icon: Bot },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "billing", label: "Billing", icon: CreditCard },
] as const

type Section = (typeof sections)[number]["id"]

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      {children}
    </div>
  )
}

function SaveFooter({ label = "Save changes" }: { label?: string }) {
  return (
    <CardFooter className="justify-end border-t border-border/70 bg-muted/20 py-3">
      <Button size="sm" onClick={() => toast.success("Settings saved")}>
        {label}
      </Button>
    </CardFooter>
  )
}

function Profile() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>This is how you appear to teammates and in outreach signatures.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="bg-brand-gradient text-lg font-semibold text-white">AM</AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm" onClick={() => toast("Avatar upload is not available in the demo")}>
              Change avatar
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fn">Full name</Label>
              <Input id="fn" defaultValue="Alex Morgan" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="em">Email</Label>
              <Input id="em" defaultValue="alex@acme.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ti">Job title</Label>
              <Input id="ti" defaultValue="Account Executive" />
            </div>
            <div className="space-y-1.5">
              <Label>Timezone</Label>
              <SimpleSelect
                className="w-full"
                value="pst"
                onChange={() => {}}
                options={[{ value: "pst", label: "Pacific Time (UTC−8)" }]}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sig">Email signature</Label>
            <Textarea id="sig" rows={3} defaultValue={"Best,\nAlex Morgan\nAccount Executive, Acme"} />
          </div>
        </CardContent>
        <SaveFooter />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how LeadPilot looks on this device.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-3">
          {[
            { v: "light", l: "Light", i: Sun },
            { v: "dark", l: "Dark", i: Moon },
            { v: "system", l: "System", i: Monitor },
          ].map((o) => (
            <button
              key={o.v}
              onClick={() => setTheme(o.v)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-all",
                theme === o.v ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-border hover:bg-muted/40"
              )}
            >
              <o.i className="size-5" />
              {o.l}
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function Workspace() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace & default ICP</CardTitle>
        <CardDescription>Used to pre-fill new research runs.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Workspace name</Label>
            <Input defaultValue="Acme Inc." />
          </div>
          <div className="space-y-1.5">
            <Label>Website</Label>
            <Input defaultValue="acme.com" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Product description</Label>
          <Textarea rows={3} defaultValue="AI research agent for B2B outbound sales teams." />
        </div>
        <div className="space-y-1.5">
          <Label>Default ideal customer profile</Label>
          <Textarea rows={3} defaultValue="B2B companies with 100–1,500 employees building or scaling outbound sales teams." />
        </div>
        <div className="space-y-1.5">
          <Label>Excluded domains</Label>
          <Input defaultValue="acme.com, competitor.io" />
        </div>
      </CardContent>
      <SaveFooter />
    </Card>
  )
}

function Agent() {
  const [threshold, setThreshold] = React.useState(75)
  const [weights, setWeights] = React.useState({ fit: 25, intent: 25, budget: 20, timing: 15, tech: 15 })
  const total = Object.values(weights).reduce((a, b) => a + b, 0)
  const [opts, setOpts] = React.useState({ autoDraft: true, approval: true, autoQualify: false, refresh: true })
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Qualification</CardTitle>
          <CardDescription>Tune how the agent scores and qualifies leads.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between text-sm">
              <Label>Qualification threshold</Label>
              <span className="font-semibold tabular-nums text-brand">{threshold}</span>
            </div>
            <input
              type="range"
              min={40}
              max={95}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--brand)]"
            />
            <p className="mt-1 text-xs text-muted-foreground">Leads scoring {threshold}+ are marked qualified automatically.</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Criteria weights</Label>
              <span className={cn("text-xs tabular-nums", total === 100 ? "text-emerald-500" : "text-amber-500")}>
                Total {total} / 100
              </span>
            </div>
            {(
              [
                ["fit", "ICP firmographic fit"],
                ["intent", "Buying intent signals"],
                ["budget", "Budget & funding"],
                ["timing", "Timing & triggers"],
                ["tech", "Tech stack compatibility"],
              ] as const
            ).map(([k, l]) => (
              <div key={k} className="flex items-center gap-4 text-sm">
                <span className="w-48 shrink-0 text-muted-foreground">{l}</span>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={weights[k]}
                  onChange={(e) => setWeights((w) => ({ ...w, [k]: Number(e.target.value) }))}
                  className="flex-1 accent-[var(--brand)]"
                />
                <span className="w-8 text-right font-medium tabular-nums">{weights[k]}</span>
              </div>
            ))}
          </div>
        </CardContent>
        <SaveFooter />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Automation</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/70">
          <Row title="Auto-draft outreach" desc="Generate a personalized email for each qualified lead.">
            <Switch checked={opts.autoDraft} onCheckedChange={(v) => setOpts((o) => ({ ...o, autoDraft: v }))} />
          </Row>
          <Row title="Require human approval" desc="Emails are never sent without explicit approval.">
            <Switch
              checked={opts.approval}
              onCheckedChange={(v) => {
                setOpts((o) => ({ ...o, approval: v }))
                if (!v) toast.warning("Approval disabled — approved drafts will send automatically.")
              }}
            />
          </Row>
          <Row title="Auto-qualify above threshold" desc="Skip manual review for very high scores.">
            <Switch checked={opts.autoQualify} onCheckedChange={(v) => setOpts((o) => ({ ...o, autoQualify: v }))} />
          </Row>
          <Row title="Weekly research refresh" desc="Re-check qualified leads for new signals every Monday.">
            <Switch checked={opts.refresh} onCheckedChange={(v) => setOpts((o) => ({ ...o, refresh: v }))} />
          </Row>
        </CardContent>
      </Card>
    </div>
  )
}

function Notifications() {
  const items = [
    ["Research run completed", "When an agent run finishes.", true],
    ["New high-score lead", "When a lead scores above 90.", true],
    ["Drafts awaiting approval", "Daily digest of emails to review.", true],
    ["Replies received", "When a prospect replies to outreach.", true],
    ["Weekly summary", "Pipeline and agent performance every Friday.", false],
  ] as const
  const [state, setState] = React.useState<boolean[]>(items.map((i) => i[2]))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what you hear about, via email and Slack.</CardDescription>
      </CardHeader>
      <CardContent className="divide-y divide-border/70">
        {items.map(([t, d], i) => (
          <Row key={t} title={t} desc={d}>
            <Switch checked={state[i]} onCheckedChange={(v) => setState((s) => s.map((x, j) => (j === i ? v : x)))} />
          </Row>
        ))}
      </CardContent>
      <SaveFooter />
    </Card>
  )
}

const integrationList = [
  { id: "hubspot", name: "HubSpot", desc: "Sync leads, contacts and approved emails.", color: "#ff7a59", connected: true },
  { id: "salesforce", name: "Salesforce", desc: "Push qualified leads as accounts and leads.", color: "#00a1e0", connected: false },
  { id: "outreach", name: "Outreach", desc: "Send approved emails into sequences.", color: "#5951ff", connected: false },
  { id: "slack", name: "Slack", desc: "Get notified about new qualified leads.", color: "#4a154b", connected: true },
  { id: "gmail", name: "Gmail", desc: "Send approved emails from your inbox.", color: "#ea4335", connected: true },
  { id: "linkedin", name: "LinkedIn", desc: "Enrich contacts with profile data.", color: "#0a66c2", connected: false },
]

function Integrations() {
  const [connected, setConnected] = React.useState<Record<string, boolean>>(
    Object.fromEntries(integrationList.map((i) => [i.id, i.connected]))
  )
  const [show, setShow] = React.useState(false)
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {integrationList.map((i) => (
          <Card key={i.id}>
            <CardContent className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: i.color }}>
                {i.name[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-medium">
                  {i.name}
                  {connected[i.id] && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-normal text-emerald-500">
                      <Check className="size-3" /> Connected
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{i.desc}</p>
              </div>
              <Button
                size="sm"
                variant={connected[i.id] ? "outline" : "default"}
                onClick={() => {
                  setConnected((c) => ({ ...c, [i.id]: !c[i.id] }))
                  toast.success(connected[i.id] ? `${i.name} disconnected` : `${i.name} connected`)
                }}
              >
                {connected[i.id] ? "Disconnect" : "Connect"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-4" /> API key
          </CardTitle>
          <CardDescription>Use the LeadPilot API to trigger research runs programmatically.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <div className="relative flex-1">
            <Input readOnly value={show ? "lp_live_demo_8f3a91c2e7b4d6" : "lp_live_••••••••••••••••••••"} className="pr-10 font-mono text-xs" />
            <button
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShow((s) => !s)}
              aria-label="Toggle key visibility"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Button variant="outline" onClick={() => toast.success("New API key generated (demo)")}>
            Regenerate
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function Billing() {
  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-brand/15 blur-3xl" />
        <CardHeader>
          <CardTitle>Growth plan</CardTitle>
          <CardDescription>$159 / month · billed annually · renews Jan 14, 2027</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { k: "Lead credits", used: 3612, max: 5000 },
            { k: "Seats", used: 6, max: 10 },
            { k: "Research runs", used: 23, max: 100 },
          ].map((u) => (
            <div key={u.k}>
              <div className="flex justify-between text-sm">
                <span>{u.k}</span>
                <span className="text-muted-foreground tabular-nums">
                  {u.used.toLocaleString()} / {u.max.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${(u.used / u.max) * 100}%` }} />
              </div>
            </div>
          ))}
        </CardContent>
        <CardFooter className="gap-2 border-t border-border/70 bg-muted/20 py-3">
          <Button size="sm" onClick={() => toast.success("Redirecting to upgrade (demo)")}>
            Upgrade to Enterprise
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toast("Plan management is not available in the demo")}>
            Manage plan
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/70">
          {["Dec 14, 2026", "Nov 14, 2026", "Oct 14, 2026"].map((d) => (
            <div key={d} className="flex items-center justify-between py-3 text-sm first:pt-0 last:pb-0">
              <span>{d}</span>
              <span className="text-muted-foreground">$159.00</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400">Paid</span>
              <Button variant="ghost" size="sm" onClick={() => toast.success(`Invoice ${d} downloaded (demo)`)}>
                Download
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export function Settings({ initialTab }: { initialTab?: string }) {
  const valid = sections.some((s) => s.id === initialTab)
  const [active, setActive] = React.useState<Section>(valid ? (initialTab as Section) : "profile")
  return (
    <PageContainer className="max-w-6xl">
      <PageHeader title="Settings" description="Manage your profile, workspace, agent behavior and billing." />
      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                active === s.id ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <s.icon className="size-4" /> {s.label}
            </button>
          ))}
        </nav>
        <div key={active} className="min-w-0 animate-in fade-in slide-in-from-bottom-1 duration-300">
          {active === "profile" && <Profile />}
          {active === "workspace" && <Workspace />}
          {active === "agent" && <Agent />}
          {active === "notifications" && <Notifications />}
          {active === "integrations" && <Integrations />}
          {active === "billing" && <Billing />}
        </div>
      </div>
    </PageContainer>
  )
}
