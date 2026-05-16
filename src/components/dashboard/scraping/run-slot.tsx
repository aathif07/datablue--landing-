"use client"

import * as React from "react"
import Link from "next/link"
import { useScrapingRun } from "@/lib/use-scraping-run"
import { Chip, Skeleton } from "@/components/dashboard/primitives"
import { JobResultCard } from "@/components/dashboard/jobs/job-result-card"
import { ScrapeLoader } from "./loaders/scrape-loader"
import { CrawlLoader } from "./loaders/crawl-loader"
import { SearchLoader } from "./loaders/search-loader"
import { MapLoader } from "./loaders/map-loader"

function fmtElapsed(ms: number) {
  const totalSec = ms / 1000
  const m = Math.floor(totalSec / 60)
  const s = totalSec - m * 60
  return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`
}

function LoaderFor({ endpoint }: { endpoint: "scrape" | "crawl" | "search" | "map" }) {
  if (endpoint === "scrape") return <ScrapeLoader />
  if (endpoint === "crawl") return <CrawlLoader />
  if (endpoint === "search") return <SearchLoader />
  return <MapLoader />
}

export function RunSlot() {
  const { run, retry, reset } = useScrapingRun()

  if (!run || run.state === "idle") return null

  if (run.state === "submitting") {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 motion-safe:animate-[fade-in_0.18s_ease-out]">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Chip tone="muted">Submitting…</Chip>
        </div>
      </div>
    )
  }

  const progressivePages = (run.endpoint === "crawl" || run.endpoint === "search") ? (run.pages ?? []) : []

  if (run.state === "running" && progressivePages.length > 0) {
    return (
      <div className="flex flex-col gap-3 motion-safe:animate-[fade-in_0.18s_ease-out]">
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs self-start">
          <span className="size-1.5 rounded-full bg-foreground gentle-pulse" />
          <span className="text-foreground">{run.statusMessage || "Working..."}</span>
          <span className="font-mono text-foreground/60 tabular-nums">· {fmtElapsed(run.elapsedMs)}</span>
        </div>
        {progressivePages.map((p) => (
          <JobResultCard key={p.id} job={p} size="mini" />
        ))}
      </div>
    )
  }

  if (run.state === "running") {
    const indeterminate = run.progress === null
    return (
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)] motion-safe:animate-[fade-in_0.18s_ease-out]">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <Chip tone="muted" className="capitalize">{run.endpoint}</Chip>
          <Chip tone="accent">Running</Chip>
          <p className="min-w-0 flex-1 truncate font-mono text-sm text-foreground" title={run.url}>
            {run.url}
          </p>
          <span className="font-mono text-xs text-foreground tabular-nums" aria-label="Elapsed">
            {fmtElapsed(run.elapsedMs)}
          </span>
        </div>
        <LoaderFor endpoint={run.endpoint} />
        <p
          aria-live="polite"
          className="px-5 pb-3 text-sm text-foreground"
        >
          {run.statusMessage}
        </p>
        {progressivePages.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border px-5 py-4">
            {progressivePages.map((p) => (
              <JobResultCard key={p.id} job={p} size="mini" />
            ))}
          </div>
        )}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={indeterminate ? undefined : Math.round((run.progress ?? 0) * 100)}
          className="h-1 overflow-hidden bg-muted"
        >
          {indeterminate ? (
            <div className="h-full w-1/3 motion-safe:animate-[indeterminate_1.4s_ease-in-out_infinite] bg-foreground" />
          ) : (
            <div
              className="h-full bg-foreground motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: `${(run.progress ?? 0) * 100}%` }}
            />
          )}
        </div>
        <style>{`
          @keyframes indeterminate {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(300%); }
          }
        `}</style>
      </div>
    )
  }

  if (run.state === "succeeded" && (run.endpoint === "crawl" || run.endpoint === "search") && progressivePages.length > 0) {
    return (
      <div className="flex flex-col gap-3 motion-safe:animate-[fade-in_0.22s_ease-out]">
        {progressivePages.map((p) => (
          <JobResultCard key={p.id} job={p} size="mini" />
        ))}
        <Link
          href={`/jobs/${run.id}`}
          className="inline-flex items-center gap-1 text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded self-start"
        >
          {run.endpoint === "search" ? "Open full search →" : "Open full crawl →"}
        </Link>
      </div>
    )
  }

  if (run.state === "succeeded" && run.result) {
    return (
      <div className="motion-safe:animate-[fade-in_0.22s_ease-out]">
        <JobResultCard
          job={run.result}
          size="mini"
          footer={
            <Link
              href={`/jobs/${run.id}`}
              className="inline-flex items-center gap-1 text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
            >
              Open full result →
            </Link>
          }
        />
      </div>
    )
  }

  if (run.state === "failed") {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="flex items-center justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive motion-safe:animate-[fade-in_0.18s_ease-out]"
      >
        <span>{run.error ?? "Run failed."}</span>
        <div className="flex items-center gap-2">
          <Link
            href={`/jobs/${run.id}`}
            className="text-xs underline underline-offset-4 hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150"
          >
            View details
          </Link>
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-8 items-center rounded-full border border-destructive/30 bg-card px-3 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (run.state === "cancelled") {
    return (
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-muted/30 px-5 py-4 text-sm text-foreground motion-safe:animate-[fade-in_0.18s_ease-out]">
        <span>Run cancelled.</span>
        <button
          type="button"
          onClick={retry}
          className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
        >
          Run again
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Dismiss"
          className="text-xs text-foreground/70 hover:text-foreground motion-safe:transition-colors motion-safe:duration-150"
        >
          Dismiss
        </button>
      </div>
    )
  }

  return null
}
