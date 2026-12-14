import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/shared/logo"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div>
        <p className="text-sm font-medium text-brand">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      </div>
      <div className="flex gap-2">
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Home</Link>
        <Link href="/dashboard" className={buttonVariants()}>Go to dashboard</Link>
      </div>
    </div>
  )
}
