"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { invalidateApiKeys, useDashboardEvent, DASHBOARD_EVENT } from "@/lib/dashboard-events"
import { QuotaBanner } from "@/components/dashboard/quota-banner"
import { RetryBanner } from "@/components/dashboard/retry-banner"
import { ArrowRight, Plus, Copy } from "lucide-react"
import {
  DashCard,
  MetricTile,
  SectionHeader,
  EmptyState,
  InputField,
  Skeleton,
} from "@/components/dashboard/primitives"
import { JobRow } from "@/components/dashboard/jobs/job-row"
import { AllJobsCard } from "@/components/dashboard/jobs/all-jobs-card"
import { McpCard } from "@/components/dashboard/mcp-card"
import { useScrapingRun, runToJob } from "@/lib/use-scraping-run"
import {
  getStats,
  getHistory,
  getApiKeys,
  postJson,
  type Stats,
  type Job,
  type HistoryPoint,
  type ApiKey,
} from "@/lib/dashboard-api"
import {
  ApiError as DashApiError,
  HISTORY_INVALIDATED_EVENT,
  createApiKey,
  getQuota,
  type Quota,
} from "@/lib/dashboard-api"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

function padPointsLast30(stats: Stats | null): HistoryPoint[] {
  const days = 30
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const byDate: Record<string, number> = {}
  for (const d of stats?.jobsPerDay ?? []) {
    const k = String(d?.date ?? "").slice(0, 10)
    if (k) byDate[k] = (byDate[k] ?? 0) + Number(d?.count ?? 0)
  }
  const out: HistoryPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const k = dt.toISOString().slice(0, 10)
    out.push({ date: k.slice(5), pages: byDate[k] ?? 0 })
  }
  return out
}

