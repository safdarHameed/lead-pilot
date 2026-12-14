"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { GoogleIcon } from "./auth-shell"

function Field({
  id,
  label,
  error,
  children,
  action,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const [show, setShow] = React.useState(false)
  return (
    <div className="relative">
      <Input type={show ? "text" : "password"} className="h-10 pr-10" {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

function SocialButtons() {
  const router = useRouter()
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full"
        onClick={() => {
          toast.success("Signed in with Google (demo)")
          router.push("/dashboard")
        }}
      >
        <GoogleIcon /> Continue with Google
      </Button>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or continue with email <span className="h-px flex-1 bg-border" />
      </div>
    </>
  )
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = React.useState("alex@acme.com")
  const [password, setPassword] = React.useState("password123")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!emailOk(email)) next.email = "Enter a valid work email."
    if (password.length < 6) next.password = "Password must be at least 6 characters."
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    setTimeout(() => {
      toast.success("Welcome back, Alex")
      router.push("/dashboard")
    }, 900)
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <SocialButtons />
      <Field id="email" label="Work email" error={errors.email}>
        <Input id="email" type="email" className="h-10" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
      </Field>
      <Field
        id="password"
        label="Password"
        error={errors.password}
        action={
          <Link href="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground">
            Forgot password?
          </Link>
        }
      >
        <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <Checkbox defaultChecked /> Keep me signed in
      </label>
      <Button type="submit" className="h-10 w-full" disabled={loading}>
        {loading && <Loader2 className="animate-spin" />} Sign in
      </Button>
    </form>
  )
}

export function SignupForm() {
  const router = useRouter()
  const [form, setForm] = React.useState({ name: "", company: "", email: "", password: "" })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)
  const strength = Math.min(4, [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(form.password)).length)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = "Tell us your name."
    if (!form.company.trim()) next.company = "Company is required."
    if (!emailOk(form.email)) next.email = "Enter a valid work email."
    if (form.password.length < 8) next.password = "Use at least 8 characters."
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    setTimeout(() => {
      toast.success("Workspace created", { description: "Let's run your first research." })
      router.push("/dashboard/research")
    }, 1000)
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <SocialButtons />
      <div className="grid grid-cols-2 gap-3">
        <Field id="name" label="Full name" error={errors.name}>
          <Input id="name" className="h-10" placeholder="Alex Morgan" value={form.name} onChange={set("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="company" label="Company" error={errors.company}>
          <Input id="company" className="h-10" placeholder="Acme Inc." value={form.company} onChange={set("company")} aria-invalid={!!errors.company} />
        </Field>
      </div>
      <Field id="email" label="Work email" error={errors.email}>
        <Input id="email" type="email" className="h-10" placeholder="alex@acme.com" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput id="password" placeholder="At least 8 characters" value={form.password} onChange={set("password")} aria-invalid={!!errors.password} />
        <div className="flex gap-1 pt-1">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full bg-muted transition-colors",
                i < strength && (strength < 2 ? "bg-red-500" : strength < 4 ? "bg-amber-500" : "bg-emerald-500")
              )}
            />
          ))}
        </div>
      </Field>
      <Button type="submit" className="h-10 w-full" disabled={loading}>
        {loading && <Loader2 className="animate-spin" />} Create account
      </Button>
    </form>
  )
}

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [state, setState] = React.useState<"idle" | "loading" | "sent">("idle")

  if (state === "sent") {
    return (
      <div className="animate-in fade-in zoom-in-95 rounded-xl border border-border/70 bg-muted/30 p-6 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand/10">
          <MailCheck className="size-5 text-brand" />
        </span>
        <h2 className="mt-4 font-semibold">Check your inbox</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          We sent a reset link to <span className="font-medium text-foreground">{email}</span>. It expires in 30 minutes.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button variant="outline" className="h-10" onClick={() => toast.success("Reset link re-sent")}>
            Resend email
          </Button>
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "h-10")}>
            <ArrowLeft className="size-4" /> Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!emailOk(email)) return setError("Enter the email you signed up with.")
        setError("")
        setState("loading")
        setTimeout(() => setState("sent"), 900)
      }}
    >
      <Field id="email" label="Work email" error={error}>
        <Input id="email" type="email" className="h-10" placeholder="alex@acme.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
      </Field>
      <Button type="submit" className="h-10 w-full" disabled={state === "loading"}>
        {state === "loading" && <Loader2 className="animate-spin" />} Send reset link
      </Button>
      <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "h-10 w-full")}>
        <ArrowLeft className="size-4" /> Back to sign in
      </Link>
    </form>
  )
}
