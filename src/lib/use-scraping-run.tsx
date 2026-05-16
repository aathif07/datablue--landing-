"use client"

import * as React from "react"
import {
  ApiError,
  getJob,
  invalidateHistory,
  runCrawl,
  runMap,
  runScrape,
  runSearch,
  type Job,
  type JobDetail,
} from "@/lib/dashboard-api"
import type {
  CrawlConfig,
  Endpoint,
  ScrapeConfig,
  ScrapingConfig,
} from "@/lib/use-scraping-config"

export type RunState = "idle" | "submitting" | "running" | "succeeded" | "failed" | "cancelled"

type Run = {
  id: string
  endpoint: Endpoint
  url: string
  startedAt: number
  state: RunState
  statusMessage: string
  progress: number | null
  elapsedMs: number
  result: JobDetail | null
  pages: JobDetail[]
  error: string | null
}

type SubmitArgs = {
  endpoint: Endpoint
  url: string
  config?: ScrapingConfig
}

type Ctx = {
  run: Run | null
  submit: (args: SubmitArgs) => string
  cancel: () => void
  reset: () => void
  retry: () => void
}

const ScrapingRunCtx = React.createContext<Ctx | null>(null)

function clientId() {
  return `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function scrapeBody(url: string, c: ScrapeConfig | undefined) {
  const formats: string[] = []
  if (c?.markdown !== false) formats.push("markdown")
  if (c?.html) formats.push("html")
  if (c?.links) formats.push("links")
  if (c?.screenshot) formats.push("screenshot")
  const body: Record<string, unknown> = { url, formats: formats.length ? formats : ["markdown"] }
  if (c?.mainContentOnly) body.only_main_content = true
  if (c?.mobile) body.mobile = true
  if (c?.selector) body.css_selector = c.selector
  if (c?.wait) body.wait_for = c.wait
  if (c?.timeout && c.timeout !== 30000) body.timeout = c.timeout
  if (c?.includeTags?.length) body.include_tags = c.includeTags
  if (c?.excludeTags?.length) body.exclude_tags = c.excludeTags
  return body
}

function crawlBody(url: string, c: CrawlConfig | undefined) {
  const formats: string[] = []
  if (c?.markdown !== false) formats.push("markdown")
  if (c?.html) formats.push("html")
  if (c?.rawHtml) formats.push("raw_html")
  if (c?.links) formats.push("links")
  if (c?.screenshot) formats.push("screenshot")
  const strat = c?.strategy === "dfs" ? "dfs" : c?.strategy === "best" ? "bff" : "bfs"
  const body: Record<string, unknown> = {
    url,
    max_pages: c?.maxPages ?? 100,
    max_depth: c?.maxDepth ?? 3,
    concurrency: c?.concurrency ?? 3,
    allow_external_links: !!c?.externalLinks,
    respect_robots_txt: c?.respectRobots !== false,
    crawl_strategy: strat,
    scrape_options: {
      formats: formats.length ? formats : ["markdown"],
      only_main_content: !!c?.mainContentOnly,
    },
  }
  if (c?.includePaths?.length) body.include_paths = c.includePaths
  if (c?.excludePaths?.length) body.exclude_paths = c.excludePaths
  return body
}

function buildDetailFromScrape(id: string, endpoint: Endpoint, url: string, startedAt: number, resp: any): JobDetail {
  const data = resp?.data ?? {}
  return {
    id,
    endpoint,
    url,
    status: resp?.success === false ? "failed" : "success",
    createdAt: new Date(startedAt).toISOString(),
    durationMs: Date.now() - startedAt,
    credits: resp?.credits_used ?? resp?.credits,
    markdown: data.markdown,
    html: data.html,
    rawHtml: data.raw_html,
    json: resp,
    links: Array.isArray(data.links)
      ? data.links.map((l: any) => ({
          url: typeof l === "string" ? l : String(l.url ?? l.href ?? ""),
          text: typeof l === "string" ? l : String(l.text ?? l.title ?? ""),
          type: typeof l === "object" && l?.type ? l.type : ("external" as const),
        }))
      : undefined,
    screenshotUrl: normalizeScreenshot(data.screenshot),
    metadata: {
      finalUrl: data.metadata?.source_url,
      statusCode: data.metadata?.status_code,
      contentLength: data.metadata?.content_length,
    },
  }
}


function unavailable(v: unknown): string | undefined {
  if (typeof v !== "string" || !v || v === "available") return undefined
  return v
}

function crawlPageToDetail(jobId: string, page: any, index: number, startedAt: number): JobDetail {
  const links = Array.isArray(page?.links)
    ? page.links.map((l: any) => ({
        url: typeof l === "string" ? l : String(l.url ?? l.href ?? ""),
        text: typeof l === "string" ? l : String(l.text ?? l.title ?? ""),
        type: typeof l === "object" && l?.type ? l.type : ("external" as const),
      }))
    : undefined
  const resultId = typeof page?.id === "string" ? page.id : undefined
  return {
    id: resultId ? `${jobId}:${resultId}` : `${jobId}-p${index}`,
    endpoint: "crawl",
    url: String(page?.url ?? page?.metadata?.source_url ?? ""),
    status: "success",
    createdAt: new Date(startedAt).toISOString(),
    durationMs: page?.metadata?.response_ms,
    credits: undefined,
    markdown: page?.markdown,
    html: unavailable(page?.html),
    rawHtml: unavailable(page?.raw_html),
    json: { ...page, __resultId: resultId, __crawlJobId: jobId },
    links,
    screenshotUrl: normalizeScreenshot(unavailable(page?.screenshot)),
    metadata: {
      finalUrl: page?.metadata?.source_url ?? page?.url,
      statusCode: page?.metadata?.status_code,
      contentLength: page?.metadata?.content_length,
      responseMs: page?.metadata?.response_ms,
    },
  }
}

async function hydrateCrawlPage(jobId: string, resultId: string): Promise<{ html?: string; rawHtml?: string; screenshotUrl?: string } | null> {
  try {
    const res = await fetch(`/api/v1/jobs/${encodeURIComponent(jobId)}/results/${encodeURIComponent(resultId)}`, {
      credentials: "include",
      cache: "no-store",
    })
    if (!res.ok) return null
    const r = await res.json()
    return {
      html: typeof r?.html === "string" && r.html ? r.html : undefined,
      rawHtml: typeof r?.raw_html === "string" && r.raw_html ? r.raw_html : undefined,
      screenshotUrl: normalizeScreenshot(r?.screenshot),
    }
  } catch {
    return null
  }
}

async function hydrateAllCrawlPages(jobId: string, pages: JobDetail[]): Promise<JobDetail[]> {
  return Promise.all(pages.map(async (p) => {
    const rid = (p.json as any)?.__resultId as string | undefined
    if (!rid) return p
    const hyd = await hydrateCrawlPage(jobId, rid)
    if (!hyd) return p
    return {
      ...p,
      html: p.html ?? hyd.html,
      rawHtml: p.rawHtml ?? hyd.rawHtml,
      screenshotUrl: p.screenshotUrl ?? hyd.screenshotUrl,
    }
  }))
}


function normalizeScreenshot(v: unknown): string | undefined {
  if (typeof v !== "string" || !v) return undefined
  if (v.startsWith("data:") || v.startsWith("http://") || v.startsWith("https://") || v.startsWith("/")) return v
  return `data:image/png;base64,${v}`
}

export function ScrapingRunProvider({ children }: { children: React.ReactNode }) {
  const [run, setRun] = React.useState<Run | null>(null)
  const abortRef = React.useRef<AbortController | null>(null)
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const pollRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const cancelledRef = React.useRef<boolean>(false)
  const lastArgsRef = React.useRef<SubmitArgs | null>(null)

  const stopTimers = React.useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null }
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
  }, [])

  const cancel = React.useCallback(() => {
    cancelledRef.current = true
    stopTimers()
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    setRun((r) =>
      r && (r.state === "running" || r.state === "submitting")
        ? { ...r, state: "cancelled", statusMessage: "Cancelled" }
        : r
    )
  }, [stopTimers])

  const submit = React.useCallback(
    (args: SubmitArgs) => {
      cancelledRef.current = false
      stopTimers()
      lastArgsRef.current = args
      const id = clientId()
      const startedAt = Date.now()

      const initial: Run = {
        id,
        endpoint: args.endpoint,
        url: args.url,
        startedAt,
        state: "submitting",
        statusMessage: "Submitting...",
        progress: null,
        elapsedMs: 0,
        result: null,
        pages: [],
        error: null,
      }
      setRun(initial)

      tickRef.current = setInterval(() => {
        setRun((r) =>
          r && r.id === id && (r.state === "running" || r.state === "submitting")
            ? { ...r, elapsedMs: Date.now() - startedAt }
            : r
        )
      }, 150)

      const ctrl = new AbortController()
      abortRef.current = ctrl

      const flipRunning = (msg: string) => {
        setRun((r) => (r && r.id === id ? { ...r, state: "running", statusMessage: msg } : r))
      }

      const fail = (err: unknown) => {
        if (cancelledRef.current) return
        stopTimers()
        abortRef.current = null
        const t = translateError(err, { operation: args.endpoint })
        const message = t.description ? `${t.title} — ${t.description}` : t.title
        setRun((r) =>
          r && r.id === id
            ? { ...r, state: "failed", statusMessage: t.title, error: message, elapsedMs: Date.now() - startedAt }
            : r
        )
      }

      const succeedWithDetail = (detail: JobDetail, jobId: string) => {
        if (cancelledRef.current) return
        stopTimers()
        abortRef.current = null
        const raw = detail.json as any
        const rawPages: any[] = Array.isArray(raw?.data) ? raw.data : []
        const pages: JobDetail[] = rawPages.map((p, i) => crawlPageToDetail(jobId, p, i, startedAt))
        if (args.endpoint === "crawl" && pages.length > 0) {
          hydrateAllCrawlPages(jobId, pages).then((hydrated) => {
            setRun((r) => (r && r.id === jobId ? { ...r, pages: hydrated, result: { ...(r.result || detail), html: hydrated[0]?.html, rawHtml: hydrated[0]?.rawHtml, screenshotUrl: hydrated[0]?.screenshotUrl } } : r))
          })
        }
        setRun((r) =>
          r && r.id === id
            ? {
                ...r,
                id: jobId,
                state: "succeeded",
                statusMessage: "Done",
                progress: 1,
                elapsedMs: Date.now() - startedAt,
                result: detail,
              }
            : r
        )
        invalidateHistory()
        try { dispatchRunCompleted({ endpoint: args.endpoint, jobId, url: args.url, message: "Done" }) } catch {}
      }

      if (args.endpoint === "scrape") {
        flipRunning("Fetching page...")
        runScrape(scrapeBody(args.url, args.config?.scrape), { signal: ctrl.signal })
          .then((resp) => {
            const jobId = String(resp?.data?.metadata?.source_url ? (resp?.job_id ?? id) : (resp?.job_id ?? id))
            const detail = buildDetailFromScrape(jobId, "scrape", args.url, startedAt, resp)
            succeedWithDetail(detail, jobId)
          })
          .catch(fail)
        return id
      }

      if (args.endpoint === "search") {
        flipRunning("Starting search...")
        const sc: any = args.config?.search as any
        const formats: string[] = []
        if (sc?.markdown !== false) formats.push("markdown")
        if (sc?.html) formats.push("html")
        if (sc?.links) formats.push("links")
        if (sc?.screenshot) formats.push("screenshot")
        const body: Record<string, unknown> = {
          query: args.url,
          num_results: Number(sc?.numResults ?? 5),
          engine: String(sc?.engine ?? "google"),
          formats: formats.length ? formats : ["markdown"],
        }
        if (sc?.mainContentOnly) body.only_main_content = true
        if (sc?.mobile) body.mobile = true
        runSearch(body, { signal: ctrl.signal })
          .then((resp) => {
            const jobId = String(resp?.job_id ?? id)
            setRun((r) => (r && r.id === id ? { ...r, statusMessage: "Searching..." } : r))
            pollRef.current = setInterval(async () => {
            if (cancelledRef.current) return
            try {
                const res = await fetch(`/api/v1/search/${encodeURIComponent(jobId)}`, {
                  credentials: "include",
                  cache: "no-store",
                })
                if (!res.ok) return
                const raw = await res.json()
                const status = raw?.status
                const completed = Number(raw?.completed_results ?? 0)
                const total = Number(raw?.total_results ?? Number((body as any).num_results ?? 0))
                const rawItems: any[] = Array.isArray(raw?.data) ? raw.data : []
                const completedPages: JobDetail[] = rawItems.map((it: any, i: number) => ({
                  id: `${jobId}:${it?.id ?? i}`,
                  endpoint: "search",
                  url: String(it?.url ?? ""),
                  status: it?.success === false ? "failed" : "success",
                  createdAt: new Date(startedAt).toISOString(),
                  durationMs: undefined,
                  credits: undefined,
                  markdown: it?.markdown,
                  html: it?.html,
                  json: { ...it, __resultId: it?.id, __title: it?.title, __snippet: it?.snippet },
                  links: Array.isArray(it?.links)
                    ? it.links.map((l: any) => ({
                        url: typeof l === "string" ? l : String(l.url ?? l.href ?? ""),
                        text: typeof l === "string" ? l : String(l.text ?? l.title ?? ""),
                        type: (l?.type ?? "external") as "internal" | "external",
                      }))
                    : undefined,
                  screenshotUrl: normalizeScreenshot(it?.screenshot),
                  metadata: { finalUrl: it?.url, statusCode: it?.status_code },
                }))
                // Show ONE skeleton card right after the completed cards, only
                // if there are still results to fetch. Each result lands → that
                // skeleton becomes the real card and a new skeleton appears below.
                const stillPending = (total === 0 || completedPages.length < total) && status !== "completed" && status !== "success"
                const pages: JobDetail[] = stillPending
                  ? [...completedPages, {
                      id: `${jobId}:next`,
                      endpoint: "search",
                      url: "",
                      status: "running",
                      createdAt: new Date(startedAt).toISOString(),
                      json: {},
                      metadata: { finalUrl: "" },
                    }]
                  : completedPages
                setRun((r) => (r && r.id === id ? { ...r, pages } : r))
                if (status === "completed" || status === "success") {
                  stopTimers()
                  abortRef.current = null
                  const links = pages.map((p) => ({ url: p.url, text: (p.json as any)?.__title || p.url, type: "external" as const }))
                  const detail: JobDetail = {
                    id: jobId,
                    endpoint: "search",
                    url: args.url,
                    status: "success",
                    createdAt: new Date(startedAt).toISOString(),
                    durationMs: Date.now() - startedAt,
                    credits: raw?.credits_used ?? raw?.credits,
                    json: raw,
                    links,
                    metadata: { finalUrl: args.url },
                  }
                  setRun((r) =>
                    r && r.id === id
                      ? { ...r, id: jobId, state: "succeeded", statusMessage: "Done", progress: 1, elapsedMs: Date.now() - startedAt, result: detail, pages }
                      : r
                  )
                  invalidateHistory()
                  invalidateProfile()
                  try { dispatchRunCompleted({ endpoint: "search", jobId, url: args.url, message: "Search completed" }) } catch {}
                } else if (status === "failed" || status === "cancelled") {
                  fail(new Error(String(raw?.error ?? "Search failed")))
                } else {
                  const msg = total > 0 ? `Collected ${completed} / ${total}` : `Collected ${completed}`
                  setRun((r) => (r && r.id === id ? { ...r, statusMessage: msg } : r))
                }
              } catch (e) { /* transient */ }
            }, 1500)
          })
          .catch(fail)
        return id
      }

      if (args.endpoint === "map") {
        flipRunning("Starting map...")
        const mc: any = args.config?.map as any
        const body: Record<string, unknown> = {
          url: args.url,
          limit: Number(mc?.limit ?? 100),
          include_subdomains: mc?.includeSubdomains !== false,
          use_sitemap: mc?.useSitemap !== false,
        }
        if (mc?.search) body.search = String(mc.search)
        runMap(body as any, { signal: ctrl.signal })
          .then((resp) => {
            // Cache hit: links arrived synchronously, no polling needed
            const syncLinks = Array.isArray(resp?.links) ? resp.links : []
            if (syncLinks.length > 0 && !resp?.job_id) {
              stopTimers()
              abortRef.current = null
              const links = syncLinks.map((l: any) => {
                if (typeof l === "string") return { url: l, text: l, type: "external" as const }
                return {
                  url: String(l?.url ?? l?.href ?? ""),
                  text: String(l?.text ?? l?.title ?? l?.url ?? ""),
                  type: (l?.type ?? "external") as "internal" | "external",
                }
              })
              const detail: JobDetail = {
                id,
                endpoint: "map",
                url: args.url,
                status: "success",
                createdAt: new Date(startedAt).toISOString(),
                durationMs: Date.now() - startedAt,
                credits: resp?.credits_used ?? resp?.credits,
                json: resp,
                links,
                metadata: { finalUrl: args.url },
              }
              setRun((r) =>
                r && r.id === id
                  ? { ...r, state: "succeeded", statusMessage: "Done", progress: 1, elapsedMs: Date.now() - startedAt, result: detail }
                  : r
              )
              try { dispatchRunCompleted({ endpoint: "map", jobId: id, url: args.url, message: "Map completed" }) } catch {}
              return
            }
            // Async path: poll using the backend-issued UUID
            if (!resp?.job_id) {
              fail(new Error("Map did not return a job_id and has no cached results"))
              return
            }
            const jobId = String(resp.job_id)
            setRun((r) => (r && r.id === id ? { ...r, statusMessage: "Discovering URLs..." } : r))
            pollRef.current = setInterval(async () => {
            if (cancelledRef.current) return
            try {
                const res = await fetch(`/api/v1/map/${encodeURIComponent(jobId)}`, {
                  credentials: "include",
                  cache: "no-store",
                })
                if (!res.ok) return
                const raw = await res.json()
                const status = raw?.status
                const done = status === "completed" || status === "success" || (typeof raw?.total === "number" && raw.total > 0 && Array.isArray(raw?.links) && raw.links.length > 0)
                if (status === "failed" || status === "cancelled" || raw?.error) {
                  fail(new Error(String(raw?.error ?? "Map failed")))
                  return
                }
                if (done) {
                  stopTimers()
                  abortRef.current = null
                  const rawLinks: any[] = Array.isArray(raw?.links) ? raw.links : []
                  const links = rawLinks.map((l: any) => {
                    if (typeof l === "string") return { url: l, text: l, type: "external" as const }
                    return {
                      url: String(l?.url ?? l?.href ?? ""),
                      text: String(l?.text ?? l?.title ?? l?.url ?? ""),
                      type: (l?.type ?? "external") as "internal" | "external",
                    }
                  })
                  const detail: JobDetail = {
                    id: jobId,
                    endpoint: "map",
                    url: args.url,
                    status: "success",
                    createdAt: new Date(startedAt).toISOString(),
                    durationMs: Date.now() - startedAt,
                    credits: raw?.credits_used ?? raw?.credits,
                    json: raw,
                    links,
                    metadata: { finalUrl: args.url },
                  }
                  setRun((r) =>
                    r && r.id === id
                      ? { ...r, id: jobId, state: "succeeded", statusMessage: "Done", progress: 1, elapsedMs: Date.now() - startedAt, result: detail }
                      : r
                  )
                  invalidateHistory()
                  try { dispatchRunCompleted({ endpoint: "map", jobId, url: args.url, message: "Map completed" }) } catch {}
                } else {
                  const count = Array.isArray(raw?.links) ? raw.links.length : 0
                  setRun((r) => (r && r.id === id ? { ...r, statusMessage: `Discovered ${count} URL${count === 1 ? "" : "s"}...` } : r))
                }
              } catch (e) { /* transient */ }
            }, 1500)
          })
          .catch(fail)
        return id
      }

      // crawl — async; POST returns {job_id}, then poll GET /crawl/{id}
      flipRunning("Starting crawl...")
      runCrawl(crawlBody(args.url, args.config?.crawl), { signal: ctrl.signal })
        .then((resp) => {
          const jobId = String(resp?.job_id ?? id)
          setRun((r) => (r && r.id === id ? { ...r, statusMessage: "Crawling..." } : r))
          pollRef.current = setInterval(async () => {
            if (cancelledRef.current) return
            try {
              const detail = await getJob(jobId, "crawl")
              if (!detail) return
              const raw = detail.json as any
              const status = raw?.status ?? detail.status
              const rawPages: any[] = Array.isArray(raw?.data) ? raw.data : []
              const completedPages: JobDetail[] = rawPages.map((p, i) => crawlPageToDetail(jobId, p, i, startedAt))
              const total = Number(raw?.total_pages ?? 0)
              const isDone = status === "completed" || status === "success"
              // Append a single skeleton card after completed ones while more pages are still being crawled
              const stillPending = !isDone && (total === 0 || completedPages.length < total)
              const pages: JobDetail[] = stillPending
                ? [...completedPages, {
                    id: `${jobId}:next`,
                    endpoint: "crawl",
                    url: "",
                    status: "running",
                    createdAt: new Date(startedAt).toISOString(),
                    json: {},
                    metadata: { finalUrl: "" },
                  }]
                : completedPages
              setRun((r) => (r && r.id === id ? { ...r, pages } : r))
              if (isDone) {
                succeedWithDetail(detail, jobId)
              } else if (status === "failed" || status === "cancelled") {
                fail(new Error(String(raw?.error ?? "Crawl failed")))
              } else {
                const pagesDone = Number(raw?.completed_pages ?? completedPages.length ?? 0)
                const msg = total > 0 ? `Crawling ${pagesDone} / ${total}` : `Crawled ${pagesDone} page${pagesDone === 1 ? "" : "s"}`
                setRun((r) => (r && r.id === id ? { ...r, statusMessage: msg } : r))
              }
            } catch (e) { /* transient; next tick */ }
          }, 1500)
        })
        .catch(fail)
      return id
    },
    [stopTimers]
  )

  const reset = React.useCallback(() => {
    stopTimers()
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
    setRun(null)
  }, [stopTimers])

  const retry = React.useCallback(() => {
    if (lastArgsRef.current) submit(lastArgsRef.current)
  }, [submit])

  React.useEffect(
    () => () => {
      stopTimers()
      if (abortRef.current) abortRef.current.abort()
    },
    [stopTimers]
  )

  const value = React.useMemo(() => ({ run, submit, cancel, reset, retry }), [run, submit, cancel, reset, retry])

  return <ScrapingRunCtx.Provider value={value}>{children}</ScrapingRunCtx.Provider>
}

export function useScrapingRun() {
  const c = React.useContext(ScrapingRunCtx)
  if (!c) {
    return {
      run: null,
      submit: async () => {},
      cancel: () => {},
      reset: () => {},
      retry: () => {}
    }
  }
  return c
}

export function runToJob(run: Run): Job {
  return {
    id: run.id,
    endpoint: run.endpoint,
    url: run.url,
    status:
      run.state === "succeeded"
        ? "success"
        : run.state === "failed"
        ? "failed"
        : run.state === "cancelled"
        ? "failed"
        : "running",
    createdAt: new Date(run.startedAt).toISOString(),
    durationMs: run.state === "succeeded" || run.state === "failed" ? run.elapsedMs : undefined,
    credits: run.result?.credits,
  }
}
