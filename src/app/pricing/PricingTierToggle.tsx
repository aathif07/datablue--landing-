"use client"

import * as React from "react"

import type { PublicPlan } from "@/lib/public-pricing"
import { formatCredits, formatMoneyParts, isVisibleMarketPlan } from "@/lib/public-pricing"

type Billing = "monthly" | "yearly"

interface PricingTierToggleProps {
  plans: PublicPlan[]
}

export function PricingTierToggle({ plans }: PricingTierToggleProps) {
  const [billing, setBilling] = React.useState<Billing>("monthly")

  const visiblePlans = React.useMemo(
    () => plans.filter(isVisibleMarketPlan),
    [plans]
  )

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: 28,
          marginBottom: 4,
        }}
      >
        <div
          role="tablist"
          aria-label="Billing cycle"
          style={{
            display: "inline-flex",
            padding: 4,
            border: "1px solid var(--line)",
            borderRadius: 999,
            background: "var(--bg-2, #fafafa)",
            fontFamily: "var(--mono)",
            fontSize: 12,
            letterSpacing: ".08em",
            textTransform: "uppercase",
            gap: 2,
          }}
        >
          <button
            role="tab"
            aria-selected={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: billing === "monthly" ? "var(--blue, #1a3cff)" : "transparent",
              color: billing === "monthly" ? "#fff" : "var(--fg-2)",
              transition: "background .2s, color .2s",
              fontWeight: 600,
            }}
          >
            Monthly
          </button>
          <button
            role="tab"
            aria-selected={billing === "yearly"}
            onClick={() => setBilling("yearly")}
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: billing === "yearly" ? "var(--blue, #1a3cff)" : "transparent",
              color: billing === "yearly" ? "#fff" : "var(--fg-2)",
              transition: "background .2s, color .2s",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            Yearly
            <span
              style={{
                fontSize: 10,
                padding: "2px 6px",
                borderRadius: 4,
                background:
                  billing === "yearly" ? "rgba(255,255,255,.18)" : "var(--blue-soft, rgba(26,60,255,.1))",
                color: billing === "yearly" ? "#fff" : "var(--blue, #1a3cff)",
                letterSpacing: ".06em",
              }}
            >
              live
            </span>
          </button>
        </div>
      </div>

      <div className="price-grid reveal-stagger" data-testid="pricing-grid">
        {visiblePlans.map((plan, index) => {
          const price = billing === "monthly" ? plan.priceMonthly : plan.priceYearly
          const suffix = billing === "monthly" ? "/ month" : "/ month, billed yearly"
          const featured = plan.slug === "pro"
          const priceDisplay = formatMoneyParts(price, plan.currency)
          const featureLines = [
            `${formatCredits(plan.creditsMonthly)} credits / month`,
            `${plan.maxPagesPerCrawl.toLocaleString()} pages per crawl`,
            `${plan.concurrencyLimit.toLocaleString()} concurrent jobs`,
            `${plan.monitorsLimit < 0 ? "Unlimited" : plan.monitorsLimit.toLocaleString()} monitors`,
            `${plan.schedulesLimit < 0 ? "Unlimited" : plan.schedulesLimit.toLocaleString()} schedules`,
            `${plan.apiKeysLimit < 0 ? "Unlimited" : plan.apiKeysLimit.toLocaleString()} API keys`,
          ]

          return (
            <div
              key={plan.id}
              className={`price${featured ? " featured" : ""}`}
            >
              {featured && <div className="badge">live catalog</div>}
              <div className="name">{plan.name}</div>
              <h3
                key={`${plan.slug}-${billing}`}
                style={{
                  animation: "fadeInPrice .35s ease",
                }}
              >
                {priceDisplay.isCustom ? (
                  priceDisplay.amount
                ) : (
                  <>
                    <span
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
                <small>&nbsp;{price === null ? "contact sales" : suffix}</small>
              </h3>
              <div className="credits">
                {plan.creditsMonthly < 0
                  ? "Unlimited monthly credits"
                  : `${formatCredits(plan.creditsMonthly)} monthly credits`}
              </div>
              <p className="desc">{plan.description || `${plan.name} plan`}</p>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: featured ? "rgba(255,255,255,.85)" : "var(--fg-2)",
                }}
              >
                {featureLines.map((line) => (
                  <li
                    key={line}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                  >
                    <span
                      aria-hidden
                      style={{
                        flexShrink: 0,
                        width: 14,
                        height: 14,
                        marginTop: 3,
                        backgroundImage: featured
                          ? "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2386efac' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M3 8.5l3 3 7-7'/></svg>\")"
                          : "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%231a3cff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M3 8.5l3 3 7-7'/></svg>\")",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",
                      }}
                    />
                    {line}
                  </li>
                ))}
              </ul>
              <div className="pcta">
                <a
                  href={plan.isEnterprise ? "/contact" : "/signup"}
                  className={`btn btn-${featured ? "primary" : "ghost"}`}
                >
                  {plan.isEnterprise
                    ? "Contact sales"
                    : plan.isFree
                      ? "Start Free"
                      : `Choose ${plan.name}`}
                  {featured && !plan.isEnterprise && <span className="arrow">&nbsp;→</span>}
                </a>
              </div>
            </div>
          )
        })}
      </div>

      <style>{`
        @keyframes fadeInPrice {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  )
}
