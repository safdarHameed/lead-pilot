import type { Metadata } from "next"
import { Outreach } from "@/components/dashboard/outreach"

export const metadata: Metadata = { title: "Outreach" }

export default function OutreachPage() {
  return <Outreach />
}
