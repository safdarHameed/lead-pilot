"use client"

import { ThemeProvider } from "next-themes"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { LeadStoreProvider } from "@/lib/store"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <LeadStoreProvider>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </LeadStoreProvider>
      </TooltipProvider>
    </ThemeProvider>
  )
}
