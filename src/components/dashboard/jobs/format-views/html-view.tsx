"use client"

import * as React from "react"
import { Copy } from "lucide-react"
import { Segmented } from "@/components/dashboard/primitives"
import { useToast } from "@/lib/use-toast"

export function HtmlView({ source }: { source: string }) {
  const [view, setView] = React.useState<"source" | "preview">("source")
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
      <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
        <Segmented<"source" | "preview">
          value={view}
          onChange={setView}
          options={[
            { value: "source", label: "Source" },
            { value: "preview", label: "Preview" },
          ]}
        />
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        {view === "source" ? (
          <pre className="h-full overflow-auto px-5 py-4 font-mono text-[13px] text-foreground whitespace-pre">{source}</pre>
        ) : (
          <iframe
            sandbox=""
            srcDoc={source}
            title="HTML preview"
            className="h-full w-full border-0 bg-background"
          />
        )}
      </div>
    </div>
  )
}
