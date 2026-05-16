import * as React from "react"
import type { Metadata } from "next"

import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { fetchPublicPlansServer, formatCredits, formatMoney, isVisibleMarketPlan, yesNoFromFlag } from "@/lib/public-pricing"

import { PricingTierToggle } from "./PricingTierToggle"
import { PricingFaq } from "./PricingFaq"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "Pricing — DataBlue",
  description:
    "Live DataBlue pricing, credits, limits, and plan capabilities from the active product catalog.",
}

export const dynamic = "force-dynamic"

const CORE_CAPABILITIES = [
  "Unified credits across scrape, crawl, search, map, and extract",
  "Structured JSON responses and job history",
  "SDKs and docs for production integrations",
  "Async jobs, polling, and webhook-ready workflows",
  "Admin-managed plans reflected directly on this page",
]

function planCellNumber(value: number): string {
  if (value < 0) return "Unlimited"
  return value.toLocaleString()
}

export default async function PricingPage() {
  const plans = await fetchPublicPlansServer()
  const marketPlans = plans.filter(isVisibleMarketPlan)
  const freePlan = plans.find((plan) => plan.isFree)
  const matrixPlans = marketPlans.length > 0 ? marketPlans : []
  const firstPaid = marketPlans.find((plan) => !plan.isFree)

  const matrixRows = [
    {
      label: "Monthly credits",
      value: (plan: (typeof matrixPlans)[number]) =>
        plan.creditsMonthly < 0 ? "Unlimited" : formatCredits(plan.creditsMonthly),
    },
    {
      label: "Max pages / crawl",
      value: (plan: (typeof matrixPlans)[number]) => planCellNumber(plan.maxPagesPerCrawl),
    },
    {
      label: "Concurrency",
      value: (plan: (typeof matrixPlans)[number]) => planCellNumber(plan.concurrencyLimit),
    },
    {
      label: "Monitors",
      value: (plan: (typeof matrixPlans)[number]) => planCellNumber(plan.monitorsLimit),
    },
    {
      label: "Schedules",
      value: (plan: (typeof matrixPlans)[number]) => planCellNumber(plan.schedulesLimit),
    },
    {
      label: "API keys",
      value: (plan: (typeof matrixPlans)[number]) => planCellNumber(plan.apiKeysLimit),
    },
    {
      label: "Scrape",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.scrape === true),
    },
    {
      label: "Crawl",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.crawl === true),
    },
    {
      label: "Search",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.search === true),
    },
    {
      label: "Map",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.map === true),
    },
    {
      label: "Extract",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.extract === true),
    },
    {
      label: "Webhooks",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.webhook === true),
    },
    {
      label: "Schedules enabled",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.schedule === true),
    },
    {
      label: "LLM keys",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.llm_keys === true),
    },
    {
      label: "Google data APIs",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.data_google === true),
    },
    {
      label: "Amazon data APIs",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.data_amazon === true),
    },
    {
      label: "Scraper pool",
      value: (plan: (typeof matrixPlans)[number]) => yesNoFromFlag(plan.featureFlags.scrapper_pool === true),
    },
  ]

  return (
    <>
      <Navbar />
      <SerpRevealMount />
      <main style={{ paddingTop: 88, paddingBottom: 80 }}>
        <section className="full" style={{ paddingTop: 24, paddingBottom: 8 }}>
          <div className="eyebrow reveal" style={{ textAlign: "center" }}>
            <span className="label">// Pricing</span>
            <h2 className="dotfont">
              Live pricing from the
              <br />
              <span className="blue">active plan catalog</span>.
            </h2>
            <p>
              {firstPaid
                ? `Plans start at ${formatMoney(firstPaid.priceMonthly, firstPaid.currency)} / month.`
                : "Current plans, credits, and feature access — all from the same catalog used by billing."}
              {" "}
              {freePlan
                ? `Free access is currently ${freePlan.creditsMonthly > 0 ? `${formatCredits(freePlan.creditsMonthly)} monthly credits.` : "available without a paid commitment."}`
                : "No stale screenshots or hardcoded tiers."}
            </p>
          </div>
        </section>

        <section className="pricing full" style={{ paddingTop: 8 }}>
          <PricingTierToggle plans={plans} />

          <div className="all-included">
            <h5>// Platform foundations</h5>
            <ul>
              {CORE_CAPABILITIES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="full" style={{ marginTop: 72 }}>
          <div className="eyebrow reveal" style={{ textAlign: "center" }}>
            <span className="label">// Compare</span>
            <h2 className="dotfont">
              The live <span className="blue">plan matrix</span>.
            </h2>
            <p>Credits, limits, and feature flags from the same source your admin panel controls.</p>
          </div>

          <div
            style={{
              marginTop: 36,
              border: "1px solid var(--line)",
              borderRadius: 14,
              background: "var(--bg, #fff)",
              overflowX: "auto",
            }}
          >
            <table className="ct" style={{ minWidth: Math.max(760, 220 + matrixPlans.length * 140) }}>
              <thead>
                <tr>
                  <th style={{ width: "28%" }}>Feature</th>
                  {matrixPlans.map((plan) => (
                    <th key={plan.id}>{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixRows.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    {matrixPlans.map((plan) => (
                      <td key={`${plan.id}-${row.label}`}>{row.value(plan)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="full" style={{ marginTop: 72 }}>
          <div className="eyebrow reveal" style={{ textAlign: "center" }}>
            <span className="label">// Credit model</span>
            <h2 className="dotfont">
              One catalog. <span className="blue">One source of truth.</span>
            </h2>
            <p>Plan prices and limits on this page now follow the same active plan data used by signup, billing, and admin.</p>
          </div>
        </section>

        <PricingFaq />
      </main>
      <SerpFooter />
    </>
  )
}
