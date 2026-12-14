import type { Metadata } from "next"
import { Suspense } from "react"
import { LeadDetail } from "@/components/dashboard/lead-detail"
import { PageSkeleton } from "@/components/dashboard/page-skeleton"
import { initialLeads } from "@/lib/data"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export function generateStaticParams() {
  return initialLeads.map((l) => ({ id: l.id }))
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { id } = await params
  const lead = initialLeads.find((l) => l.id === id)
  return { title: lead ? lead.company : "Lead" }
}

async function LeadDetailLoader({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const tab = typeof sp.tab === "string" ? sp.tab : "overview"
  return <LeadDetail key={`${id}-${tab}`} id={id} initialTab={tab} />
}

export default function LeadPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LeadDetailLoader {...props} />
    </Suspense>
  )
}
