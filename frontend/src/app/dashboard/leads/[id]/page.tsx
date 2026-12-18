import type { Metadata } from "next"
import { Suspense } from "react"
import { LeadDetail } from "@/components/dashboard/lead-detail"
import { PageSkeleton } from "@/components/dashboard/page-skeleton"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

// Leads live in the browser (the API is stateless), so the page cannot know them at build time.
export const metadata: Metadata = { title: "Lead" }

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
