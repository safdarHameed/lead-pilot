"use client"

import * as React from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Starter",
    desc: "For founders and solo sellers validating an ICP.",
    monthly: 49,
    annual: 39,
    features: ["500 researched leads / mo", "Qualification scoring", "Email drafts with approval", "CSV export", "1 seat"],
    cta: "Start free trial",
  },
  {
    name: "Growth",
    desc: "For SDR teams that need fresh qualified pipeline every week.",
    monthly: 199,
    annual: 159,
    features: [
      "5,000 researched leads / mo",
      "Custom scoring criteria",
      "Evidence & source citations",
      "HubSpot & Salesforce sync",
      "Up to 10 seats",
      "Priority support",
    ],
    cta: "Start free trial",
    popular: true,
  },
  {
    name: "Enterprise",
    desc: "For revenue orgs with security, scale and governance needs.",
    monthly: null,
    annual: null,
    features: ["Unlimited research runs", "SSO / SAML & audit logs", "Custom data sources", "Dedicated success manager", "Unlimited seats"],
    cta: "Contact sales",
  },
]

export function Pricing() {
  const [annual, setAnnual] = React.useState(true)
  return (
    <section id="pricing" className="scroll-mt-20 border-t border-border/60 bg-muted/20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" /> Pricing
          </div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Simple pricing that scales with pipeline</h2>
          <p className="mt-4 text-lg text-muted-foreground">Start free. Upgrade when the agent is booking you meetings.</p>
          <div className="mt-8 inline-flex items-center rounded-full border border-border bg-background p-1 text-sm">
            {[
              { v: false, l: "Monthly" },
              { v: true, l: "Annual" },
            ].map((o) => (
              <button
                key={o.l}
                onClick={() => setAnnual(o.v)}
                className={cn(
                  "rounded-full px-4 py-1.5 font-medium transition-all",
                  annual === o.v ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {o.l}
                {o.v && <span className={cn("ml-1.5 text-xs", annual ? "text-background/70" : "text-brand")}>−20%</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-7 transition-transform hover:-translate-y-1",
                p.popular ? "border-brand/50 shadow-xl shadow-brand/10 glow-brand" : "border-border/70"
              )}
            >
              {p.popular && (
                <span className="absolute -top-3 left-7 rounded-full bg-brand-gradient px-3 py-0.5 text-xs font-medium text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className="mt-1.5 min-h-10 text-sm text-muted-foreground">{p.desc}</p>
              <div className="mt-6 flex items-baseline gap-1">
                {p.monthly === null ? (
                  <span className="text-4xl font-semibold tracking-tight">Custom</span>
                ) : (
                  <>
                    <span className="text-4xl font-semibold tracking-tight tabular-nums">
                      ${annual ? p.annual : p.monthly}
                    </span>
                    <span className="text-sm text-muted-foreground">/ month</span>
                  </>
                )}
              </div>
              <p className="mt-1 h-4 text-xs text-muted-foreground">
                {p.monthly !== null && (annual ? "Billed annually" : "Billed monthly")}
              </p>
              <Link
                href={p.monthly === null ? "/signup?plan=enterprise" : "/signup"}
                className={cn(
                  buttonVariants({ variant: p.popular ? "default" : "outline", size: "lg" }),
                  "mt-6 h-10 w-full"
                )}
              >
                {p.cta}
              </Link>
              <ul className="mt-7 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-brand" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
