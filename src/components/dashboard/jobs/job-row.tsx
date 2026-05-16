"use client"

import * as React from "react"
import Link from "next/link"
import { Chip } from "@/components/dashboard/primitives"
import type { Job } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.round(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.round(h / 24)
  return `${d}d ago`
}

function fmtDuration(ms?: number) {
  if (!ms) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function statusTone(s: Job["status"]): React.ComponentProps<typeof Chip>["tone"] {
  if (s === "success") return "success"
  if (s === "running") return "accent"
  if (s === "failed") return "muted"
  return "muted"
}

function endpointTone(e: Job["endpoint"]): React.ComponentProps<typeof Chip>["tone"] {
  if (e === "scrape") return "muted"
  if (e === "crawl") return "accent"
  if (e === "search") return "muted"
  return "muted"
}

export function JobRow({ job, dense = false, onClick }: { job: Job; dense?: boolean; onClick?: () => void }) {
  const absolute = new Date(job.createdAt).toLocaleString()
  return (
    <Link
      href={`/jobs/${job.id}`}
      onClick={onClick}
      className={cn(
        "group/jobrow flex w-full items-center gap-3 text-left motion-safe:transition-colors motion-safe:duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded-lg",
        dense ? "px-2 py-2.5" : "px-3 py-3"
      )}
    >
      <div className="w-20 shrink-0">
        <Chip tone={endpointTone(job.endpoint)} className="capitalize">{job.endpoint}</Chip>
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="truncate font-mono text-sm text-foreground"
          title={job.url}
        >
          {job.url}
        </p>
      </div>
      <div className="hidden sm:block w-20 shrink-0">
        <Chip tone={statusTone(job.status)} className="capitalize">{job.status}</Chip>
      </div>
      <div className="hidden md:block w-20 shrink-0 text-right">
        <span title={absolute} className="text-xs text-foreground">{relTime(job.createdAt)}</span>
      </div>
      <div className="hidden md:block w-16 shrink-0 text-right font-mono text-xs text-foreground">
        {fmtDuration(job.durationMs)}
      </div>
      <div className="hidden md:block w-24 shrink-0 text-right font-mono text-xs text-foreground">
        {(() => {
          const cp = job.completedPages
          const tp = job.totalPages
          if (job.endpoint === "crawl" && typeof cp === "number") {
            return typeof tp === "number" && tp > 0 ? `${cp}/${tp} pages` : `${cp} page${cp === 1 ? "" : "s"}`
          }
          if (job.endpoint === "search" && typeof cp === "number") {
            return `${cp} result${cp === 1 ? "" : "s"}`
          }
          if (job.endpoint === "map" && typeof cp === "number") {
            return `${cp} link${cp === 1 ? "" : "s"}`
          }
          if (job.endpoint === "scrape") {
            return "1 page"
          }
          return typeof job.credits === 'number' ? `${job.credits} cr` : '—'
        })()}
      </div>
    </Link>
  )
}
