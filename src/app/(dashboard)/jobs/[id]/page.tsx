"use client"

import * as React from "react"
import { use } from "react"
import { JobResultCard } from "@/components/dashboard/jobs/job-result-card"
import { Skeleton } from "@/components/dashboard/primitives"
import { getJob, getFullJobResults, type JobDetail } from "@/lib/dashboard-api"

export default function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [primary, setPrimary] = React.useState<JobDetail | null>(null)
  const [pages, setPages] = React.useState<JobDetail[] | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    ;(async () => {
      const first = await getJob(id)
      if (cancelled) return
      setPrimary(first)
      if (first && (first.endpoint === "crawl" || first.endpoint === "search")) {
        const list = await getFullJobResults(id, first.endpoint, first)
        if (!cancelled) setPages(list)
      }
      if (!cancelled) setLoading(false)
    })()
    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-[calc(100dvh-7rem)] flex-col rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-5 flex-1" />
        </div>
        <div className="flex-1 px-5 py-4 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    )
  }

  if (primary && pages && pages.length > 0) {
    return (
      <div className="flex flex-col gap-4">
        {pages.map((p) => <JobResultCard key={p.id} job={p} />)}
      </div>
    )
  }
  return <JobResultCard job={primary} />
}
