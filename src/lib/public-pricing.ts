export interface PublicPlan {
  id: string
  slug: string
  name: string
  description?: string
  creditsMonthly: number
  maxPagesPerCrawl: number
  concurrencyLimit: number
  rateLimitPerMin: number
  monitorsLimit: number
  schedulesLimit: number
  apiKeysLimit: number
  priceMonthly: number | null
  priceYearly: number | null
  currency: string
  billingCycle: string
  featureFlags: Record<string, boolean>
  sortOrder: number
  isFree: boolean
  isEnterprise: boolean
}

function normalizePlan(raw: any): PublicPlan {
  const slug = String(raw?.name ?? raw?.slug ?? "").toLowerCase()
  const priceMonthlyMinor = typeof raw?.price_monthly === "number" ? raw.price_monthly : null
  const priceYearlyMinor = typeof raw?.price_yearly === "number" ? raw.price_yearly : null

  return {
    id: String(raw?.id ?? ""),
    slug,
    name: String(raw?.display_name ?? raw?.name ?? slug),
    description: raw?.description || undefined,
    creditsMonthly: Number(raw?.credits_monthly ?? 0),
    maxPagesPerCrawl: Number(raw?.max_pages_per_crawl ?? 0),
    concurrencyLimit: Number(raw?.concurrency_limit ?? 0),
    rateLimitPerMin: Number(raw?.rate_limit_per_min ?? 0),
    monitorsLimit: Number(raw?.monitors_limit ?? 0),
    schedulesLimit: Number(raw?.schedules_limit ?? 0),
    apiKeysLimit: Number(raw?.api_keys_limit ?? 0),
    priceMonthly: priceMonthlyMinor === null ? null : priceMonthlyMinor / 100,
    priceYearly: priceYearlyMinor === null ? null : priceYearlyMinor / 100,
    currency: String(raw?.currency ?? "INR"),
    billingCycle: String(raw?.billing_cycle ?? "both"),
    featureFlags: raw?.feature_flags && typeof raw.feature_flags === "object" ? raw.feature_flags : {},
    sortOrder: Number(raw?.sort_order ?? 0),
    isFree: priceMonthlyMinor == null && Number(raw?.credits_monthly ?? 0) <= 0,
    isEnterprise: slug === "enterprise",
  }
}

export function normalizePublicPlans(raw: any): PublicPlan[] {
  const list = Array.isArray(raw) ? raw.map(normalizePlan) : []
  return list.sort((a, b) => a.sortOrder - b.sortOrder)
}

export function isVisibleMarketPlan(plan: PublicPlan): boolean {
  return plan.slug !== "enterprise"
}

export function isVisiblePaidMarketPlan(plan: PublicPlan): boolean {
  return !plan.isFree && plan.slug !== "enterprise"
}

function resolvePublicPlanBaseUrl(): string {
  return (
    process.env.API_BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.INTERNAL_API_URL ||
    "http://datablue-datablue-api-1:8000"
  ).replace(/\/$/, "")
}

export async function fetchPublicPlansServer(): Promise<PublicPlan[]> {
  try {
    const res = await fetch(`${resolvePublicPlanBaseUrl()}/v1/plans/public`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    return normalizePublicPlans(await res.json())
  } catch {
    return []
  }
}

export async function fetchPublicPlansClient(): Promise<PublicPlan[]> {
  try {
    const res = await fetch("/api/v1/plans/public", { cache: "no-store" })
    if (!res.ok) return []
    return normalizePublicPlans(await res.json())
  } catch {
    return []
  }
}

export function formatMoney(amount: number | null, currency = "INR"): string {
  if (amount === null) return "Custom"
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatMoneyParts(
  amount: number | null,
  currency = "INR"
): { symbol: string; amount: string; isCustom: boolean } {
  if (amount === null) {
    return { symbol: "", amount: "Custom", isCustom: true }
  }

  const parts = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).formatToParts(amount)

  const symbol = parts
    .filter((part) => part.type === "currency")
    .map((part) => part.value)
    .join("")

  const amountText = parts
    .filter((part) =>
      ["integer", "group", "decimal", "fraction"].includes(part.type)
    )
    .map((part) => part.value)
    .join("")

  return {
    symbol: symbol || currency,
    amount: amountText || String(amount),
    isCustom: false,
  }
}

export function formatCredits(value: number): string {
  if (value < 0) return "Unlimited"
  return value.toLocaleString()
}

export function yesNoFromFlag(value: boolean): string {
  return value ? "Yes" : "No"
}
