"use client"

import * as React from "react"
import type { ScrapeConfig } from "@/lib/use-scraping-config"
import { GroupHeading, SwitchRow, NumberField, TextField } from "../form-bits"
import { ChipInput } from "../chip-input"

export function ScrapeOptions({
  draft,
  onChange,
}: {
  draft: ScrapeConfig
  onChange: (next: ScrapeConfig) => void
}) {
  function set<K extends keyof ScrapeConfig>(k: K, v: ScrapeConfig[K]) {
    onChange({ ...draft, [k]: v })
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <GroupHeading>Output formats</GroupHeading>
        <SwitchRow id="scrape-md" label="Markdown" checked={draft.markdown} onChange={(v) => set("markdown", v)} />
        <SwitchRow id="scrape-html" label="HTML" checked={draft.html} onChange={(v) => set("html", v)} />
        <SwitchRow id="scrape-links" label="Links" checked={draft.links} onChange={(v) => set("links", v)} />
        <SwitchRow id="scrape-screenshot" label="Screenshot" checked={draft.screenshot} onChange={(v) => set("screenshot", v)} />
        <SwitchRow id="scrape-main" label="Main content only" checked={draft.mainContentOnly} onChange={(v) => set("mainContentOnly", v)} />
        <SwitchRow id="scrape-mobile" label="Mobile view" checked={draft.mobile} onChange={(v) => set("mobile", v)} />
      </div>

      <div>
        <GroupHeading>Targeting</GroupHeading>
        <TextField
          id="scrape-selector"
          label="CSS Selector"
          placeholder="e.g. .article"
          value={draft.selector}
          onChange={(v) => set("selector", v)}
          mono
        />
      </div>

      <div>
        <GroupHeading>Timing</GroupHeading>
        <div className="grid grid-cols-2 gap-3">
          <NumberField id="scrape-wait" label="Wait" value={draft.wait} onChange={(v) => set("wait", v)} min={0} max={30000} unit="ms" helper="max 30000" />
          <NumberField id="scrape-timeout" label="Timeout" value={draft.timeout} onChange={(v) => set("timeout", v)} min={0} max={60000} unit="ms" helper="max 60000" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <GroupHeading>Tag filters</GroupHeading>
        <ChipInput
          id="scrape-exclude-tags"
          label="Exclude tags"
          placeholder="Tag to exclude (e.g. nav, footer)"
          chips={draft.excludeTags}
          onChange={(v) => set("excludeTags", v)}
        />
        <ChipInput
          id="scrape-include-tags"
          label="Include tags"
          placeholder="Tag to include (e.g. article, main)"
          chips={draft.includeTags}
          onChange={(v) => set("includeTags", v)}
        />
      </div>
    </div>
  )
}
