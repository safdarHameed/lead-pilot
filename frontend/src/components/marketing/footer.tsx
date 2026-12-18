import Link from "next/link"
import { Logo } from "@/components/shared/logo"

const links = [
  ["Features", "/#features"],
  ["How it works", "/#how-it-works"],
  ["Open the app", "/dashboard"],
]

export function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            An AI research agent that finds companies, checks them against your criteria with quoted evidence and drafts outreach from the evidence you approve.
          </p>
        </div>
        <ul className="flex flex-wrap items-start gap-x-8 gap-y-2.5 md:justify-end">
          {links.map(([l, h]) => (
            <li key={l}>
              <Link href={h} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {l}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
          <span>LeadPilot</span>
          <span>Emails are never sent by the app.</span>
        </div>
      </div>
    </footer>
  )
}
