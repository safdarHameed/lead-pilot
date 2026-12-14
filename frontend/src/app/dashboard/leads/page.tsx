import type { Metadata } from "next"
import { LeadsTable } from "@/components/dashboard/leads-table"

export const metadata: Metadata = { title: "Leads" }

export default function LeadsPage() {
  return <LeadsTable />
}
