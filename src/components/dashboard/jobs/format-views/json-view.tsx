"use client"

import * as React from "react"
import { Copy, Search } from "lucide-react"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

export function JsonView({ data }: { data: unknown }) {
  const { push } = useToast()
  const [query, setQuery] = React.useState("")
  const [debounced, setDebounced] = React.useState("")

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim().toLowerCase()), 150)
    return () => clearTimeout(t)
  }, [query])

  const text = React.useMemo(() => JSON.stringify(data, null, 2), [data])
  const lines = React.useMemo(() => text.split("\n"), [text])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      push({ title: "Copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-2.5">
        <div className="flex-1 flex items-center gap-2 rounded-lg border border-border bg-card px-3 motion-safe:transition-all motion-safe:duration-200 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
          <Search className="size-4 text-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter JSON keys…"
            aria-label="Filter JSON"
            className="flex-1 h-8 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
          />
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <div className="flex-1 overflow-auto px-5 py-4">
        <pre className="font-mono text-[13px] text-foreground whitespace-pre">
          {lines.map((ln, i) => {
            const dim = debounced && !ln.toLowerCase().includes(debounced)
            return (
              <div key={i} className={cn("motion-safe:transition-opacity motion-safe:duration-150", dim && "opacity-30")}>
                {ln || " "}
              </div>
            )
          })}
        </pre>
      </div>
    </div>
  )
}
