"use client"

import * as React from "react"
import DotPattern from "@/components/ui/dot-pattern-1"
import { MagicText } from "@/components/ui/magic-text"
import { cn } from "@/lib/utils"
import { fetchPublicPlansClient, formatCredits, formatMoneyParts, isVisiblePaidMarketPlan, type PublicPlan } from "@/lib/public-pricing"

const PRICING_LOADING_CARDS = [
  { name: "Starter", price: "$19", credits: "10k monthly credits" },
  { name: "Pro", price: "$79", credits: "50k monthly credits" },
  { name: "Scale", price: "Custom", credits: "Volume-based access" },
]

const PLAN_SHARED_POINTS = ["Structured JSON", "SDK access", "Async workflows"]

const CheckIcon = ({ className }: { className?: string }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("flex-shrink-0", className)}
  >
    <path d="M3 8.5l3 3 7-7" />
  </svg>
)

const btnGhost =
  "inline-flex items-center justify-center gap-2 w-full px-4.5 py-3 rounded-lg bg-serp-bg dark:bg-serp-bg-2 border border-serp-line text-serp-fg text-[13.5px] font-medium transition-all hover:border-serp-line-2 hover:bg-serp-bg-2 dark:hover:bg-serp-bg-3"

function pickPreviewPlans(plans: PublicPlan[]): PublicPlan[] {
  const paid = plans.filter(isVisiblePaidMarketPlan)
  const preferred = ["starter", "pro", "scale"]
    .map((slug) => paid.find((plan) => plan.slug === slug))
    .filter((plan): plan is PublicPlan => Boolean(plan))

  if (preferred.length >= 3) return preferred

  const seen = new Set(preferred.map((plan) => plan.id))
  for (const plan of paid) {
    if (preferred.length >= 3) break
    if (seen.has(plan.id)) continue
    preferred.push(plan)
  }
  return preferred
}

