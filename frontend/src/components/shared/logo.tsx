import Link from "next/link"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-7 items-center justify-center rounded-lg bg-brand-gradient text-white shadow-[0_4px_14px_-4px_var(--brand)]",
        className
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden>
        <path
          d="M4 18 L12 4 L20 18 L12 14 Z"
          fill="currentColor"
          fillOpacity="0.95"
        />
        <path d="M12 14 L12 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark />
      <span className="text-[15px]">LeadPilot</span>
    </Link>
  )
}
