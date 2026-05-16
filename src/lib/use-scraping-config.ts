"use client"

import * as React from "react"

export type Endpoint = "scrape" | "crawl" | "search" | "map"

export type SharedOptions = {
  markdown: boolean
  html: boolean
  links: boolean
  screenshot: boolean
  mainContentOnly: boolean
}

export type ScrapeConfig = SharedOptions & {
  mobile: boolean
  selector: string
  wait: number
  timeout: number
  excludeTags: string[]
  includeTags: string[]
}

export type CrawlStrategy = "bfs" | "dfs" | "best"

export type CrawlConfig = SharedOptions & {
  rawHtml: boolean
  maxPages: number
  maxDepth: number
  concurrency: number
  strategy: CrawlStrategy
  externalLinks: boolean
  respectRobots: boolean
  includePaths: string[]
  excludePaths: string[]
}

export type SearchEngine = "google" | "duckduckgo" | "brave"

export type SearchConfig = SharedOptions & {
  numResults: number
  engine: SearchEngine
  mobile: boolean
}

export type MapConfig = {
  limit: number
  search: string
  includeSubdomains: boolean
  useSitemap: boolean
}

export type ScrapingConfig = {
  scrape: ScrapeConfig
  crawl: CrawlConfig
  search: SearchConfig
  map: MapConfig
}

export const DEFAULT_SHARED: SharedOptions = {
  markdown: true,
  html: false,
  links: false,
  screenshot: false,
  mainContentOnly: false,
}

export const DEFAULT_SCRAPE: ScrapeConfig = {
  ...DEFAULT_SHARED,
  mobile: false,
  selector: "",
  wait: 0,
  timeout: 30000,
  excludeTags: [],
  includeTags: [],
}

export const DEFAULT_CRAWL: CrawlConfig = {
  ...DEFAULT_SHARED,
  rawHtml: false,
  maxPages: 100,
  maxDepth: 3,
  concurrency: 3,
  strategy: "bfs",
  externalLinks: false,
  respectRobots: false,
  includePaths: [],
  excludePaths: [],
}

export const DEFAULT_SEARCH: SearchConfig = {
  ...DEFAULT_SHARED,
  numResults: 5,
  engine: "google",
  mobile: false,
}

export const DEFAULT_MAP: MapConfig = {
  limit: 100,
  search: "",
  includeSubdomains: true,
  useSitemap: true,
}

const DEFAULT_CONFIG: ScrapingConfig = {
  scrape: DEFAULT_SCRAPE,
  crawl: DEFAULT_CRAWL,
  search: DEFAULT_SEARCH,
  map: DEFAULT_MAP,
}

export function isScrapeDefault(c: ScrapeConfig) {
  return (
    JSON.stringify(c) === JSON.stringify(DEFAULT_SCRAPE)
  )
}
export function isCrawlDefault(c: CrawlConfig) {
  return JSON.stringify(c) === JSON.stringify(DEFAULT_CRAWL)
}

export function isSearchDefault(c: SearchConfig) {
  return JSON.stringify(c) === JSON.stringify(DEFAULT_SEARCH)
}

export function isMapDefault(c: MapConfig) {
  return JSON.stringify(c) === JSON.stringify(DEFAULT_MAP)
}

export function useScrapingConfig() {
  const [config, setConfig] = React.useState<ScrapingConfig>(DEFAULT_CONFIG)

  const commitSearch = React.useCallback((next: SearchConfig) => {
    setConfig((c) => ({ ...c, search: next }))
  }, [])

  const commitMap = React.useCallback((next: MapConfig) => {
    setConfig((c) => ({ ...c, map: next }))
  }, [])

  const commitScrape = React.useCallback((next: ScrapeConfig) => {
    setConfig((c) => {
      const shared: SharedOptions = {
        markdown: next.markdown,
        html: next.html,
        links: next.links,
        screenshot: next.screenshot,
        mainContentOnly: next.mainContentOnly,
      }
      return {
        ...c,
        scrape: next,
        crawl: { ...c.crawl, ...shared },
      }
    })
  }, [])

  const commitCrawl = React.useCallback((next: CrawlConfig) => {
    setConfig((c) => {
      const shared: SharedOptions = {
        markdown: next.markdown,
        html: next.html,
        links: next.links,
        screenshot: next.screenshot,
        mainContentOnly: next.mainContentOnly,
      }
      return {
        ...c,
        crawl: next,
        scrape: { ...c.scrape, ...shared },
      }
    })
  }, [])

  const resetEndpoint = React.useCallback((e: Endpoint) => {
    setConfig((c) => ({ ...c, [e]: DEFAULT_CONFIG[e] }))
  }, [])

  const hasNonDefault = React.useCallback(
    (e: Endpoint) => {
      if (e === "scrape") return !isScrapeDefault(config.scrape)
      if (e === "crawl") return !isCrawlDefault(config.crawl)
      if (e === "search") return !isSearchDefault(config.search as SearchConfig)
      if (e === "map") return !isMapDefault(config.map as MapConfig)
      return false
    },
    [config]
  )

  return { config, commitScrape, commitCrawl, commitSearch, commitMap, resetEndpoint, hasNonDefault }
}
