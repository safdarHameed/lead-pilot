"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { History, Inbox, LayoutDashboard, Menu, Plus, RefreshCw, Search, Settings, Sparkles, Users } from "lucide-react"
import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { API_URL, api, errorMessage, isAbort } from "@/lib/api"
import { useLeadStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/research", label: "New research", icon: Sparkles },
  { href: "/dashboard/leads", label: "Leads", icon: Users },
  { href: "/dashboard/outreach", label: "Outreach", icon: Inbox },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

/* The pathname of a dynamic route (/dashboard/leads/[id]) is known only at request time,
   so the links are prerendered without an active item and updated when it streams in. */
function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <React.Suspense fallback={<NavList pathname="" onNavigate={onNavigate} />}>
      <CurrentNavList onNavigate={onNavigate} />
    </React.Suspense>
  )
}

function CurrentNavList({ onNavigate }: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} onNavigate={onNavigate} />
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { leads } = useLeadStore()
  const counts: Record<string, number> = {
    "/dashboard/leads": leads.length,
    "/dashboard/outreach": leads.filter((l) => l.email).length,
  }
  return (
    <nav className="flex flex-col gap-0.5">
      {nav.map((item) => {
        const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
              active
                ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
            )}
          >
            {active && <span className="absolute top-1/2 -left-3 h-4 w-0.5 -translate-y-1/2 rounded-r bg-brand" />}
            <item.icon className={cn("size-4", active && "text-brand")} />
            {item.label}
            {counts[item.href] ? (
              <span className="ml-auto rounded-md bg-muted px-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                {counts[item.href]}
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}

type Health = { state: "checking" | "ok" | "down"; model?: string; error?: string }

/** GET /health: is the backend reachable, and which model does it use. */
export function useApiHealth() {
  const [health, setHealth] = React.useState<Health>({ state: "checking" })
  const [attempt, setAttempt] = React.useState(0)

  React.useEffect(() => {
    const controller = new AbortController()
    api
      .health(controller.signal)
      .then((h) => setHealth({ state: "ok", model: h.model }))
      .catch((error) => {
        if (!isAbort(error)) setHealth({ state: "down", error: errorMessage(error) })
      })
    return () => controller.abort()
  }, [attempt])

  const recheck = React.useCallback(() => {
    setHealth({ state: "checking" })
    setAttempt((n) => n + 1)
  }, [])

  return { ...health, recheck }
}

function ApiStatus() {
  const health = useApiHealth()
  return (
    <div className="rounded-xl border border-sidebar-border bg-background/50 p-3.5">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span
          className={cn(
            "size-2 rounded-full",
            health.state === "ok" ? "bg-emerald-500" : health.state === "down" ? "bg-red-500" : "animate-pulse bg-muted-foreground/50"
          )}
        />
        {health.state === "ok" ? "API connected" : health.state === "down" ? "API unreachable" : "Checking API…"}
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground" title={API_URL}>
        {health.state === "ok" ? `Model: ${health.model}` : API_URL}
      </p>
      {health.state === "down" && (
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={health.recheck}>
          <RefreshCw /> Retry
        </Button>
      )}
    </div>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-3">
      <div className="flex items-center justify-between px-1.5 pt-1.5">
        <Logo href="/dashboard" />
      </div>
      <div className="flex-1">
        <NavLinks onNavigate={onNavigate} />
      </div>
      <ApiStatus />
    </div>
  )
}

function GlobalSearch() {
  const router = useRouter()
  const { leads } = useLeadStore()
  const [q, setQ] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const results = q
    ? leads.filter((l) => `${l.company} ${l.domain} ${l.industry} ${l.location}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : []

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Search leads by company, industry, location…"
        className="h-8.5 bg-muted/40 pr-12 pl-8"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-border bg-background px-1.5 text-[10px] text-muted-foreground sm:block">
        ⌘K
      </kbd>
      {focused && q && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg animate-in fade-in slide-in-from-top-1">
          {results.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">No leads match “{q}”</div>
          ) : (
            results.map((l) => (
              <button
                key={l.id}
                onMouseDown={() => {
                  router.push(`/dashboard/leads/${l.id}`)
                  setQ("")
                }}
                className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm hover:bg-accent"
              >
                <span>
                  <span className="font-medium">{l.company}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{l.industry}</span>
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{l.score}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}>
            <Menu className="size-4" />
          </Button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-1">
            <Link href="/dashboard/research" className={cn(buttonVariants({ size: "sm" }), "mr-1 hidden sm:inline-flex")}>
              <Plus className="size-3.5" /> New research
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}

export function PageHeader({
  title,
  description,
  actions,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {children}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function PageContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 animate-in fade-in duration-500", className)}>
      {children}
    </div>
  )
}
