"use client"

import * as React from "react"
import Link from "next/link"
import { X, Search as SearchIcon, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { JobRow } from "./job-row"
import { Skeleton } from "@/components/dashboard/primitives"
import { getJobsPage, type JobsPage, type Job } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

const PER_PAGE = 30
const ALL_FILTERS: Array<"all" | Job["endpoint"]> = ["all", "scrape", "crawl", "search", "map"]

function paginationItems(current: number, total: number): Array<number | "…"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const items: Array<number | "…"> = [1]
  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)
  if (left > 2) items.push("…")
  for (let i = left; i <= right; i++) items.push(i)
  if (right < total - 1) items.push("…")
  items.push(total)
  return items
}

export function AllJobsCard({
  open,
  onClose,
  initialFilter = "all",
}: {
  open: boolean
  onClose: () => void
  initialFilter?: "all" | Job["endpoint"]
}) {
  const drawerRef = React.useRef<HTMLDivElement>(null)
  const lastFocusRef = React.useRef<HTMLElement | null>(null)

  const [filter, setFilter] = React.useState<"all" | Job["endpoint"]>(initialFilter)
  const [query, setQuery] = React.useState("")
  const [debounced, setDebounced] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [data, setData] = React.useState<JobsPage | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) {
      setFilter(initialFilter)
      setQuery("")
      setDebounced("")
      setPage(1)
    }
  }, [open, initialFilter])

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200)
    return () => clearTimeout(t)
  }, [query])

  const reload = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getJobsPage({ page, perPage: PER_PAGE, endpoint: filter, query: debounced })
      setData(res)
    } catch {
      setError("Couldn't load jobs.")
    } finally {
      setLoading(false)
    }
  }, [page, filter, debounced])

  React.useEffect(() => {
    if (!open) return
    let cancelled = false
    setLoading(true)
    setError(null)
    getJobsPage({ page, perPage: PER_PAGE, endpoint: filter, query: debounced })
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load jobs.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, page, filter, debounced])

  React.useEffect(() => {
    setPage(1)
  }, [filter, debounced])

  React.useEffect(() => {
    if (!open) return
    lastFocusRef.current = document.activeElement as HTMLElement | null
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const focusables = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a, button, [tabindex]:not([tabindex="-1"]), input, select, textarea'
        ) ?? []
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null)

    const initial = focusables()[0]
    initial?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== "Tab") return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = originalOverflow
      lastFocusRef.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE))
  const items = paginationItems(page, totalPages)

  function onPagerKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" && page < totalPages) {
      setPage((p) => p + 1)
      e.preventDefault()
    }
    if (e.key === "ArrowLeft" && page > 1) {
      setPage((p) => p - 1)
      e.preventDefault()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="All jobs"
      className="fixed inset-0 z-50"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm motion-safe:animate-[fade-in_0.18s_ease-out]" />
      <div
        ref={drawerRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-0 h-full w-full max-w-[860px] flex flex-col border-l border-border bg-background shadow-2xl outline-none motion-safe:animate-[fade-in_0.22s_ease-out]"
      >
        <header className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-border">
          <div>
            <h2 id="all-jobs-heading" className="font-[family-name:var(--font-dot)] text-2xl text-foreground">
              All Jobs
            </h2>
            <p className="mt-1 text-sm text-foreground">{total} jobs</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="px-6 pt-4 pb-3 border-b border-border space-y-3">
          <div role="radiogroup" aria-label="Endpoint filter" className="flex flex-wrap gap-1.5">
            {ALL_FILTERS.map((f) => {
              const active = filter === f
              return (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium capitalize motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  {f}
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 motion-safe:transition-all motion-safe:duration-200 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
            <SearchIcon className="size-4 text-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by URL or status…"
              aria-label="Filter jobs"
              className="flex-1 h-10 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2" aria-live="polite">
          {error && (
            <div className="mx-3 my-3 flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <span>{error}</span>
              <button
                type="button"
                onClick={reload}
                className="rounded-md px-2 py-1 text-xs font-medium hover:bg-destructive/10 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                Retry
              </button>
            </div>
          )}
          {loading && (
            <ul className="space-y-1 px-3 py-2">
              {Array.from({ length: PER_PAGE }).map((_, i) => (
                <li key={i}>
                  <Skeleton className="h-12 w-full" />
                </li>
              ))}
            </ul>
          )}
          {!loading && !error && data && data.jobs.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <p className="font-[family-name:var(--font-dot)] text-lg text-foreground">
                {filter === "all" && !debounced
                  ? "No jobs yet."
                  : filter !== "all"
                  ? `No ${filter} jobs yet.`
                  : "No jobs match your filter."}
              </p>
              {filter === "all" && !debounced ? (
                <Link
                  href="/scraping?endpoint=scrape"
                  onClick={onClose}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-85 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-200"
                >
                  Start Scraping <ArrowRight className="size-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all")
                    setQuery("")
                  }}
                  className="mt-5 inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}
          {!loading && !error && data && data.jobs.length > 0 && (
            <ul className="space-y-0.5 px-3 py-2">
              {data.jobs.map((j) => (
                <li key={j.id}>
                  <JobRow job={j} dense />
                </li>
              ))}
            </ul>
          )}
        </div>

        {!loading && data && total > 0 && totalPages > 1 && (
          <nav
            aria-label="Pagination"
            onKeyDown={onPagerKey}
            className="flex items-center justify-between gap-2 border-t border-border px-6 py-3"
          >
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex items-center gap-1">
              {items.map((it, i) =>
                it === "…" ? (
                  <span key={`e${i}`} className="px-2 text-sm text-foreground">…</span>
                ) : (
                  <button
                    key={it}
                    type="button"
                    onClick={() => setPage(it)}
                    aria-current={page === it ? "page" : undefined}
                    className={cn(
                      "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      page === it
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    {it}
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <ChevronRight className="size-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  )
}
