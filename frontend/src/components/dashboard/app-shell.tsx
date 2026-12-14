"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  ChevronsUpDown,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  CreditCard,
  User,
} from "lucide-react"
import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button, buttonVariants } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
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

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { leads } = useLeadStore()
  const counts: Record<string, number> = {
    "/dashboard/leads": leads.filter((l) => l.status === "new").length,
    "/dashboard/outreach": leads.filter((l) => l.email.status === "draft" && l.status !== "disqualified").length,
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

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-3">
      <div className="flex items-center justify-between px-1.5 pt-1.5">
        <Logo href="/dashboard" />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-lg border border-sidebar-border bg-background/50 px-2.5 py-2 text-left text-sm transition-colors hover:bg-sidebar-accent/60">
          <span className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-zinc-700 to-zinc-900 text-[11px] font-semibold text-white">
            A
          </span>
          <span className="flex-1 truncate font-medium">Acme Inc.</span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            <DropdownMenuItem>Acme Inc. · Growth</DropdownMenuItem>
            <DropdownMenuItem>Acme EMEA · Starter</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Plus /> Create workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="flex-1">
        <div className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-muted-foreground/80 uppercase">
          Workspace
        </div>
        <NavLinks onNavigate={onNavigate} />
      </div>
      <div className="rounded-xl border border-sidebar-border bg-gradient-to-b from-brand/10 to-transparent p-3.5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="size-4 text-brand" /> Growth plan
        </div>
        <p className="mt-1 text-xs text-muted-foreground">3,612 of 5,000 lead credits used</p>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[72%] rounded-full bg-brand-gradient" />
        </div>
        <Link
          href="/dashboard/settings?tab=billing"
          onClick={onNavigate}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3 w-full")}
        >
          Upgrade
        </Link>
      </div>
    </div>
  )
}

function Notifications() {
  const { activity } = useLeadStore()
  const [seen, setSeen] = React.useState(false)
  return (
    <DropdownMenu onOpenChange={(o) => o && setSeen(true)}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Notifications" className="relative" />}>
        <Bell className="size-4" />
        {!seen && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand ring-2 ring-background" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          {activity.slice(0, 5).map((a) => (
            <DropdownMenuItem key={a.id} className="flex-col items-start gap-0.5 py-2">
              <span className="text-sm font-medium">{a.title}</span>
              <span className="line-clamp-1 text-xs text-muted-foreground">{a.detail}</span>
              <span className="text-[11px] text-muted-foreground/70">{a.time}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserMenu() {
  const router = useRouter()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar className="size-8">
          <AvatarFallback className="bg-brand-gradient text-xs font-semibold text-white">AM</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-foreground">
            <div className="text-sm font-medium">Alex Morgan</div>
            <div className="text-xs font-normal text-muted-foreground">alex@acme.com</div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
          <User /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/settings?tab=billing")}>
          <CreditCard /> Billing
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => router.push("/login")}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function GlobalSearch() {
  const router = useRouter()
  const { leads } = useLeadStore()
  const [q, setQ] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const results = q
    ? leads.filter((l) => `${l.company} ${l.industry} ${l.contact.name}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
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
        placeholder="Search leads, companies, contacts…"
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
            <Notifications />
            <div className="ml-1">
              <UserMenu />
            </div>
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
