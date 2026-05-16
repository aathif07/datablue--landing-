"use client"

import * as React from "react"
import { ArrowDown } from "lucide-react"
import type { LogLine } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

type LevelFilter = "all" | LogLine["level"]
const FILTERS: LevelFilter[] = ["all", "info", "warn", "error"]

const LEVEL_CLS: Record<LogLine["level"], string> = {
  info: "text-foreground/70",
  warn: "text-amber-600 dark:text-amber-400",
  error: "text-destructive",
}

export function LogsView({ logs }: { logs: LogLine[] }) {
  const [filter, setFilter] = React.useState<LevelFilter>("all")
  const [paused, setPaused] = React.useState(false)
  const [showJump, setShowJump] = React.useState(false)
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const seenCountRef = React.useRef(logs.length)

  const filtered = filter === "all" ? logs : logs.filter((l) => l.level === filter)

  const scrollToBottom = React.useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [])

  React.useEffect(() => {
    scrollToBottom()
  }, [scrollToBottom])

  React.useEffect(() => {
    if (logs.length > seenCountRef.current && paused) setShowJump(true)
    seenCountRef.current = logs.length
    if (!paused) scrollToBottom()
  }, [logs, paused, scrollToBottom])

  function onScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 8
    if (atBottom) {
      setPaused(false)
      setShowJump(false)
    } else {
      setPaused(true)
    }
  }

  function jump() {
    scrollToBottom()
    setPaused(false)
    setShowJump(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 border-b border-border px-5 py-2.5">
        {FILTERS.map((f) => {
          const active = filter === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={active}
              className={cn(
                "inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-medium capitalize motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                active ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              {f}
            </button>
          )
        })}
      </div>
      <div ref={scrollerRef} onScroll={onScroll} className="relative flex-1 overflow-auto px-5 py-3 font-mono text-xs">
        {filtered.length === 0 && <p className="text-foreground">No log lines for this filter.</p>}
        <ul className="space-y-1">
          {filtered.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-muted-foreground shrink-0">{new Date(l.ts).toLocaleTimeString()}</span>
              <span className={cn("uppercase shrink-0 w-12", LEVEL_CLS[l.level])}>{l.level}</span>
              <span className="text-foreground">{l.message}</span>
            </li>
          ))}
        </ul>
        {showJump && (
          <button
            type="button"
            onClick={jump}
            className="sticky bottom-3 ml-auto flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <ArrowDown className="size-3" />
            Jump to latest
          </button>
        )}
      </div>
    </div>
  )
}
