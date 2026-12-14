import { CheckCircle2, Sparkles } from "lucide-react"
import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-3 duration-500">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </div>
      <div className="relative hidden overflow-hidden border-l border-border/60 bg-muted/30 lg:block">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]" />
        <div className="pointer-events-none absolute top-1/4 left-1/2 size-[480px] -translate-x-1/2 rounded-full bg-brand/20 blur-[110px]" />
        <div className="relative flex h-full flex-col justify-center px-14">
          <div className="max-w-md">
            <div className="animate-float rounded-2xl border border-border/80 bg-card/90 p-5 shadow-2xl shadow-black/10 backdrop-blur">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="size-4 text-brand" /> Lead qualified
                <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-500">
                  94 / 100
                </span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-800 text-sm font-semibold text-white">
                  LF
                </span>
                <div>
                  <div className="font-medium">Lumen Freight</div>
                  <div className="text-xs text-muted-foreground">Logistics · 420 employees · Chicago</div>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {["Raised $85M Series C for GTM expansion", "9 open SDR roles in the last 30 days", "New VP Sales from outbound-led org"].map(
                  (s) => (
                    <li key={s} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" /> {s}
                    </li>
                  )
                )}
              </ul>
            </div>
            <blockquote className="mt-12 text-lg font-medium tracking-tight text-balance">
              “We replaced three research tools and an intern spreadsheet. LeadPilot gives our reps a qualified list
              and a reason to reach out — every morning.”
            </blockquote>
            <div className="mt-4 text-sm text-muted-foreground">Sasha Ito · Head of Growth, Halcyon</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12s4.2 9.5 9.4 9.5c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  )
}
