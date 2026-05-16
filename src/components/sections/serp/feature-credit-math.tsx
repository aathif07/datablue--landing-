import { cn } from "@/lib/utils"

const ROWS: Array<{ label: string; us: string; serp: string; scraper: string }> = [
  { label: "Google SERP", us: "1 credit", serp: "1 search", scraper: "25 credits" },
  { label: "+ Location", us: "1 credit", serp: "1 search", scraper: "25 credits" },
  { label: "Google Maps", us: "1 credit", serp: "1 search", scraper: "25 credits" },
  { label: "Knowledge panel", us: "included", serp: "included", scraper: "+ extra parse" },
  { label: "Credit expiry", us: "Never", serp: "End of month", scraper: "End of month" },
]

const headTh =
  "text-left px-3.5 py-2.5 border-b border-serp-line font-mono text-[10.5px] uppercase tracking-[0.14em] text-serp-fg-3 font-medium"
const cellTd =
  "px-3.5 py-2.5 border-b border-serp-line text-[13px] last:border-b-0"
const numCell =
  "text-center font-mono text-[12.5px]"

export function FeatureCreditMathVisual() {
  return (
    <div className="feat-vis border border-serp-line rounded-xl bg-white dark:bg-serp-bg-2 overflow-hidden min-h-[280px] relative min-w-0">
      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 font-mono text-[10.5px] text-serp-fg-3 uppercase tracking-[0.14em]">
        <span>// credit math</span>
        <span>per-request cost</span>
      </div>
      <div className="p-[18px]">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th className={headTh} />
              <th className={cn(headTh, "text-serp-blue")}>DataBlue</th>
              <th className={headTh}>SerpAPI</th>
              <th className={headTh}>ScraperAPI</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label}>
                <td className={cn(cellTd, "text-serp-fg")}>{r.label}</td>
                <td
                  className={cn(
                    cellTd,
                    numCell,
                    "bg-serp-blue-soft text-serp-blue font-semibold",
                  )}
                >
                  {r.us}
                </td>
                <td className={cn(cellTd, numCell, "text-serp-fg")}>{r.serp}</td>
                <td className={cn(cellTd, numCell, "text-serp-fg")}>{r.scraper}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function FeatureCreditMathText() {
  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      <h3 className="font-[family-name:var(--font-dot)] text-[34px] font-normal leading-none text-serp-fg max-[640px]:text-[clamp(36px,9vw,48px)]">
        One credit per
        <br />
        request, forever.
      </h3>
      <p className="text-[15px] leading-[1.7] text-serp-fg-2">
        No multipliers. No "Google SERP costs 25 credits but a regular page costs 1." No premium tiers
        locked behind enterprise contracts. One Google SERP request equals one credit. Every credit
        you pay for is yours until you use it.
      </p>
      <div className="mt-3.5 px-4 py-3.5 bg-[#0b0b0e] text-[#e8e8e2] rounded-[10px] flex items-center gap-3 flex-wrap">
        <span className="font-mono text-[10.5px] tracking-[0.16em] text-white/50 uppercase">
          RULE
        </span>
        <span className="text-[14px]">
          Buy in January · use in November · same credit.{" "}
          <strong className="text-[#86efac] font-medium">
            Your money, your timeline.
          </strong>
        </span>
      </div>
    </div>
  )
}
