import * as React from "react"
import { cn } from "@/lib/utils"

type Row = { name: string; value: string; pct: string; us?: boolean }

const RESPONSE_BARS: Row[] = [
  { name: "DataBlue", value: "1.2s", pct: "25%", us: true },
  { name: "SerpAPI", value: "2.1s", pct: "44%" },
  { name: "DataForSEO", value: "2.9s", pct: "60%" },
  { name: "ScraperAPI", value: "4.7s", pct: "98%" },
]

const SUCCESS_BARS: Row[] = [
  { name: "DataBlue", value: "99.9%", pct: "99.9%", us: true },
  { name: "SerpAPI", value: "99.5%", pct: "99.5%" },
  { name: "ScraperAPI", value: "89.1%", pct: "89.1%" },
]

function Bar({ name, value, pct, us }: Row) {
  return (
    <div
      className="grid items-center gap-3.5 py-2.5 font-mono text-[12px]"
      style={{ gridTemplateColumns: "90px 1fr 64px" }}
    >
      <span className={cn(us ? "text-serp-blue font-semibold" : "text-serp-fg-2")}>
        {name}
      </span>
      <div className="h-2 bg-[#f4f4f4] dark:bg-serp-bg-3 rounded-full overflow-hidden">
        <div
          className={cn(
            "perf-fill h-full rounded-full transition-[width] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
            us ? "bg-serp-blue" : "bg-serp-fg-4",
          )}
          style={{ width: 0, ["--w" as string]: pct } as React.CSSProperties}
        />
      </div>
      <span className="text-right text-serp-fg">{value}</span>
    </div>
  )
}

export function FeaturePerfBarsVisual() {
  return (
    <div className="feat-vis border border-serp-line rounded-xl bg-white dark:bg-serp-bg-2 overflow-hidden min-h-[280px] relative min-w-0">
      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 font-mono text-[10.5px] text-serp-fg-3 uppercase tracking-[0.14em]">
        <span>// performance</span>
        <span>vs alternatives</span>
      </div>
      <div className="p-[18px]">
        <div className="mb-[18px]">
          <div className="font-mono uppercase tracking-[0.14em] text-[11px] text-serp-fg-3 mb-2.5">
            // Avg response time (seconds, lower is better)
          </div>
          <div className="py-2">
            {RESPONSE_BARS.map((r) => (
              <Bar key={r.name} {...r} />
            ))}
          </div>
        </div>
        <div>
          <div className="font-mono uppercase tracking-[0.14em] text-[11px] text-serp-fg-3 mb-2.5">
            // Success rate on Google (higher is better)
          </div>
          <div className="py-2">
            {SUCCESS_BARS.map((r) => (
              <Bar key={r.name} {...r} />
            ))}
          </div>
        </div>
      </div>
      {/* The IntersectionObserver in serp/index.tsx adds `.in` to .feat-vis;
          this scoped rule animates the fills to their target widths. */}
      <style>{`.feat-vis.in .perf-fill { width: var(--w) !important; }`}</style>
    </div>
  )
}

export function FeaturePerfBarsText() {
  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      <h3 className="font-[family-name:var(--font-dot)] text-[34px] font-normal leading-none text-serp-fg max-[640px]:text-[clamp(36px,9vw,48px)]">
        Built for speed
        <br />
        and scale.
      </h3>
      <p className="text-[15px] leading-[1.7] text-serp-fg-2">
        Our infrastructure processes 40M+ Google SERP requests every month. Auto-retry, residential
        proxy rotation, smart routing, and CAPTCHA solving — all invisible to you. You send the
        query, we return the data.
      </p>
      <div className="mt-2.5 border-l-2 border-serp-blue pl-4 py-1.5 flex flex-col gap-1.5">
        <span className="font-mono text-[10.5px] tracking-[0.16em] text-serp-fg-3 uppercase">
          // Concurrency
        </span>
        <p className="text-[13.5px] text-serp-fg-2 leading-[1.5] m-0">
          Unlimited parallel requests on every tier — no plan-based throttle.
        </p>
      </div>
    </div>
  )
}
