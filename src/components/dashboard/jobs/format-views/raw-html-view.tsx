"use client"

import { Copy } from "lucide-react"
import { useToast } from "@/lib/use-toast"

export function RawHtmlView({ source }: { source: string }) {
  const { push } = useToast()
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      push({ title: "Copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-end border-b border-border px-5 py-2.5">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <pre className="flex-1 overflow-auto px-5 py-4 font-mono text-[13px] text-foreground whitespace-pre">{source}</pre>
    </div>
  )
}
