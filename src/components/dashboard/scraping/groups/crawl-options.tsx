"use client"

import * as React from "react"
import type { CrawlConfig, CrawlStrategy } from "@/lib/use-scraping-config"
import { GroupHeading, SwitchRow, NumberField } from "../form-bits"
import { ChipInput } from "../chip-input"
import { Segmented } from "@/components/dashboard/primitives"

export function CrawlOptions({
  draft,
  onChange,
}: {
  draft: CrawlConfig
  onChange: (next: CrawlConfig) => void
}) {
  function set<K extends keyof CrawlConfig>(k: K, v: CrawlConfig[K]) {
    onChange({ ...draft, [k]: v })
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <GroupHeading>Output formats</GroupHeading>
        <SwitchRow id="crawl-md" label="Markdown" checked={draft.markdown} onChange={(v) => set("markdown", v)} />
        <SwitchRow id="crawl-html" label="HTML" checked={draft.html} onChange={(v) => set("html", v)} />
        <SwitchRow id="crawl-raw" label="Raw HTML" checked={draft.rawHtml} onChange={(v) => set("rawHtml", v)} />
        <SwitchRow id="crawl-links" label="Links" checked={draft.links} onChange={(v) => set("links", v)} />
        <SwitchRow id="crawl-screenshot" label="Screenshot" checked={draft.screenshot} onChange={(v) => set("screenshot", v)} />
        <SwitchRow id="crawl-main" label="Main content only" checked={draft.mainContentOnly} onChange={(v) => set("mainContentOnly", v)} />
      </div>

      <div>
        <GroupHeading>Crawl scope</GroupHeading>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <NumberField id="crawl-max-pages" label="Max pages" value={draft.maxPages} onChange={(v) => set("maxPages", v)} min={1} max={1000} unit="pages" helper="max 1000" />
          <NumberField id="crawl-max-depth" label="Max depth" value={draft.maxDepth} onChange={(v) => set("maxDepth", v)} min={1} max={10} unit="depth" helper="max 10" />
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <NumberField id="crawl-concurrency" label="Concurrency" value={draft.concurrency} onChange={(v) => set("concurrency", v)} min={1} max={10} unit="workers" helper="max 10" />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">Strategy</label>
            <Segmented<CrawlStrategy>
              value={draft.strategy}
              onChange={(v) => set("strategy", v)}
              options={[
                { value: "bfs", label: "BFS" },
                { value: "dfs", label: "DFS" },
                { value: "best", label: "Best-first" },
              ]}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div>
        <GroupHeading>Crawl rules</GroupHeading>
        <SwitchRow id="crawl-external" label="External links" checked={draft.externalLinks} onChange={(v) => set("externalLinks", v)} />
        <SwitchRow id="crawl-robots" label="Respect robots.txt" checked={draft.respectRobots} onChange={(v) => set("respectRobots", v)} />
      </div>

      <div className="flex flex-col gap-3">
        <GroupHeading>Path filters</GroupHeading>
        <ChipInput
          id="crawl-include-paths"
          label="Include paths"
          placeholder="Glob pattern (e.g. /blog/*)"
          chips={draft.includePaths}
          onChange={(v) => set("includePaths", v)}
        />
        <ChipInput
          id="crawl-exclude-paths"
          label="Exclude paths"
          placeholder="Glob pattern (e.g. /admin/*)"
          chips={draft.excludePaths}
          onChange={(v) => set("excludePaths", v)}
        />
      </div>
    </div>
  )
}
