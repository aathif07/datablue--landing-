"use client"

import * as React from "react"
import { Copy, ExternalLink, ChevronUp, ChevronDown, Search } from "lucide-react"
import { Chip } from "@/components/dashboard/primitives"
import type { LinkRecord } from "@/lib/dashboard-api"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

type SortKey = "url" | "text" | "type"

export function LinksView({ links }: { links: LinkRecord[] }) {
  const { push } = useToast()
  const [query, setQuery] = React.useState("")
  const [sortKey, setSortKey] = React.useState<SortKey>("url")
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    let pool = links
    if (q) pool = pool.filter((l) => l.url.toLowerCase().includes(q) || l.text.toLowerCase().includes(q))
    return [...pool].sort((a, b) => {
      const av = a[sortKey].toLowerCase()
      const bv = b[sortKey].toLowerCase()
      const cmp = av.localeCompare(bv)
      return sortDir === "asc" ? cmp : -cmp
    })
  }, [links, query, sortKey, sortDir])

  const counts = React.useMemo(() => {
    const internal = links.filter((l) => l.type === "internal").length
    const external = links.length - internal
    return { total: links.length, internal, external }
  }, [links])

  function toggleSort(k: SortKey) {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(k)
      setSortDir("asc")
    }
  }

  async function copyUrl(u: string) {
    try {
      await navigator.clipboard.writeText(u)
      push({ title: "URL copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  function SortHead({ k, label, className }: { k: SortKey; label: string; className?: string }) {
    const active = sortKey === k
    return (
      <th className={cn("text-left font-mono text-[11px] uppercase tracking-wider text-foreground", className)}>
        <button
          type="button"
          onClick={() => toggleSort(k)}
          className="inline-flex items-center gap-1 hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
        >
          {label}
          {active && (sortDir === "asc" ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
        </button>
      </th>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-2.5">
        <p className="text-xs text-foreground">
          <span className="font-mono">{counts.total}</span> total · <span className="font-mono">{counts.internal}</span> internal · <span className="font-mono">{counts.external}</span> external
        </p>
        <div className="flex-1 flex items-center gap-2 rounded-lg border border-border bg-card px-3 motion-safe:transition-all motion-safe:duration-200 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
          <Search className="size-4 text-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by URL or text"
            aria-label="Filter links"
            className="flex-1 h-8 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card border-b border-border">
            <tr>
              <SortHead k="url" label="URL" className="px-5 py-2 w-[55%]" />
              <SortHead k="text" label="Text" className="px-3 py-2" />
              <SortHead k="type" label="Type" className="px-3 py-2 w-24" />
              <th className="px-5 py-2 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.url} className="border-b border-border last:border-0 hover:bg-muted/50 motion-safe:transition-colors motion-safe:duration-150">
                <td className="px-5 py-2.5 font-mono text-xs text-foreground truncate max-w-0" title={l.url}>{l.url}</td>
                <td className="px-3 py-2.5 text-foreground truncate" title={l.text}>{l.text}</td>
                <td className="px-3 py-2.5">
                  <Chip tone={l.type === "external" ? "accent" : "muted"} className="capitalize">{l.type}</Chip>
                </td>
                <td className="px-5 py-2.5">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => copyUrl(l.url)}
                      aria-label={`Copy ${l.url}`}
                      className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <Copy className="size-3" />
                    </button>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${l.url}`}
                      className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-foreground">No links match your filter.</p>
        )}
      </div>
    </div>
  )
}
