"use client"

import * as React from "react"
import type { MapConfig } from "@/lib/use-scraping-config"
import { GroupHeading, SwitchRow, NumberField, TextField } from "../form-bits"

export function MapOptions({
  draft,
  onChange,
}: {
  draft: MapConfig
  onChange: (next: MapConfig) => void
}) {
  function set<K extends keyof MapConfig>(k: K, v: MapConfig[K]) {
    onChange({ ...draft, [k]: v })
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <GroupHeading>Discovery</GroupHeading>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id="map-limit"
            label="Limit"
            value={draft.limit}
            onChange={(v) => set("limit", v)}
            min={1}
            max={5000}
            helper="max 5000"
          />
          <TextField
            id="map-search"
            label="Filter (optional)"
            placeholder="keyword to match URLs"
            value={draft.search}
            onChange={(v) => set("search", v)}
          />
        </div>
      </div>
      <div>
        <GroupHeading>Strategy</GroupHeading>
        <SwitchRow
          id="map-sitemap"
          label="Use sitemap.xml"
          checked={draft.useSitemap}
          onChange={(v) => set("useSitemap", v)}
        />
        <SwitchRow
          id="map-subdomains"
          label="Include subdomains"
          checked={draft.includeSubdomains}
          onChange={(v) => set("includeSubdomains", v)}
        />
      </div>
    </div>
  )
}
