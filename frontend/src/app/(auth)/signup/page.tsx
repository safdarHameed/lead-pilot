import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignupForm } from "@/components/auth/auth-forms"

export const metadata: Metadata = { title: "Sign up" }

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Start with 100 free researched leads. No credit card required."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  )
}
