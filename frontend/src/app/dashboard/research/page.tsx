import type { Metadata } from "next"
import { Research } from "@/components/dashboard/research"

export const metadata: Metadata = { title: "New research" }

export default function ResearchPage() {
  return <Research />
}
