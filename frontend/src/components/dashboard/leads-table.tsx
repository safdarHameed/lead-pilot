"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  SearchX,
} from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useLeadStore } from "@/lib/store"
import type { Lead, LeadStatus } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PageContainer, PageHeader } from "./app-shell"
import { CompanyAvatar, ScoreBar, StatusBadge, statusMeta, statusOrder } from "./lead-badges"

type SortKey = "score" | "company" | "employees"
const PAGE_SIZE = 8

type SortState = { key: SortKey; dir: "asc" | "desc" }

function SortHead({
  k,
  sort,
  onSort,
  children,
  className,
}: {
  k: SortKey
  sort: SortState
  onSort: (s: SortState) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <TableHead className={className}>
      <button
        className="inline-flex items-center gap-1 hover:text-foreground"
        onClick={() => onSort({ key: k, dir: sort.key === k && sort.dir === "desc" ? "asc" : "desc" })}
      >
        {children}
        {sort.key === k ? (
          sort.dir === "desc" ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />
        ) : (
          <ArrowUpDown className="size-3 opacity-40" />
        )}
      </button>
    </TableHead>
  )
}

export function LeadsTable() {
  const router = useRouter()
  const { leads, setStatus, logActivity } = useLeadStore()
  const [tab, setTab] = React.useState<"all" | LeadStatus>("all")
  const [q, setQ] = React.useState("")
  const [industry, setIndustry] = React.useState("all")
  const [minScore, setMinScore] = React.useState("0")
  const [sort, setSort] = React.useState<SortState>({ key: "score", dir: "desc" })
  const [selected, setSelected] = React.useState<string[]>([])
  const [rawPage, setPage] = React.useState(0)

  const industries = Array.from(new Set(leads.map((l) => l.industry))).sort()

  const filtered = React.useMemo(() => {
    const num = (s: string) => Number(s.replace(/,/g, ""))
    return leads
      .filter((l) => tab === "all" || l.status === tab)
      .filter((l) => industry === "all" || l.industry === industry)
      .filter((l) => l.score >= Number(minScore))
      .filter((l) =>
        `${l.company} ${l.domain} ${l.industry} ${l.contact.name} ${l.location}`.toLowerCase().includes(q.toLowerCase())
      )
      .sort((a, b) => {
        const d = sort.dir === "asc" ? 1 : -1
        if (sort.key === "company") return a.company.localeCompare(b.company) * d
        if (sort.key === "employees") return (num(a.employees) - num(b.employees)) * d
        return (a.score - b.score) * d
      })
  }, [leads, tab, industry, minScore, q, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(rawPage, pages - 1)
  const rows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id))

  const counts = Object.fromEntries(statusOrder.map((s) => [s, leads.filter((l) => l.status === s).length]))

  function changeStatus(ids: string[], status: LeadStatus) {
    setStatus(ids, status)
    if (status === "qualified" && ids.length === 1) {
      const l = leads.find((x) => x.id === ids[0])
      if (l) logActivity({ kind: "qualified", title: `${l.company} qualified`, detail: `Score ${l.score} · marked by you`, leadId: l.id })
    }
    toast.success(`${ids.length} lead${ids.length > 1 ? "s" : ""} marked as ${statusMeta[status].label.toLowerCase()}`)
    setSelected([])
  }

  function exportCsv(list: Lead[]) {
    const header = "Company,Domain,Industry,Employees,Score,Status,Contact,Title,Email"
    const body = list
      .map((l) => [l.company, l.domain, l.industry, l.employees, l.score, l.status, l.contact.name, l.contact.title, l.contact.email].map((v) => `"${v}"`).join(","))
      .join("\n")
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "leadpilot-leads.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${list.length} leads to CSV`)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Leads"
        description={`${leads.length} researched companies · ${counts.qualified} qualified`}
        actions={
          <>
            <Button variant="outline" onClick={() => exportCsv(filtered)}>
              <Download /> Export
            </Button>
            <Link href="/dashboard/research" className={buttonVariants()}>
              <Plus className="size-4" /> Find more leads
            </Link>
          </>
        }
      />

      <div className="-mx-1 overflow-x-auto px-1">
        <Tabs value={tab} onValueChange={(v) => {
            setTab(v as typeof tab)
            setPage(0)
          }}>
          <TabsList variant="line" className="h-9">
            <TabsTrigger value="all" className="px-3">
              All <span className="ml-1 text-xs text-muted-foreground tabular-nums">{leads.length}</span>
            </TabsTrigger>
            {statusOrder.map((s) => (
              <TabsTrigger key={s} value={s} className="px-3">
                {statusMeta[s].label} <span className="ml-1 text-xs text-muted-foreground tabular-nums">{counts[s]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 border-b border-border/70 p-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => {
                setQ(e.target.value)
                setPage(0)
              }} placeholder="Filter by company, contact, location…" className="pl-8 sm:max-w-xs" />
          </div>
          <div className="flex flex-wrap gap-2">
            <SimpleSelect
              value={industry}
              onChange={(v) => {
                setIndustry(v)
                setPage(0)
              }}
              options={[{ value: "all", label: "All industries" }, ...industries.map((i) => ({ value: i, label: i }))]}
            />
            <SimpleSelect
              value={minScore}
              onChange={(v) => {
                setMinScore(v)
                setPage(0)
              }}
              className="min-w-32"
              options={[
                { value: "0", label: "Any score" },
                { value: "60", label: "Score 60+" },
                { value: "75", label: "Score 75+" },
                { value: "85", label: "Score 85+" },
              ]}
            />
          </div>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-brand/5 px-4 py-2 text-sm animate-in fade-in slide-in-from-top-1">
            <span className="font-medium">{selected.length} selected</span>
            <span className="mx-1 h-4 w-px bg-border" />
            <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "qualified")}>
              <CheckCircle2 /> Qualify
            </Button>
            <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "nurture")}>
              <Clock /> Nurture
            </Button>
            <Button size="sm" variant="ghost" onClick={() => changeStatus(selected, "disqualified")}>
              <Ban /> Disqualify
            </Button>
            <Button size="sm" variant="ghost" onClick={() => exportCsv(leads.filter((l) => selected.includes(l.id)))}>
              <Download /> Export
            </Button>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setSelected([])}>
              Clear
            </Button>
          </div>
        )}

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(c) =>
                    setSelected((s) => (c ? Array.from(new Set([...s, ...rows.map((r) => r.id)])) : s.filter((id) => !rows.some((r) => r.id === id))))
                  }
                  aria-label="Select all"
                />
              </TableHead>
              <SortHead sort={sort} onSort={setSort} k="company">Company</SortHead>
              <TableHead className="hidden md:table-cell">Industry</TableHead>
              <SortHead sort={sort} onSort={setSort} k="employees" className="hidden lg:table-cell">Size</SortHead>
              <TableHead className="hidden xl:table-cell">Contact</TableHead>
              <SortHead sort={sort} onSort={setSort} k="score">Score</SortHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="py-16 text-center">
                  <SearchX className="mx-auto size-8 text-muted-foreground/50" />
                  <div className="mt-3 font-medium">No leads match these filters</div>
                  <p className="mt-1 text-sm text-muted-foreground">Try widening your search or score threshold.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setQ("")
                      setIndustry("all")
                      setMinScore("0")
                      setTab("all")
                    }}
                  >
                    Reset filters
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((l) => (
                <TableRow
                  key={l.id}
                  data-state={selected.includes(l.id) ? "selected" : undefined}
                  className="group cursor-pointer"
                  onClick={() => router.push(`/dashboard/leads/${l.id}`)}
                >
                  <TableCell className="pl-4" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selected.includes(l.id)}
                      onCheckedChange={(c) => setSelected((s) => (c ? [...s, l.id] : s.filter((x) => x !== l.id)))}
                      aria-label={`Select ${l.company}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <CompanyAvatar name={l.company} color={l.color} />
                      <div className="min-w-0">
                        <div className="font-medium group-hover:text-brand">{l.company}</div>
                        <div className="text-xs text-muted-foreground">{l.domain}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{l.industry}</TableCell>
                  <TableCell className="hidden text-muted-foreground tabular-nums lg:table-cell">{l.employees}</TableCell>
                  <TableCell className="hidden xl:table-cell">
                    <div className="text-sm">{l.contact.name}</div>
                    <div className="text-xs text-muted-foreground">{l.contact.title}</div>
                  </TableCell>
                  <TableCell>
                    <ScoreBar score={l.score} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={l.status} />
                  </TableCell>
                  <TableCell className="pr-4" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Lead actions" />}>
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/leads/${l.id}`)}>
                          <Eye /> View details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/leads/${l.id}?tab=outreach`)}>
                          <Mail /> Review email
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => changeStatus([l.id], "qualified")}>
                          <CheckCircle2 /> Mark qualified
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => changeStatus([l.id], "nurture")}>
                          <Clock /> Move to nurture
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => changeStatus([l.id], "disqualified")}>
                          <Ban /> Disqualify
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between border-t border-border/70 px-4 py-3 text-sm text-muted-foreground">
          <span>
            {filtered.length === 0 ? 0 : page * PAGE_SIZE + 1}–{Math.min(filtered.length, (page + 1) * PAGE_SIZE)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className={cn("tabular-nums")}>
              {page + 1} / {pages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Card>
    </PageContainer>
  )
}
