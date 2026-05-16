"use client"

import * as React from "react"
import Link from "next/link"
import { Chip } from "@/components/dashboard/primitives"
import type { Job } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

function hostnameOf(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "")
  } catch {
    return u
  }
}

function Favicon({ url }: { url: string }) {
  const host = hostnameOf(url)
  const initial = host.charAt(0).toUpperCase() || "?"
  const [imgOk, setImgOk] = React.useState(true)
  const isUrl = url.startsWith("http")
  if (!isUrl) {
    return (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-lg font-semibold text-foreground" aria-hidden>
        {initial}
      </div>
    )
  }
  const src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`
  return (
    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
      {imgOk ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          aria-hidden
          width={28}
          height={28}
          className="size-7"
          onError={() => setImgOk(false)}
        />
      ) : (
        <span aria-hidden className="text-lg font-semibold text-foreground">{initial}</span>
      )}
    </div>
  )
}

function relTime(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

function fmtDuration(ms?: number) {
  if (!ms) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function statusTone(s: Job["status"]): React.ComponentProps<typeof Chip>["tone"] {
  if (s === "success") return "success"
  if (s === "running") return "accent"
  return "muted"
}

function statusLabel(s: Job["status"]): string {
  return s === "cancelled" ? "Cancelled" : s
}

export function RecentJobCard({ job }: { job: Job }) {
  const isRunning = job.status === "running"
  const absolute = new Date(job.createdAt).toLocaleString()
  const ariaLabel = `${job.endpoint} job to ${job.url}, status ${job.status}, ${relTime(job.createdAt)}`
  return (
    <Link
      href={`/jobs/${job.id}`}
      role="listitem"
      aria-label={ariaLabel}
      className={cn(
        "group flex min-h-[260px] flex-col gap-5 rounded-2xl border border-border bg-card p-7 motion-safe:transition-all motion-safe:duration-150",
        "shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.25)]",
        "hover:-translate-y-0.5 hover:bg-muted/60 hover:border-foreground/20 hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_28px_rgba(0,0,0,0.35)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        "motion-safe:animate-[fade-in_0.22s_ease-out]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Favicon url={job.url} />
          <Chip tone="muted" className="capitalize">{job.endpoint}</Chip>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {isRunning && (
            <span
              aria-hidden
              className="size-3 rounded-full border-2 border-accent/30 border-t-accent motion-safe:animate-spin"
            />
          )}
          <Chip tone={statusTone(job.status)} className="capitalize">{statusLabel(job.status)}</Chip>
        </div>
      </div>
      <p
        className="truncate font-mono text-base text-foreground"
        title={job.url}
      >
        {job.url}
      </p>
      {/* Type-specific metric row */}
      {(() => {
        const tp = job.totalPages
        const cp = job.completedPages
        let label = ""
        if (job.endpoint === "crawl" && typeof cp === "number") {
          label = typeof tp === "number" && tp > 0 ? `${cp} / ${tp} pages` : `${cp} page${cp === 1 ? "" : "s"}`
        } else if (job.endpoint === "search" && typeof cp === "number") {
          label = `${cp} result${cp === 1 ? "" : "s"}`
        } else if (job.endpoint === "map" && typeof cp === "number") {
          label = `${cp} link${cp === 1 ? "" : "s"}`
        } else if (job.endpoint === "scrape") {
          label = "1 page"
        }
        if (!label) return null
        return (
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-foreground/90">
            <span className="inline-block rounded-md border border-border bg-muted/50 px-2 py-0.5">{label}</span>
          </div>
        )
      })()}
      <div className="mt-auto flex items-center gap-2 font-mono text-[13px] text-muted-foreground">
        <span title={absolute}>{relTime(job.createdAt)}</span>
        <span aria-hidden>·</span>
        <span>{isRunning ? "Running…" : fmtDuration(job.durationMs)}</span>
        <span aria-hidden>·</span>
        <span>{typeof job.credits === 'number' ? `${job.credits} cr` : '—'}</span>
      </div>
    </Link>
  )
}

export function RecentJobCardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="h-5 w-16 rounded-full bg-muted animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-muted animate-pulse" />
      </div>
      <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
      <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
    </div>
  )
}
