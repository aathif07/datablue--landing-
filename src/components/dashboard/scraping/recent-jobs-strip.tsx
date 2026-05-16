"use client"

import * as React from "react"
import { useDashboardEvent, DASHBOARD_EVENT } from "@/lib/dashboard-events"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { getHistory, type Job } from "@/lib/dashboard-api"
import { useScrapingRun, runToJob } from "@/lib/use-scraping-run"
import { Segmented } from "@/components/dashboard/primitives"
import { RecentJobCard, RecentJobCardSkeleton } from "./recent-job-card"
import type { Endpoint } from "@/lib/use-scraping-config"

const ENDPOINTS: Endpoint[] = ["scrape", "crawl", "search", "map"]
const MAX = 8

export function RecentJobsStrip() {
  const params = useSearchParams()
  const raw = (params.get("endpoint") as Endpoint) || "scrape"
  const currentEndpoint: Endpoint = ENDPOINTS.includes(raw) ? raw : "scrape"

  const [filter, setFilter] = React.useState<"current" | "all">("current")
  const [jobs, setJobs] = React.useState<Job[] | null>(null)
  const { run: activeRun } = useScrapingRun()

  const refetch = React.useCallback(() => {
    let cancelled = false
    getHistory().then((r) => {
      if (!cancelled) setJobs(r.jobs)
    })
    return () => { cancelled = true }
  }, [])

  React.useEffect(() => {
    const cleanup = refetch()
    return cleanup
  }, [refetch])

  useDashboardEvent([DASHBOARD_EVENT.HISTORY], () => { refetch() })

  const merged = React.useMemo(() => {
    if (jobs === null) return null
    if (!activeRun) return jobs
    const live = runToJob(activeRun)
    return [live, ...jobs.filter((j) => j.id !== live.id)]
  }, [jobs, activeRun])

  const visible = React.useMemo(() => {
    if (merged === null) return null
    const filtered = filter === "all" ? merged : merged.filter((j) => j.endpoint === currentEndpoint)
    return filtered.slice(0, MAX)
  }, [merged, filter, currentEndpoint])

  return (
    <section aria-labelledby="recent-jobs-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="recent-jobs-heading"
          className="text-[11px] font-mono uppercase tracking-wider text-foreground"
        >
          Recent jobs
        </h2>
        <div className="flex items-center gap-3">
          <Segmented<"current" | "all">
            value={filter}
            onChange={setFilter}
            options={[
              { value: "current", label: "Current endpoint" },
              { value: "all", label: "All endpoints" },
            ]}
          />
          <Link
            href="/overview?openAll=1"
            className="text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
          >
            View all →
          </Link>
        </div>
      </div>

      <div
        role="list"
        aria-live="polite"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
      >
        {visible === null
          ? Array.from({ length: MAX }).map((_, i) => <RecentJobCardSkeleton key={i} />)
          : visible.length === 0
          ? (
            <p className="col-span-full text-sm text-muted-foreground">
              No recent {filter === "current" ? currentEndpoint : ""} jobs yet.
            </p>
          )
          : visible.map((j) => <RecentJobCard key={j.id} job={j} />)}
      </div>
    </section>
  )
}