export function PricingPreview() {
  const [plans, setPlans] = React.useState<PublicPlan[]>([])

  React.useEffect(() => {
    fetchPublicPlansClient().then(setPlans)
  }, [])

  const previewPlans = React.useMemo(() => pickPreviewPlans(plans), [plans])
  const freePlan = React.useMemo(() => plans.find((plan) => plan.isFree), [plans])
  const loadingPlans = plans.length === 0
  const showFallbackCards = loadingPlans || previewPlans.length === 0
  const cardsToRender = showFallbackCards ? PRICING_LOADING_CARDS : previewPlans

  return (
    <section className="mx-auto max-w-[1280px] px-7 py-12 max-[640px]:px-[18px]" id="pricing">
      <div className="reveal text-center mb-[18px] flex flex-col items-center gap-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-1 rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          // Pricing
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-serp-fg font-normal">
          Live catalog preview,
          <br />
          <span className="text-serp-blue">not a hardcoded teaser</span>.
        </h2>
        <MagicText 
          text="These three plans are pulled from the same active pricing catalog used by signup and billing."
          className="justify-center"
          textClassName="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]"
        />
      </div>

      <div className="reveal-stagger mt-9 grid grid-cols-1 lg:grid-cols-3 border border-serp-line rounded-[14px] bg-white dark:bg-serp-bg-2 overflow-hidden">
        {cardsToRender.map((plan, index) => {
          const isLoadingCard = !("id" in plan)
          const featured = isLoadingCard ? plan.name === "Pro" : plan.slug === "pro"
          const priceDisplay = isLoadingCard
            ? { amount: plan.price, symbol: "", isCustom: true }
            : formatMoneyParts(plan.priceMonthly, plan.currency)
          return (
            <div
              key={isLoadingCard ? plan.name : plan.id}
              className={cn(
                "relative flex min-h-[430px] flex-col gap-4 p-7 transition-colors duration-200",
                index < cardsToRender.length - 1 && "border-b border-serp-line lg:border-b-0 lg:border-r",
                featured
                  ? "featured-card bg-[#0b0b0e] text-[#e8e8e2] shadow-[inset_0_0_0_2px_var(--serp-blue)] before:content-[''] before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_top,rgba(26,60,255,0.18),transparent_60%)] before:pointer-events-none after:content-[''] after:absolute after:inset-0 after:bg-[linear-gradient(115deg,transparent_30%,rgba(26,60,255,0.12)_50%,transparent_70%)] after:bg-[length:200%_100%] after:animate-serp-shimmer after:pointer-events-none after:rounded-inherit"
                  : "bg-white hover:bg-[#fafafa] dark:bg-serp-bg-2 dark:hover:bg-serp-bg-3"
              )}
            >
              <DotPattern width={5} height={5} />

              <div className={cn("absolute left-0 right-0 top-0 h-[2px]", featured ? "bg-serp-blue" : "bg-transparent")} />
              <div className="relative z-[1] flex items-start justify-between gap-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-serp-line bg-white/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-serp-fg-3 dark:bg-white/[0.04] dark:text-white/55">
                  <span className={cn("h-1.5 w-1.5 rounded-full", featured ? "bg-serp-blue" : "bg-serp-fg-4")} />
                  {featured ? "Most chosen" : "Live tier"}
                </div>
                <span className={cn("font-mono text-[10px] uppercase tracking-[0.16em]", featured ? "text-white/55" : "text-serp-fg-4")}>
                  {isLoadingCard ? "" : "billing synced"}
                </span>
              </div>
              {featured && (
                <span className="absolute top-4.5 right-4.5 font-mono text-[9.5px] text-white bg-serp-blue px-2 py-0.5 rounded-sm tracking-[0.16em] uppercase z-[2]">
                  live catalog
                </span>
              )}
                <div className={cn("font-mono text-[11px] tracking-[0.18em] uppercase", featured ? "relative z-[1] text-white" : "text-serp-fg-3")}>
                  {plan.name}
                </div>
              <h3 className={cn("font-[family-name:var(--font-dot)] text-[44px] font-normal leading-[0.92]", featured ? "relative z-[1] text-white" : "text-serp-fg")}>
                {priceDisplay.isCustom ? (
                  priceDisplay.amount
                ) : (
                  <>
                    <span
                      className={cn(featured ? "text-white" : "text-serp-fg")}
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontSize: "0.65em",
                        verticalAlign: "0.08em",
                        marginRight: 10,
                      }}
                    >
                      {priceDisplay.symbol}
                    </span>
                    {priceDisplay.amount}
                  </>
                )}
                <small className={cn("font-sans text-[14px] font-normal tracking-normal", featured ? "text-white/60" : "text-serp-fg-3")}>
                  {isLoadingCard ? " / month" : plan.priceMonthly === null ? " / contact sales" : " / month"}
                </small>
              </h3>
              <div className={cn("px-3 py-2.5 border rounded-lg font-mono text-[13px]", featured ? "relative z-[1] border-white/10 bg-white/[0.06] text-white/[0.85]" : "border-serp-line text-serp-fg")}>
                {isLoadingCard
                  ? plan.credits
                  : plan.creditsMonthly < 0
                    ? "Unlimited credits"
                    : `${formatCredits(plan.creditsMonthly)} monthly credits`}
              </div>
              <p className={cn("text-[13px] leading-[1.55]", featured ? "relative z-[1] text-white/60" : "text-serp-fg-3")}>
                {isLoadingCard ? "Fetching the live catalog configuration." : plan.description || `${plan.name} plan`}
              </p>
              <div className={cn("grid grid-cols-1 gap-2 pt-1", featured && "relative z-[1]")}>
                {PLAN_SHARED_POINTS.map((point) => (
                  <div
                    key={`${plan.name}-${point}`}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3 py-2 text-[12px]",
                      featured
                        ? "border-white/10 bg-white/[0.05] text-white/82"
                        : "border-serp-line bg-white/70 text-serp-fg-2 dark:bg-serp-bg-3/40"
                    )}
                  >
                    <CheckIcon className={featured ? "text-[#86efac]" : "text-serp-blue"} />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
              <div className={cn("mt-auto pt-2", featured && "relative z-[2]")}>
                <a
                  href={isLoadingCard ? "#pricing" : plan.isEnterprise ? "/contact" : "/signup"}
                  className={featured
                    ? "relative z-[2] inline-flex items-center justify-center gap-2 w-full px-4.5 py-3 rounded-lg bg-white text-[#0b0b0e] text-[13.5px] font-medium transition-all hover:bg-[#f4f4f4]"
                    : btnGhost}
                >
                  {isLoadingCard ? "Get Started" : plan.isEnterprise ? "Contact sales" : `Choose ${plan.name}`}
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {freePlan && (
        <div className="mt-3.5 px-7 py-6 rounded-[14px] bg-[#0b0b0e] text-white border border-[#0b0b0e] grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-7 items-center">
          <h5 className="font-mono text-[11px] tracking-[0.18em] uppercase text-white/60 font-medium">
            // Free tier
          </h5>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2.5 list-none p-0 text-[13.5px] text-white/85">
            <li className="flex gap-2 items-center leading-[1.4]">
              <CheckIcon className="text-[#86efac]" />
              No paid commitment required
            </li>
            <li className="flex gap-2 items-center leading-[1.4]">
              <CheckIcon className="text-[#86efac]" />
              {freePlan.creditsMonthly > 0 ? `${formatCredits(freePlan.creditsMonthly)} monthly credits` : "Entry-level access"}
            </li>
            <li className="flex gap-2 items-center leading-[1.4]">
              <CheckIcon className="text-[#86efac]" />
              API key access with catalog-defined limits
            </li>
          </ul>
        </div>
      )}
    </section>
  )
}
