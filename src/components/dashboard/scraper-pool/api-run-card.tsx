"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ArrowRight, ExternalLink } from "lucide-react"
import type { ApiSpec } from "@/lib/scraper-pool-apis"
import { Chip } from "@/components/dashboard/primitives"
import { ApiForm, useApiForm, buildPayload } from "./api-form"
import { ScrapeLoader } from "@/components/dashboard/scraping/loaders/scrape-loader"
import { JobResultCard } from "@/components/dashboard/jobs/job-result-card"
import { ApiError, invalidateHistory, runDataApi, type Job, type JobDetail } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

type RunState = "idle" | "submitting" | "running" | "succeeded" | "failed" | "cancelled"

function fmtElapsed(ms: number) {
  const totalSec = ms / 1000
  const m = Math.floor(totalSec / 60)
  const s = totalSec - m * 60
  return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`
}

function newId() {
  return `api-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function responseDurationMs(resp: any, fallbackMs: number) {
  const seconds =
    typeof resp?.time_taken === "number"
      ? resp.time_taken
      : typeof resp?.search_information?.wall_time_taken === "number"
        ? resp.search_information.wall_time_taken
        : null

  return seconds && seconds > 0 ? Math.round(seconds * 1000) : fallbackMs
}

function isGoogleSearchV2(spec: ApiSpec) {
  return spec.provider === "google" && spec.slug === "google-search-v2"
}

async function warmGoogleSearchV2(spec: ApiSpec, payload: Record<string, any>, signal: AbortSignal) {
  const warmupPayload = {
    country: payload.country || null,
    domain: payload.domain || null,
    language: payload.language || "en",
    platform: payload.platform || "desktop",
    browsers_per_worker: 8,
    tabs_per_browser: 1,
    timeout: 120,
    prove: false,
    probe_query: payload.query || "coffee",
    min_proven_per_worker: 0,
  }

  const res = await fetch(`${spec.endpointPath}/warmup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(warmupPayload),
    signal,
  })
  if (!res.ok) {
    throw new Error(`Warmup failed with HTTP ${res.status}`)
  }
  const data = await res.json()
  const hasWarmWorker = Object.values(data?.workers ?? {}).some((worker: any) => Boolean(worker?.success))
  if (!data?.success && !hasWarmWorker) {
    throw new Error("Warmup could not prove a clean browser slot for this targeting.")
  }
  return data
}

const STATUS_LINES = ["Fetching…", "Parsing…", "Rendering…"]

export function ApiRunCard({ spec }: { spec: ApiSpec }) {
  const router = useRouter()
  const { values, errors, touched, isValid, setValue, reset } = useApiForm(spec)
  const [confirmReset, setConfirmReset] = React.useState(false)
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const [state, setState] = React.useState<RunState>("idle")
  const [statusMessage, setStatusMessage] = React.useState<string>("")
  const [elapsedMs, setElapsedMs] = React.useState(0)
  const [result, setResult] = React.useState<JobDetail | null>(null)
  const [runId, setRunId] = React.useState<string | null>(null)

  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const statusIdxRef = React.useRef(0)
  const statusTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const settleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = React.useRef<AbortController | null>(null)

  const stopTimers = React.useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current)
    if (statusTimerRef.current) clearInterval(statusTimerRef.current)
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    tickRef.current = null
    statusTimerRef.current = null
    settleTimerRef.current = null
  }, [])

  React.useEffect(() => () => stopTimers(), [stopTimers])

  function back() {
    if (window.history.length > 1) router.back()
    else router.push("/scraper-pool")
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true)
      resetTimer.current = setTimeout(() => setConfirmReset(false), 2200)
      return
    }
    if (resetTimer.current) clearTimeout(resetTimer.current)
    setConfirmReset(false)
    reset()
  }

  function buildIdentityUrl(): string {
    const payload = buildPayload(spec, values)
    if (isGoogleSearchV2(spec)) {
      ;(payload as Record<string, any>).auto_warmup = true
    }
    const primary = (Object.values(payload).find((v) => typeof v === "string" && v.length > 0) ?? "").toString()
    return primary || `${spec.provider}/${spec.slug}`
  }

  function startRun() {
    stopTimers()
    const id = newId()
    setRunId(id)
    setState("running")
    setStatusMessage("Calling " + spec.name + "...")
    setElapsedMs(0)
    setResult(null)

    const startedAt = Date.now()
    const ctrl = new AbortController()
    abortRef.current = ctrl

    tickRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startedAt)
    }, 150)

    statusIdxRef.current = 0
    statusTimerRef.current = setInterval(() => {
      const msgs = ["Contacting " + spec.name + "...", "Parsing response...", "Almost there..."]
      statusIdxRef.current = (statusIdxRef.current + 1) % msgs.length
      setStatusMessage(msgs[statusIdxRef.current])
    }, 1200)

    // Rendered Google can intentionally run longer when multiple pages are requested.
    const safetyTimer = setTimeout(() => {
      if (abortRef.current) {
        try { abortRef.current.abort() } catch {}
      }
    }, spec.timeoutMs ?? 60000)

    const payload = buildPayload(spec, values)
    try { console.log("[scraper-pool] POST", spec.endpointPath, payload) } catch {}

    // Mirror the OLD dashboard runApi exactly: plain fetch to the absolute endpointPath with cookie auth.
    const runPromise = (async () => {
      if (isGoogleSearchV2(spec)) {
        setStatusMessage("Warming " + (payload.country || "selected country") + " browser slots...")
        await warmGoogleSearchV2(spec, payload, ctrl.signal)
        setStatusMessage("Searching real Google...")
      }

      const res = await fetch(spec.endpointPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      })
      try { console.log("[scraper-pool] response", res.status, spec.endpointPath) } catch {}
      if (!res.ok) {
        let msg = `Error ${res.status}`
        try {
          const d = await res.json()
          if (typeof d?.detail === "string") msg = d.detail
          else if (Array.isArray(d?.detail) && d.detail[0]?.msg) msg = d.detail[0].msg
          else if (typeof d?.message === "string") msg = d.message
        } catch {}
        const err: any = new Error(msg)
        err.status = res.status
        throw err
      }
      return res.json()
    })()

    runPromise
      .then((resp) => {
        clearTimeout(safetyTimer)
        stopTimers()
        abortRef.current = null
        const url = buildIdentityUrl()
        const durationMs = responseDurationMs(resp, Date.now() - startedAt)
        const job: Job = {
          id,
          endpoint: "search",
          url,
          status: "success",
          createdAt: new Date(startedAt).toISOString(),
          durationMs,
          credits: spec.creditCost,
        }
        const detail: JobDetail = {
          ...job,
          json: resp,
          metadata: {},
        }
        setState("succeeded")
        setStatusMessage("Done")
        setElapsedMs(durationMs)
        setResult(detail)
        invalidateHistory()
      })
      .catch((err: any) => {
        clearTimeout(safetyTimer)
        try { console.error("[scraper-pool] error", err) } catch {}
        stopTimers()
        abortRef.current = null
        const status: number | undefined = err?.status
        let msg = err instanceof Error ? err.message : "Request failed"
        if (status === 403) msg = `${msg} — upgrade your plan to use Data APIs.`
        else if (status === 401) msg = "Your session has expired. Please sign in again."
        else if (status === 429) msg = "Rate limit reached. Try again in a moment."
        if (err?.name === "AbortError") msg = "Request cancelled."
        setState("failed")
        setStatusMessage(msg)
      })
  }

  function cancelRun() {
    stopTimers()
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
    setState("cancelled")
    setStatusMessage("Cancelled")
  }

  function onPrimary() {
    if (state === "running" || state === "submitting") {
      cancelRun()
      return
    }
    if (!isValid) return
    startRun()
  }

  const isLive = state === "running" || state === "submitting"

  return (
          <div className="flex min-h-[calc(100dvh-7rem)] flex-col rounded-2xl border border-border bg-card shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
      <header className="flex flex-wrap items-start gap-3 border-b border-border px-5 py-4">
        <button
          type="button"
          onClick={back}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft className="size-4" />
          Back
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="muted" className="capitalize">{spec.provider}</Chip>
            <h1
              id="api-card-heading"
              className="font-[family-name:var(--font-dot)] text-2xl text-foreground leading-tight"
            >
              {spec.name}
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{spec.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Chip tone="accent">{spec.creditCost} cr</Chip>
          <a
            href={spec.docsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 h-9 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            docs <ExternalLink className="size-3" />
          </a>
        </div>
      </header>

      <div className="flex-1 px-5 py-5">
        <ApiForm
          spec={spec}
          values={values}
          errors={errors}
          touched={touched}
          onChange={setValue}
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground font-mono">
            {spec.creditCost} credits · endpoint <span className="text-foreground">{spec.endpointPath}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={isLive}
              className="inline-flex h-9 items-center rounded-full px-3 text-sm text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              {confirmReset ? "Confirm reset" : "Reset"}
            </button>
            <button
              type="button"
              onClick={onPrimary}
              disabled={!isLive && !isValid}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                isLive
                  ? "border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
                  : "bg-foreground text-background hover:opacity-85 disabled:pointer-events-none"
              )}
            >
              {isLive ? (
                <>
                  <span aria-hidden className="size-2.5 rounded-sm bg-destructive" />
                  Cancel
                </>
              ) : (
                <>
                  Run <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5">
          <RunRegion
            state={state}
            statusMessage={statusMessage}
            elapsedMs={elapsedMs}
            result={result}
            runId={runId}
            onRetry={startRun}
            onClear={() => setState("idle")}
          />
        </div>
      </div>
    </div>
  )
}

function RunRegion({
  state,
  statusMessage,
  elapsedMs,
  result,
  runId,
  onRetry,
  onClear,
}: {
  state: RunState
  statusMessage: string
  elapsedMs: number
  result: JobDetail | null
  runId: string | null
  onRetry: () => void
  onClear: () => void
}) {
  if (state === "idle") return null

  if (state === "submitting") {
    return (
      <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground">
        Submitting…
      </div>
    )
  }

  if (state === "running") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card motion-safe:animate-[fade-in_0.18s_ease-out]" aria-live="polite">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2.5">
          <Chip tone="accent">Running</Chip>
          <span className="font-mono text-xs text-foreground tabular-nums">{fmtElapsed(elapsedMs)}</span>
        </div>
        <ScrapeLoader />
        <p className="px-5 pb-3 text-sm text-foreground">{statusMessage}</p>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} className="h-1 overflow-hidden bg-muted">
          <div className="h-full w-1/3 motion-safe:animate-[indeterminate_1.4s_ease-in-out_infinite] bg-foreground" />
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

  if (state === "succeeded" && result) {
    return (
      <div className="motion-safe:animate-[fade-in_0.22s_ease-out]" aria-live="polite">
        <JobResultCard
          job={result}
          size="mini"
          footer={
            <Link
              href={`/jobs/${runId}`}
              className="inline-flex items-center gap-1 text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
            >
              Open full result →
            </Link>
          }
        />
      </div>
    )
  }

  if (state === "failed") {
    return (
      <div role="alert" className="flex items-start justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
        <span className="flex-1 whitespace-pre-wrap">{statusMessage || "Run failed."}</span>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-8 items-center rounded-full border border-destructive/30 bg-card px-3 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
        >
          Retry
        </button>
      </div>
    )
  }

  if (state === "cancelled") {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 px-5 py-4 text-sm text-foreground">
        <span>Run cancelled.</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
          >
            Run again
          </button>
          <button
            type="button"
            onClick={onClear}
            aria-label="Dismiss"
            className="text-xs text-foreground/70 hover:text-foreground motion-safe:transition-colors motion-safe:duration-150"
          >
            Dismiss
          </button>
        </div>
      </div>
    )
  }

  return null
}
