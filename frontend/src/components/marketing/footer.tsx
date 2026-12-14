import Link from "next/link"
import { Logo } from "@/components/shared/logo"

const cols = [
  { title: "Product", links: [["Features", "/#features"], ["Pricing", "/#pricing"], ["Live demo", "/dashboard"], ["Changelog", "/#"]] },
  { title: "Company", links: [["About", "/#"], ["Careers", "/#"], ["Blog", "/#"], ["Contact", "/#"]] },
  { title: "Resources", links: [["Docs", "/#"], ["Security", "/#"], ["Privacy", "/#"], ["Terms", "/#"]] },
]

export function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            The AI research agent that finds, qualifies and drafts outreach to your next best customers.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-medium">{c.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {c.links.map(([l, h]) => (
                <li key={l}>
                  <Link href={h} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
          <span>© 2026 LeadPilot, Inc. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" /> All systems operational
          </span>
        </div>
      </div>
    </footer>
  )
}
