"use client"

import * as React from "react"
import { TICKER_POOL, TickerEntry } from "./_constants"

export function FeatureTickerVisual() {
  const [rows, setRows] = React.useState<TickerEntry[]>([])

  React.useEffect(() => {
    let poolI = 0
    function push() {
      const d = TICKER_POOL[poolI % TICKER_POOL.length]
      poolI += 1
      const t = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
      setRows((cur) => {
        const id = (cur[0]?.id ?? 0) + 1
        const next: TickerEntry = { id, t, q: d.q, loc: d.loc, ms: d.ms, tag: d.tag }
        return [next, ...cur].slice(0, 7)
      })
    }
    for (let i = 0; i < 6; i++) push()
    const intervalId = setInterval(push, 1700)
    return () => clearInterval(intervalId)
  }, [])

  return (
    <div className="feat-vis border border-serp-line rounded-xl bg-white dark:bg-serp-bg-2 overflow-hidden min-h-[280px] relative min-w-0">
      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 font-mono text-[10.5px] text-serp-fg-3 uppercase tracking-[0.14em]">
        <span>// live ticker</span>
        <span>real requests · last 30s</span>
      </div>
      <div className="p-[18px] h-[340px] flex flex-col gap-2 overflow-hidden">
        {rows.map((r) => (
          <div
            key={r.id}
            className="grid items-center gap-3 py-2.5 px-3 border border-serp-line rounded-lg font-mono text-[11.5px] bg-white dark:bg-serp-bg-2 animate-serp-slip"
            style={{ gridTemplateColumns: "auto 1fr auto auto" }}
          >
            <span className="text-serp-fg-4">{r.t}</span>
            <span className="text-serp-fg overflow-hidden text-ellipsis whitespace-nowrap">
              {r.q}
            </span>
            <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-serp-blue-soft text-serp-blue tracking-[0.1em] uppercase">
              {r.loc}
            </span>
            <span className="text-serp-green">{r.ms}ms</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function FeatureTickerText() {
  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      <h3 className="font-[family-name:var(--font-dot)] text-[34px] font-normal leading-none text-serp-fg max-[640px]:text-[clamp(36px,9vw,48px)]">
        Real-time,
        <br />
        not cached.
      </h3>
      <p className="text-[15px] leading-[1.7] text-serp-fg-2">
        Every SERP request hits Google live. No stale cached results, no "last seen 6 hours ago"
        disclaimers. When you're tracking ranking changes or monitoring competitor ad copy, freshness
        isn't optional.
      </p>
      <ul className="list-none p-0 flex flex-col gap-2 mt-2 text-[14px] text-serp-fg-2 leading-[1.6]">
        <li className="pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[9px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-serp-blue">
          Average end-to-end response: <b className="text-serp-fg font-semibold">1.2s</b>
        </li>
        <li className="pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[9px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-serp-blue">
          Zero cached responses unless you opt in
        </li>
        <li className="pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[9px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-serp-blue">
          Per-query timestamp on every response
        </li>
      </ul>
    </div>
  )
}
