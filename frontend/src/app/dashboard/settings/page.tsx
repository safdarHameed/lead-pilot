import type { Metadata } from "next"
import { Suspense } from "react"
import { Settings } from "@/components/dashboard/settings"
import { PageSkeleton } from "@/components/dashboard/page-skeleton"

export const metadata: Metadata = { title: "Settings" }

async function SettingsWithTab({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tab } = await searchParams
  const t = typeof tab === "string" ? tab : undefined
  return <Settings key={t ?? "default"} initialTab={t} />
}

export default function SettingsPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsWithTab searchParams={props.searchParams} />
    </Suspense>
  )
}
