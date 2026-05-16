"use client"

import * as React from "react"
import {
  type Endpoint,
  type ScrapeConfig,
  type CrawlConfig,
  DEFAULT_SCRAPE,
  DEFAULT_CRAWL,
  isScrapeDefault,
  isCrawlDefault,
  type SearchConfig,
  type MapConfig,
} from "@/lib/use-scraping-config"
import { ScrapeOptions } from "./groups/scrape-options"
import { CrawlOptions } from "./groups/crawl-options"
import { SearchOptions } from "./groups/search-options"
import { MapOptions } from "./groups/map-options"
import { cn } from "@/lib/utils"

export function InlineConfigurePanel({
  open,
  endpoint,
  scrape,
  crawl,
  search,
  map,
  onCommitScrape,
  onCommitCrawl,
  onCommitSearch,
  onCommitMap,
  onResetEndpoint,
  onClose,
}: {
  open: boolean
  endpoint: Endpoint
  scrape: ScrapeConfig
  crawl: CrawlConfig
  search: SearchConfig
  map: MapConfig
  onCommitScrape: (next: ScrapeConfig) => void
  onCommitCrawl: (next: CrawlConfig) => void
  onCommitSearch: (next: SearchConfig) => void
  onCommitMap: (next: MapConfig) => void
  onResetEndpoint: (e: Endpoint) => void
  onClose: () => void
}) {
  const [draftScrape, setDraftScrape] = React.useState<ScrapeConfig>(scrape)
  const [draftCrawl, setDraftCrawl] = React.useState<CrawlConfig>(crawl)
  const [draftSearch, setDraftSearch] = React.useState<SearchConfig>(search)
  const [draftMap, setDraftMap] = React.useState<MapConfig>(map)
  const [confirmReset, setConfirmReset] = React.useState(false)
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (open) {
      setDraftScrape(scrape)
      setDraftCrawl(crawl)
      setConfirmReset(false)
    }
  }, [open, scrape, crawl])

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
    if (endpoint === "search") onCommitSearch(draftSearch)
    if (endpoint === "map") onCommitMap(draftMap)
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

  const title = { scrape: "Scrape", crawl: "Crawl", search: "Search", map: "Map" }[endpoint]

  return (
    <div
      className={cn(
        "grid w-full motion-safe:transition-[grid-template-rows] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      )}
      aria-hidden={!open}
    >
      <div className="overflow-hidden">
        <div
          role="region"
          aria-label={`${title} options`}
          className={cn(
            "rounded-2xl border border-border bg-card",
            "shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)]",
            "motion-safe:transition-opacity motion-safe:duration-200",
            open ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">{title} options</h2>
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
              <ScrapeOptions draft={draftScrape} onChange={(next) => { setDraftScrape(next); onCommitScrape(next) }} />
            )}
            {endpoint === "crawl" && (
              <CrawlOptions draft={draftCrawl} onChange={(next) => { setDraftCrawl(next); onCommitCrawl(next) }} />
            )}
            {endpoint === "search" && (
              <SearchOptions draft={draftSearch} onChange={(next) => { setDraftSearch(next); onCommitSearch(next) }} />
            )}
            {endpoint === "map" && (
              <MapOptions draft={draftMap} onChange={(next) => { setDraftMap(next); onCommitMap(next) }} />
            )}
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
      </div>
    </div>
  )
}
