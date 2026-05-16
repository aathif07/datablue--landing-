"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  type Endpoint,
  type ScrapeConfig,
  type CrawlConfig,
  DEFAULT_SCRAPE,
  DEFAULT_CRAWL,
  isScrapeDefault,
  isCrawlDefault,
} from "@/lib/use-scraping-config"
import { ScrapeOptions } from "./groups/scrape-options"
import { CrawlOptions } from "./groups/crawl-options"
import { SearchOptions } from "./groups/search-options"
import { MapOptions } from "./groups/map-options"

export function ConfigureDropdown({
  open,
  onClose,
  anchorRef,
  endpoint,
  scrape,
  crawl,
  onCommitScrape,
  onCommitCrawl,
  onResetEndpoint,
}: {
  open: boolean
  onClose: () => void
  anchorRef: React.RefObject<HTMLElement | null>
  endpoint: Endpoint
  scrape: ScrapeConfig
  crawl: CrawlConfig
  onCommitScrape: (next: ScrapeConfig) => void
  onCommitCrawl: (next: CrawlConfig) => void
  onResetEndpoint: (e: Endpoint) => void
}) {
  const panelRef = React.useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  const [draftScrape, setDraftScrape] = React.useState<ScrapeConfig>(scrape)
  const [draftCrawl, setDraftCrawl] = React.useState<CrawlConfig>(crawl)
  const [confirmReset, setConfirmReset] = React.useState(false)
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (open) {
      setDraftScrape(scrape)
      setDraftCrawl(crawl)
      setConfirmReset(false)
    }
  }, [open, scrape, crawl])

  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  React.useLayoutEffect(() => {
    if (!open) return
    const anchor = anchorRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const panelW = 380
    const margin = 12
    let left = rect.right - panelW
    if (left < margin) left = margin
    if (left + panelW > window.innerWidth - margin) {
      left = window.innerWidth - panelW - margin
    }
    const top = rect.bottom + 8
    setPos({ top, left })
  }, [open, anchorRef, endpoint])

  React.useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }
    function onDoc(e: MouseEvent) {
      const t = e.target as Node
      if (panelRef.current?.contains(t)) return
      if (anchorRef.current?.contains(t)) return
      onClose()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDoc)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onDoc)
    }
  }, [open, onClose, anchorRef])

  React.useEffect(() => {
    if (open) onClose()
    // only trigger on pathname change while open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  React.useEffect(() => {
    if (!open) return
    const first = panelRef.current?.querySelector<HTMLElement>(
      'button:not([disabled]), a, input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    first?.focus()
  }, [open])

  if (!open) return null

  const title = { scrape: "Scrape", crawl: "Crawl", search: "Search", map: "Map" }[endpoint]

  const hasOptions = endpoint === "scrape" || endpoint === "crawl"
  const isEndpointDefault =
    endpoint === "scrape"
      ? isScrapeDefault(draftScrape)
      : endpoint === "crawl"
      ? isCrawlDefault(draftCrawl)
      : true

  function apply() {
    if (endpoint === "scrape") onCommitScrape(draftScrape)
    if (endpoint === "crawl") onCommitCrawl(draftCrawl)
    onClose()
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true)
      resetTimer.current = setTimeout(() => setConfirmReset(false), 2200)
      return
    }
    if (resetTimer.current) clearTimeout(resetTimer.current)
    setConfirmReset(false)
    if (endpoint === "scrape") {
      setDraftScrape(DEFAULT_SCRAPE)
      onResetEndpoint("scrape")
    } else if (endpoint === "crawl") {
      setDraftCrawl(DEFAULT_CRAWL)
      onResetEndpoint("crawl")
    }
  }

  if (!pos) return null

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="configure-heading"
      style={{ top: pos.top, left: pos.left, width: 380 }}
      className="fixed z-50 rounded-2xl border border-border bg-card shadow-[0_12px_48px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.4)] motion-safe:animate-[fade-in_0.18s_ease-out]"
    >
      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-border">
        <h2 id="configure-heading" className="text-sm font-semibold text-foreground">
          {title}
        </h2>
        {hasOptions && (
          <button
            type="button"
            onClick={handleReset}
            disabled={isEndpointDefault && !confirmReset}
            className="text-xs text-foreground hover:opacity-70 disabled:pointer-events-none disabled:opacity-40 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
          >
            {confirmReset ? "Confirm reset" : "Reset"}
          </button>
        )}
      </div>

      <div className="max-h-[60vh] overflow-y-auto px-5 py-4">
        {endpoint === "scrape" && (
          <ScrapeOptions draft={draftScrape} onChange={setDraftScrape} />
        )}
        {endpoint === "crawl" && (
          <CrawlOptions draft={draftCrawl} onChange={setDraftCrawl} />
        )}
        {endpoint === "search" && <SearchOptions />}
        {endpoint === "map" && <MapOptions />}
      </div>

      <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={apply}
          disabled={!hasOptions}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-foreground px-4 text-sm font-medium text-background hover:opacity-85 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          Apply
        </button>
      </div>
    </div>
  )
}
