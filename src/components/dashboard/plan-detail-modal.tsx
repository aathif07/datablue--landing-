"use client"

import * as React from "react"
import { ArrowRight, Check, X } from "lucide-react"
import { useCurrency } from "@/lib/country-currency"
import type { Plan } from "@/lib/dashboard-api"
import { Chip } from "./primitives"
import { cn } from "@/lib/utils"

type Props = {
  plan: Plan | null
  cadence: "monthly" | "yearly"
  isCurrent: boolean
  busy: boolean
  onClose: () => void
  onBuy: (plan: Plan) => void
}

const FEATURE_LABELS: { key: string; label: string }[] = [
  { key: "scrape", label: "Scrape API" },
  { key: "crawl", label: "Crawl API" },
  { key: "search", label: "Search API" },
  { key: "map", label: "Map API" },
  { key: "extract", label: "AI extraction" },
  { key: "proxy", label: "Proxy routing" },
  { key: "export", label: "Export" },
  { key: "monitor", label: "Monitors" },
  { key: "webhook", label: "Webhooks" },
  { key: "llm_keys", label: "Custom LLM keys" },
  { key: "schedule", label: "Scheduled jobs" },
  { key: "scrapper_pool", label: "Data APIs (Google/YouTube/...)" },
  { key: "data_google", label: "Google Data APIs" },
  { key: "data_amazon", label: "Amazon Data APIs" },
]

function fmtLimit(n: number): string {
  if (n === -1) return "Unlimited"
  if (n === 0) return "—"
  return n.toLocaleString()
}

function fmtPrice(n: number, cadence: "monthly" | "yearly", currency: string): string {
  if (n === 0) return "Free"
  const sym = currency === "INR" ? "₹" : "$"
  const per = cadence === "monthly" ? "/mo" : "/yr"
  return `${sym}${n.toLocaleString()}${per}`
}

export function PlanDetailModal({ plan, cadence, isCurrent, busy, onClose, onBuy }: Props) {
  const { format: fmtCur, isINR } = useCurrency()

  React.useEffect(() => {
    if (!plan) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [plan, onClose])

  if (!plan) return null
  const price = cadence === "monthly" ? plan.priceMonthly : plan.priceYearly
  const yearlyMonthly = plan.priceYearly > 0 ? Math.round(plan.priceYearly / 12) : 0
  const yearlySavings = plan.priceMonthly > 0 && plan.priceYearly > 0
    ? Math.max(0, 100 - Math.round((plan.priceYearly / (plan.priceMonthly * 12)) * 100))
    : 0

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
    >
      <div
        className="absolute inset-0 bg-background/70 backdrop-blur-sm motion-safe:animate-[fade-in_0.15s_ease-out]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-card shadow-[0_24px_80px_rgba(0,0,0,0.25)] motion-safe:animate-[fade-in_0.2s_ease-out]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <h2 id="plan-detail-title" className="font-[family-name:var(--font-dot)] text-2xl text-foreground capitalize">
                {plan.name}
              </h2>
              {isCurrent && <Chip tone="solid">CURRENT</Chip>}
              {plan.trialDays > 0 && <Chip tone="accent">{plan.trialDays}-day trial</Chip>}
            </div>
            {plan.description && <p className="text-sm text-muted-foreground">{plan.description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-dot)] text-4xl text-foreground">
              {plan.isEnterprise ? "Custom" : (price === 0 ? "Free" : fmtCur(price, cadence))}
            </span>
            {!plan.isEnterprise && !plan.isFree && cadence === "yearly" && yearlyMonthly > 0 && (
              <span className="text-sm text-muted-foreground">≈ {fmtCur(yearlyMonthly, "monthly")}</span>
            )}
          </div>
          {!plan.isEnterprise && !plan.isFree && yearlySavings > 0 && cadence === "yearly" && (
            <p className="mt-1 text-xs text-accent">Save {yearlySavings}% vs monthly</p>
          )}
          <p className="mt-2 text-sm text-foreground">
            <span className="font-semibold">{plan.credits === -1 ? "Unlimited" : plan.credits.toLocaleString()}</span>
            <span className="text-muted-foreground"> credits / month</span>
          </p>
        </div>

        <div className="px-6 pb-2">
          <h3 className="font-[family-name:var(--font-dot)] text-base text-foreground mb-3">What's included</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
            {FEATURE_LABELS.filter((f) => plan.featureFlags[f.key] === true).map((f) => (
              <div key={f.key} className="flex items-center gap-2 text-sm text-foreground">
                <Check className="size-3.5 text-accent flex-shrink-0" />
                <span>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border mt-4">
          <h3 className="font-[family-name:var(--font-dot)] text-base text-foreground mb-3">Per-month limits</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm">
            <LimitRow label="Scrape" value={plan.scrapeLimit} />
            <LimitRow label="Crawl" value={plan.crawlLimit} />
            <LimitRow label="Search" value={plan.searchLimit} />
            <LimitRow label="Map" value={plan.mapLimit} />
            <LimitRow label="Extract" value={plan.extractLimit} />
            <LimitRow label="Data API" value={plan.dataApiLimit} />
            <LimitRow label="Monitors" value={plan.monitorsLimit} />
            <LimitRow label="Schedules" value={plan.schedulesLimit} />
            <LimitRow label="API Keys" value={plan.apiKeysLimit} />
            <LimitRow label="Concurrency" value={plan.concurrencyLimit} />
            <LimitRow label="Pages / crawl" value={plan.maxPagesPerCrawl} />
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-border bg-card/95 backdrop-blur px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60"
          >
            Close
          </button>
          {plan.isEnterprise ? (
            <a
              href="mailto:sales@datablue.dev?subject=Enterprise plan inquiry"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-medium text-background hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Contact sales <ArrowRight className="size-3.5" />
            </a>
          ) : isCurrent ? (
            <button
              type="button"
              disabled
              className="inline-flex h-10 items-center rounded-full bg-muted px-5 text-sm font-medium text-muted-foreground disabled:pointer-events-none"
            >
              Current plan
            </button>
          ) : plan.isFree ? (
            <button
              type="button"
              disabled
              className="inline-flex h-10 items-center rounded-full bg-muted px-5 text-sm font-medium text-muted-foreground disabled:pointer-events-none"
            >
              Default plan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onBuy(plan)}
              disabled={busy}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                busy ? "opacity-60 pointer-events-none" : "hover:opacity-85"
              )}
            >
              {busy ? "Starting..." : <>Buy Now <ArrowRight className="size-3.5" /></>}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function LimitRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-foreground">{value === -1 ? "∞" : value === 0 ? "—" : value.toLocaleString()}</span>
    </div>
  )
}
