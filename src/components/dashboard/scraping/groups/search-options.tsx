"use client"

import * as React from "react"
import type { SearchConfig, SearchEngine } from "@/lib/use-scraping-config"
import { GroupHeading, SwitchRow, NumberField } from "../form-bits"

const ENGINES: { value: SearchEngine; label: string }[] = [
  { value: "google", label: "Google (SearXNG)" },
  { value: "duckduckgo", label: "DuckDuckGo" },
  { value: "brave", label: "Brave" },
]

export function SearchOptions({
  draft,
  onChange,
}: {
  draft: SearchConfig
  onChange: (next: SearchConfig) => void
}) {
  function set<K extends keyof SearchConfig>(k: K, v: SearchConfig[K]) {
    onChange({ ...draft, [k]: v })
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <GroupHeading>Search</GroupHeading>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id="search-num-results"
            label="Number of results"
            value={draft.numResults}
            onChange={(v) => set("numResults", v)}
            min={1}
            max={50}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="search-engine" className="text-xs font-medium text-foreground">
              Engine
            </label>
            <select
              id="search-engine"
              value={draft.engine}
              onChange={(e) => set("engine", e.target.value as SearchEngine)}
              className="h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
            >
              {ENGINES.map((en) => (
                <option key={en.value} value={en.value}>
                  {en.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <GroupHeading>Formats for each result</GroupHeading>
        <SwitchRow id="search-md" label="Markdown" checked={draft.markdown} onChange={(v) => set("markdown", v)} />
        <SwitchRow id="search-html" label="HTML" checked={draft.html} onChange={(v) => set("html", v)} />
        <SwitchRow id="search-links" label="Links" checked={draft.links} onChange={(v) => set("links", v)} />
        <SwitchRow id="search-ss" label="Screenshot" checked={draft.screenshot} onChange={(v) => set("screenshot", v)} />
        <SwitchRow id="search-main" label="Main content only" checked={draft.mainContentOnly} onChange={(v) => set("mainContentOnly", v)} />
        <SwitchRow id="search-mobile" label="Mobile viewport" checked={draft.mobile} onChange={(v) => set("mobile", v)} />
      </div>
    </div>
  )
}
