"use client"

import * as React from "react"
import { Copy, ChevronRight } from "lucide-react"
import type { JobMeta } from "@/lib/dashboard-api"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  const { push } = useToast()
  const text = typeof value === "string" || typeof value === "number" ? String(value) : ""
  async function copy() {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      push({ title: "Copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }
  return (
    <div className="group/metarow flex items-start gap-3 border-b border-border px-5 py-3 last:border-0">
      <div className="w-44 shrink-0 text-xs font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="flex-1 min-w-0 text-sm text-foreground break-all">{value}</div>
      {text && (
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="opacity-0 group-hover/metarow:opacity-100 group-focus-within/metarow:opacity-100 motion-safe:transition-opacity motion-safe:duration-150 flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3" />
        </button>
      )}
    </div>
  )
}

function HeadersBlock({ label, headers }: { label: string; headers: Record<string, string> }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-muted/40 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <ChevronRight className={cn("size-3.5 text-muted-foreground motion-safe:transition-transform motion-safe:duration-150", open && "rotate-90")} />
        <div className="w-44 shrink-0 text-xs font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="text-sm text-foreground">{Object.keys(headers).length} entries</div>
      </button>
      {open && (
        <div className="bg-muted/20 px-5 py-3 font-mono text-xs text-foreground space-y-1">
          {Object.entries(headers).map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <span className="text-muted-foreground">{k}:</span>
              <span className="break-all">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function MetadataView({ meta }: { meta: JobMeta }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {meta.finalUrl && <Row label="Final URL" value={<span className="font-mono">{meta.finalUrl}</span>} />}
        {meta.statusCode !== undefined && <Row label="Status code" value={<span className="font-mono">{meta.statusCode}</span>} />}
        {meta.responseMs !== undefined && <Row label="Response time" value={<span className="font-mono">{meta.responseMs} ms</span>} />}
        {meta.contentType && <Row label="Content type" value={<span className="font-mono">{meta.contentType}</span>} />}
        {meta.contentLength !== undefined && <Row label="Content length" value={<span className="font-mono">{meta.contentLength.toLocaleString()} B</span>} />}
        {meta.userAgent && <Row label="User agent" value={<span className="font-mono">{meta.userAgent}</span>} />}
        {meta.robotsRespected !== undefined && <Row label="Robots respected" value={meta.robotsRespected ? "Yes" : "No"} />}
        {meta.requestHeaders && <HeadersBlock label="Request headers" headers={meta.requestHeaders} />}
        {meta.responseHeaders && <HeadersBlock label="Response headers" headers={meta.responseHeaders} />}
      </div>
    </div>
  )
}