function TrendChart({ points }: { points: HistoryPoint[] }) {
  const total = points.reduce((n, p) => n + p.pages, 0)
  const hasData = total > 0
  const max = hasData ? Math.max(...points.map((p) => p.pages)) : 1
  const cols = points
  return (
    <div className="mt-4">
      <div className="relative h-[140px]">
        {hasData ? (
          <div className="flex items-end gap-1 h-full">
            {cols.map((p, i) => {
              const h = p.pages === 0 ? 0 : (p.pages / max) * 100
              return (
                <div
                  key={`${p.date}-${i}`}
                  className={`flex-1 rounded-t-sm motion-safe:transition-all motion-safe:duration-200 ${p.pages === 0 ? "bg-border/60" : "bg-foreground/80"}`}
                  style={{ height: `${Math.max(2, h)}%` }}
                  title={`${p.date}: ${p.pages} job${p.pages === 1 ? "" : "s"}`}
                />
              )
            })}
          </div>
        ) : (
          <>
            <div className="absolute inset-x-0 top-1/2 -translate-y-px border-t border-dashed border-border" aria-hidden />
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-xs text-foreground">No scrapes in the last 30 days</p>
            </div>
          </>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-mono uppercase tracking-wider text-foreground">
        <span>30d ago</span>
        <span>Today</span>
      </div>
    </div>
  )
}

function KeysWidget({
  keys,
  loading,
  onGenerate,
}: {
  keys: ApiKey[]
  loading: boolean
  onGenerate: (name: string) => Promise<void>
}) {
  const [name, setName] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    await onGenerate(name.trim())
    setName("")
    setBusy(false)
  }

  return (
    <DashCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">API Keys</p>
          <p className="mt-1 font-[family-name:var(--font-dot)] text-xl text-foreground">
            {loading ? "…" : keys.length} <span className="text-sm text-foreground">active</span>
          </p>
        </div>
        <Link href="/keys" className="text-xs text-foreground flex items-center gap-1">
          Manage <ArrowRight className="size-3" />
        </Link>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <InputField
          aria-label="Key name"
          placeholder="Key name (e.g. Production)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1"
        />
        <button
          type="submit"
          disabled={!name.trim() || busy}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-foreground px-4 text-sm font-medium text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Plus className="size-4" />
          Generate
        </button>
      </form>
      {!loading && keys.length === 0 && (
        <p className="mt-4 text-center text-xs text-foreground">No API keys yet. Generate one above.</p>
      )}
      {!loading && keys.length > 0 && (
        <ul className="mt-4 space-y-2">
          {keys.slice(0, 3).map((k) => (
            <li key={k.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm">
              <span className="truncate text-foreground">{k.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs text-foreground">{k.prefix}…</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(k.prefix)
                    } catch {}
                  }}
                  aria-label={`Copy prefix for ${k.name}`}
                  className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <Copy className="size-3" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashCard>
  )
}

const FILTERS: Array<"all" | Job["endpoint"]> = ["all", "scrape", "crawl", "search", "map"]

function RecentJobs({ jobs, loading }: { jobs: Job[]; loading: boolean }) {
  const params = useSearchParams()
  const [filter, setFilter] = React.useState<"all" | Job["endpoint"]>("all")
  const [allOpen, setAllOpen] = React.useState(false)
  const allBtnRef = React.useRef<HTMLButtonElement>(null)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const { run: activeRun } = useScrapingRun()

  React.useEffect(() => {
    if (params.get("openAll") === "1") setAllOpen(true)
  }, [params])

  const merged = React.useMemo(() => {
    if (!activeRun) return jobs
    const liveJob = runToJob(activeRun)
    return [liveJob, ...jobs.filter((j) => j.id !== liveJob.id)]
  }, [activeRun, jobs])

  const filtered = filter === "all" ? merged : merged.filter((j) => j.endpoint === filter)

  function onFilterClick(f: "all" | Job["endpoint"]) {
    setFilter(f)
    if (f === "all") setAllOpen(true)
  }

  function onGroupKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    const buttons = Array.from(
      groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? []
    )
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (idx < 0) return
    const next = e.key === "ArrowRight" ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length
    buttons[next]?.focus()
    e.preventDefault()
  }

  function closeAll() {
    setAllOpen(false)
    allBtnRef.current?.focus()
  }

  return (
    <DashCard className="p-5">
      <div className="flex items-center justify-between mb-4 gap-3">
        <p className="font-[family-name:var(--font-dot)] text-xl text-foreground">Recent Jobs</p>
        <div
          ref={groupRef}
          role="radiogroup"
          aria-label="Endpoint filter"
          onKeyDown={onGroupKey}
          className="flex flex-wrap gap-1.5"
        >
          {FILTERS.map((f) => {
            const active = filter === f
            return (
              <button
                key={f}
                ref={f === "all" ? allBtnRef : undefined}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onFilterClick(f)}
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
      </div>
      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No jobs yet."
          action={
            <Link
              href="/scraping?endpoint=scrape"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.98]"
            >
              Start Scraping <ArrowRight className="size-3.5" />
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-border" aria-live="polite">
          {filtered.slice(0, 5).map((j) => (
            <li key={j.id}>
              <JobRow job={j} dense />
            </li>
          ))}
        </ul>
      )}
      {!loading && filtered.length > 0 && (
        <div className="mt-3 flex justify-end border-t border-border pt-3">
          <button
            type="button"
            onClick={() => setAllOpen(true)}
            className="inline-flex items-center gap-1 text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
          >
            View all jobs <ArrowRight className="size-3" />
          </button>
        </div>
      )}
      <AllJobsCard open={allOpen} onClose={closeAll} initialFilter={filter === "all" ? "all" : filter} />
    </DashCard>
  )
}

export default function OverviewPage() {
  const { push } = useToast()
  const [stats, setStats] = React.useState<Stats | null>(null)
  const [points, setPoints] = React.useState<HistoryPoint[]>([])
  const [jobs, setJobs] = React.useState<Job[]>([])
  const [keys, setKeys] = React.useState<ApiKey[]>([])
  const [loading, setLoading] = React.useState(true)
  const [quota, setQuota] = React.useState<Quota | null>(null)
  useDashboardEvent([DASHBOARD_EVENT.HISTORY], () => {
    import("@/lib/dashboard-api").then(({ getHistory: _h, getStats: _s, getQuota: _q }) => {
      _h().then((h) => setJobs(h.jobs))
      _s().then((s) => { setStats(s); setPoints(padPointsLast30(s)) })
      _q().then(setQuota)
    })
  }, { alsoOnFocus: false })
  useDashboardEvent([DASHBOARD_EVENT.API_KEYS], () => {
    import("@/lib/dashboard-api").then(({ getApiKeys: _k }) => {
      _k().then((r) => setKeys(r.keys))
    })
  }, { alsoOnFocus: false })
  useDashboardEvent([DASHBOARD_EVENT.PROFILE], () => {
    import("@/lib/dashboard-api").then(({ getQuota: _q }) => { _q().then(setQuota) })
  }, { alsoOnFocus: false })

  const [loadErrors, setLoadErrors] = React.useState<{stats?: string; history?: string; keys?: string; quota?: string}>({})

  const loadAll = React.useCallback(() => {
    setLoading(true)
    setLoadErrors({})
    getStats().then((s) => { setStats(s); setPoints(padPointsLast30(s)) }).catch((e: any) => setLoadErrors((p) => ({ ...p, stats: e?.message || "Couldn't load stats" })))
    getHistory().then((h) => setJobs(h.jobs)).catch((e: any) => setLoadErrors((p) => ({ ...p, history: e?.message || "Couldn't load history" })))
    getApiKeys().then((k) => setKeys(k.keys)).catch((e: any) => setLoadErrors((p) => ({ ...p, keys: e?.message || "Couldn't load API keys" })))
    getQuota().then(setQuota).catch((e: any) => setLoadErrors((p) => ({ ...p, quota: e?.message || "Couldn't load quota" })))
    setLoading(false)
  }, [])

  React.useEffect(() => { loadAll() }, [loadAll])

  React.useEffect(() => {
    const onInv = () => {
      import("@/lib/dashboard-api").then(({ getHistory, getStats, getQuota: _q }) => {
        getHistory().then((h) => setJobs(h.jobs))
        getStats().then((s) => { setStats(s); setPoints(padPointsLast30(s)) })
        _q().then(setQuota)
      })
    }
    window.addEventListener(HISTORY_INVALIDATED_EVENT, onInv)
    return () => window.removeEventListener(HISTORY_INVALIDATED_EVENT, onInv)
  }, [])

  React.useEffect(() => {
    const refreshAll = () => {
      import("@/lib/dashboard-api").then(({ getStats: _s, getHistory: _h, getApiKeys: _k, getQuota: _q }) => {
        _s().then((s) => { setStats(s); setPoints(padPointsLast30(s)) })
        _h().then((h) => setJobs(h.jobs))
        _k().then((k) => setKeys(k.keys))
        _q().then(setQuota)
      })
    }
    const onFocus = () => refreshAll()
    const onVisible = () => { if (document.visibilityState === "visible") refreshAll() }
    window.addEventListener("focus", onFocus)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.removeEventListener("focus", onFocus)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  async function generateKey(name: string) {
    try {
      const newKey = await createApiKey(name)
      setKeys((k) => [newKey, ...k])
      invalidateApiKeys()
      push({
        title: `Key "${name}" generated`,
        description: newKey.fullKey ? "Copy the key now — it won't be shown again." : undefined,
        tone: "success",
      })
    } catch (err) {
      const msg = err instanceof DashApiError ? err.message : err instanceof Error ? err.message : "Failed to generate key"
      push({ title: "Could not generate API key", description: msg, tone: "error" })
    }
  }

  return (
    <>
      <SectionHeader
        eyebrow="Dashboard"
        title="Overview"
        subtitle="Your scraping activity, credits, and quick launches."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <MetricTile label="Pages" value={stats?.pages ?? 0} loading={loading} />
        <MetricTile label="Success" value={`${stats?.successRate ?? 0}%`} loading={loading} />
        <MetricTile label="Avg Speed" value={stats?.avgResponseSec ?? 0} suffix="s" loading={loading} />
        <MetricTile label="Credits" value={quota?.used ?? 0} loading={loading} />
        
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <DashCard className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-[family-name:var(--font-dot)] text-xl text-foreground">
              Scraped pages
            </p>
            <span className="text-xs text-foreground">Last 30 days</span>
          </div>
          <TrendChart points={points} />
        </DashCard>
        <KeysWidget keys={keys} loading={loading} onGenerate={generateKey} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <McpCard />
        <div className="lg:col-span-2">
          <RecentJobs jobs={jobs} loading={loading} />
        </div>
      </div>
    </>
  )
}
