"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SectionHeader } from "@/components/dashboard/primitives"
import { HeroSearch } from "@/components/ui/hero-search"
import { HeroModeTabs } from "@/components/ui/hero-mode-tabs"
import { useScrapingConfig, type Endpoint } from "@/lib/use-scraping-config"
import { useScrapingRun } from "@/lib/use-scraping-run"
import { QuotaBanner } from "@/components/dashboard/quota-banner"
import { getQuota, type Quota } from "@/lib/dashboard-api"
import { ConfigureTrigger } from "@/components/dashboard/scraping/configure-trigger"
import { InlineConfigurePanel } from "@/components/dashboard/scraping/inline-configure-panel"
import { RunSlot } from "@/components/dashboard/scraping/run-slot"
import { RecentJobsStrip } from "@/components/dashboard/scraping/recent-jobs-strip"

const ENDPOINTS: Endpoint[] = ["scrape", "crawl", "search", "map"]
const LABELS: Record<Endpoint, { title: string; verb: string }> = {
  scrape: { title: "Scrape", verb: "scrap" },
  crawl: { title: "Crawl", verb: "crawl" },
  search: { title: "Search", verb: "search" },
  map: { title: "Map", verb: "mapp" },
}
const PLACEHOLDERS: Record<Endpoint, string> = {
  scrape: "https://example.com/products/widget-pro",
  crawl: "https://example.com",
  search: "Enter your search query...",
  map: "https://example.com",
}
const SR_LABELS: Record<Endpoint, string> = {
  scrape: "Target URL",
  crawl: "Target URL",
  search: "Search query",
  map: "Target URL",
}

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <React.Suspense fallback={<div className="h-40" />}>{children}</React.Suspense>
}

function ScrapingInner() {
  const router = useRouter()
  const params = useSearchParams()
  const raw = (params.get("endpoint") as Endpoint) || "scrape"
  const endpoint: Endpoint = ENDPOINTS.includes(raw) ? raw : "scrape"

  const initialUrl = params.get("url") ?? ""
  const [url, setUrl] = React.useState(initialUrl)

  React.useEffect(() => {
    const u = params.get("url")
    if (u) setUrl(u)
  }, [params])

  const { config, commitScrape, commitCrawl, commitSearch, commitMap, resetEndpoint, hasNonDefault } = useScrapingConfig()
  const [configOpen, setConfigOpen] = React.useState(false)
  const configTriggerRef = React.useRef<HTMLButtonElement>(null)
  const { run: activeRun, submit, cancel } = useScrapingRun()
  const [urlError, setUrlError] = React.useState<string | null>(null)
  const [quota, setQuota] = React.useState<Quota | null>(null)
  React.useEffect(() => { getQuota().then(setQuota).catch(() => {}) }, [])
  React.useEffect(() => {
    const onInv = () => getQuota().then(setQuota).catch(() => {})
    window.addEventListener("datablue-history-invalidated", onInv)
    window.addEventListener("datablue-profile-invalidated", onInv)
    return () => {
      window.removeEventListener("datablue-history-invalidated", onInv)
      window.removeEventListener("datablue-profile-invalidated", onInv)
    }
  }, [])
  const quotaPct = quota && quota.included > 0 ? Math.round((quota.used / quota.included) * 100) : 0
  const quotaExhausted = quota !== null && quota.included > 0 && quota.used >= quota.included
  const isLive = activeRun?.state === "submitting" || activeRun?.state === "running"

  function switchEndpoint(e: Endpoint) {
    const q = new URLSearchParams(params.toString())
    q.set("endpoint", e)
    router.replace(`/scraping?${q.toString()}`)
  }

  function run() {
    if (!url.trim() || isLive) return
    (() => {
      if (quotaExhausted) {
        return
      }
      const raw = url.trim()
      // Simple URL validation for scrape/crawl/map; search uses the text as a query
      if (endpoint !== "search") {
        try { new URL(raw) } catch {
          setUrlError("Enter a valid URL — e.g. https://example.com")
          return
        }
      }
      setUrlError(null)
      submit({ endpoint, url: raw, config })
    })()
  }

  const label = LABELS[endpoint]

  return (
    <>
      <SectionHeader
        eyebrow="Runner"
        title={label.title}
        subtitle="Target a URL and run the endpoint. Recent runs appear below."
      />

      <div className="mx-auto w-full max-w-[720px] flex flex-col items-center gap-4 mb-8">
        <HeroModeTabs<Endpoint>
          value={endpoint}
          onChange={switchEndpoint}
          options={ENDPOINTS.map((e) => ({ id: e, label: e }))}
          ariaLabel="Endpoint"
        />

        <HeroSearch
          value={url}
          onChange={setUrl}
          onSubmit={run}
          placeholder={PLACEHOLDERS[endpoint]}
          srLabel={SR_LABELS[endpoint]}
          disabled={!url.trim() && !isLive}
          trailing={
            <ConfigureTrigger
              ref={configTriggerRef}
              open={configOpen}
              onClick={() => setConfigOpen((o) => !o)}
              active={hasNonDefault(endpoint)}
              disabled={!url.trim()}
            />
          }
          submitOverride={
            isLive ? (
              <button
                type="button"
                onClick={() => cancel()}
                aria-label="Cancel run"
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive motion-safe:transition-all motion-safe:duration-200 hover:bg-destructive/15 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-destructive/30"
              >
                <span aria-hidden className="size-3 rounded-sm bg-destructive" />
              </button>
            ) : undefined
          }
        />

        <InlineConfigurePanel
          open={configOpen}
          endpoint={endpoint}
          scrape={config.scrape}
          crawl={config.crawl}
          onCommitScrape={commitScrape}
          onCommitCrawl={commitCrawl}
          onCommitSearch={commitSearch}
          onCommitMap={commitMap}
          search={config.search as any}
          map={config.map as any}
          onResetEndpoint={resetEndpoint}
          onClose={() => {
            setConfigOpen(false)
            configTriggerRef.current?.focus()
          }}
        />
      </div>

      <div className="mb-8">
        {quotaExhausted && (
          <QuotaBanner tone="block" title="Plan quota reached" description="You've used all credits for this period — upgrade to keep running jobs." />
        )}
        {!quotaExhausted && quotaPct >= 80 && (
          <QuotaBanner tone="warn" title={`${quotaPct}% of credits used`} description="You're close to your monthly limit." ctaLabel="Upgrade" />
        )}
        {urlError && (
          <p role="alert" aria-live="assertive" className="mb-3 text-xs text-destructive">{urlError}</p>
        )}
        <RunSlot />
      </div>

      <RecentJobsStrip />
    </>
  )
}

export default function ScrapingPage() {
  return (
    <SuspenseWrapper>
      <ScrapingInner />
    </SuspenseWrapper>
  )
}
