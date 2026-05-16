export type Me = {
  name: string
  email: string
  role: string
  plan: string
}

export type Quota = {
  plan: string
  used: number
  included: number
  bytesProcessed: number
  pagesScraped: number
  perOperation: Record<string, { used: number; limit: number }>
}

export type Stats = {
  pages: number
  successRate: number
  avgResponseSec: number
  credits: number
  totalJobs: number
  jobsPerDay: { date: string; count: number }[]
}

export type HistoryPoint = { date: string; pages: number }

export type Job = {
  id: string
  endpoint: "scrape" | "crawl" | "search" | "map"
  url: string
  status: "success" | "failed" | "running" | "queued" | "cancelled"
  createdAt: string
  durationMs?: number
  credits?: number
  totalPages?: number
  completedPages?: number
  error?: string
}

export type ApiKey = { id: string; name: string; prefix: string; createdAt: string; lastUsed?: string }

export type Plan = {
  id: string
  slug: string
  name: string
  description?: string
  priceMonthly: number
  priceYearly: number
  credits: number
  currency: string
  scrapeLimit: number
  crawlLimit: number
  searchLimit: number
  mapLimit: number
  extractLimit: number
  monitorLimit: number
  dataApiLimit: number
  concurrencyLimit: number
  rateLimitPerMin: number
  maxPagesPerCrawl: number
  apiKeysLimit: number
  monitorsLimit: number
  schedulesLimit: number
  trialDays: number
  featureFlags: Record<string, boolean>
  isCurrent?: boolean
  isEnterprise?: boolean
  isFree?: boolean
}

export type BillingProfile = {
  id: string
  userId: string
  planId?: string
  planSlug: string
  planName?: string
  planDisplayName?: string
  status: "ACTIVE" | "TRIALING" | "PAST_DUE" | "CANCELLED" | "CREATED" | "FREE"
  periodLabel: string
  totalJobs: number
  successRate: number
  amount?: number
  amountMinor?: number
  currency?: string
  billingCycle?: "monthly" | "yearly"
  nextBillingDate?: string
  currentPeriodStart?: string
  currentPeriodEnd?: string
  cancelAtPeriodEnd: boolean
  cancelledAt?: string
  trialEndsAt?: string
  createdAt?: string
  updatedAt?: string
  razorpaySubscriptionId?: string
  razorpayCustomerId?: string
}

export type Subscription = BillingProfile

export type BillingIdentityProfile = {
  id?: string
  userId: string
  fullName?: string
  companyName?: string
  billingEmail?: string
  phone?: string
  taxId?: string
  taxType?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  countryCode?: string
  notes?: string
  createdAt?: string
  updatedAt?: string
}

export type BillingIdentityInput = Omit<BillingIdentityProfile, "id" | "userId" | "createdAt" | "updatedAt">

export type CreditPack = {
  id: string
  name: string
  displayName: string
  credits: number
  priceMinor: number
  price: number
  currency: string
  isActive: boolean
  sortOrder: number
}

export type CreditPackCheckout = {
  purchaseId: string
  packId: string
  razorpayOrderId: string
  razorpayKeyId: string
  amountMinor: number
  amount: number
  currency: string
}

export type LlmKey = { id: string; provider: string; model: string; isDefault: boolean }

const BASE = "/api/v1"

async function rawGet(path: string): Promise<any> {
  try {
    const res = await fetch(`${BASE}${path}`, { cache: "no-store", credentials: "include" })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`, { cache: "no-store", credentials: "include" })
    if (!res.ok) return fallback
    return (await res.json()) as T
  } catch {
    return fallback
  }
}

export async function getMe(): Promise<Me> {
  const raw = await rawGet("/auth/me")
  if (!raw) {
    return { name: "", email: "", role: "user", plan: "free" }
  }
  return {
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    role: String(raw.role ?? "user"),
    plan: String(raw.plan ?? "free"),
  }
}

export async function getQuota(): Promise<Quota> {
  const raw = await rawGet("/usage/quota")
  if (!raw) {
    return { plan: "free", used: 0, included: 0, perOperation: {} }
  }
  const perOperation: Record<string, { used: number; limit: number }> = {}
  const ops = raw.operations || {}
  for (const k of Object.keys(ops)) {
    const o = ops[k] || {}
    perOperation[k] = { used: Number(o.used ?? 0), limit: Number(o.limit ?? 0) }
  }
  const credits = raw.credits || {}
  return {
    plan: raw.plan || "free",
    used: Number(credits.subscription_used ?? 0),
    included: Number(credits.subscription_limit ?? 0),
    bytesProcessed: Number(raw.total_bytes_processed ?? 0),
    pagesScraped: Number(raw.total_pages_scraped ?? 0),
    perOperation,
  }
}

export async function getStats(): Promise<Stats> {
  const raw = await rawGet("/usage/stats")
  if (!raw) {
    return { pages: 0, successRate: 0, avgResponseSec: 0, credits: 0 }
  }
  return {
    pages: Number(raw.total_pages_scraped ?? 0),
    successRate: Number(raw.success_rate ?? 0),
    avgResponseSec: Number(raw.avg_duration_seconds ?? 0),
    credits: Number(raw.credits_used ?? raw.credits ?? 0),
    totalJobs: Number(raw.total_jobs ?? 0),
    jobsPerDay: Array.isArray(raw.jobs_per_day)
      ? raw.jobs_per_day.map((x: any) => ({
          date: String(x?.date ?? "").slice(0, 10),
          count: Number(x?.count ?? 0),
        }))
      : [],
  }
}

const MOCK_PATTERN = [
  18, 32, 45, 28, 52, 67, 41, 38, 24, 19, 35, 58, 71, 49, 33, 27,
  42, 64, 89, 76, 54, 38, 45, 62, 81, 95, 73, 58, 47, 92,
]

type MockSeed = Pick<Job, "endpoint" | "url" | "status"> & { minutesAgo: number; durationMs: number; credits: number }
const MOCK_SEEDS: MockSeed[] = [
  { endpoint: "scrape", url: "https://stripe.com/pricing", status: "success", minutesAgo: 4, durationMs: 1240, credits: 1 },
  { endpoint: "search", url: "best vector databases 2026", status: "success", minutesAgo: 18, durationMs: 920, credits: 2 },
  { endpoint: "crawl", url: "https://docs.anthropic.com/", status: "running", minutesAgo: 26, durationMs: 0, credits: 0 },
  { endpoint: "scrape", url: "https://news.ycombinator.com/", status: "success", minutesAgo: 51, durationMs: 1430, credits: 1 },
  { endpoint: "map", url: "https://vercel.com/", status: "success", minutesAgo: 92, durationMs: 2210, credits: 3 },
  { endpoint: "scrape", url: "https://www.producthunt.com/", status: "failed", minutesAgo: 140, durationMs: 8120, credits: 1 },
  { endpoint: "search", url: "open-source react table libraries", status: "success", minutesAgo: 200, durationMs: 1090, credits: 2 },
  { endpoint: "scrape", url: "https://github.com/anthropics", status: "success", minutesAgo: 240, durationMs: 1310, credits: 1 },
  { endpoint: "crawl", url: "https://nextjs.org/docs", status: "success", minutesAgo: 305, durationMs: 18420, credits: 12 },
  { endpoint: "search", url: "edge runtime cold start benchmarks", status: "success", minutesAgo: 380, durationMs: 880, credits: 2 },
  { endpoint: "map", url: "https://tailwindcss.com/", status: "success", minutesAgo: 460, durationMs: 1990, credits: 3 },
  { endpoint: "scrape", url: "https://huggingface.co/models", status: "success", minutesAgo: 520, durationMs: 1640, credits: 1 },
  { endpoint: "scrape", url: "https://openai.com/pricing", status: "queued", minutesAgo: 540, durationMs: 0, credits: 0 },
  { endpoint: "search", url: "rust async runtimes 2026", status: "success", minutesAgo: 610, durationMs: 1010, credits: 2 },
  { endpoint: "crawl", url: "https://docs.vercel.com", status: "success", minutesAgo: 690, durationMs: 22150, credits: 14 },
  { endpoint: "scrape", url: "https://shopify.com/blog", status: "failed", minutesAgo: 720, durationMs: 6450, credits: 1 },
  { endpoint: "map", url: "https://supabase.com/", status: "success", minutesAgo: 800, durationMs: 1740, credits: 3 },
  { endpoint: "scrape", url: "https://cal.com/pricing", status: "success", minutesAgo: 880, durationMs: 1280, credits: 1 },
  { endpoint: "search", url: "best monorepo tools turborepo nx", status: "success", minutesAgo: 940, durationMs: 950, credits: 2 },
  { endpoint: "scrape", url: "https://linear.app/changelog", status: "success", minutesAgo: 1020, durationMs: 1390, credits: 1 },
  { endpoint: "crawl", url: "https://platform.openai.com/docs", status: "running", minutesAgo: 1100, durationMs: 0, credits: 0 },
  { endpoint: "scrape", url: "https://www.figma.com/community", status: "success", minutesAgo: 1180, durationMs: 1520, credits: 1 },
  { endpoint: "map", url: "https://posthog.com/", status: "success", minutesAgo: 1260, durationMs: 2080, credits: 3 },
  { endpoint: "search", url: "kubernetes operator patterns 2026", status: "success", minutesAgo: 1340, durationMs: 1130, credits: 2 },
  { endpoint: "scrape", url: "https://anthropic.com/research", status: "success", minutesAgo: 1420, durationMs: 1290, credits: 1 },
  { endpoint: "crawl", url: "https://docs.stripe.com/", status: "failed", minutesAgo: 1500, durationMs: 9740, credits: 8 },
  { endpoint: "scrape", url: "https://news.ycombinator.com/best", status: "success", minutesAgo: 1580, durationMs: 1410, credits: 1 },
  { endpoint: "search", url: "wasm component model status", status: "success", minutesAgo: 1660, durationMs: 970, credits: 2 },
  { endpoint: "map", url: "https://railway.app/", status: "success", minutesAgo: 1740, durationMs: 1860, credits: 3 },
  { endpoint: "scrape", url: "https://www.notion.so/pricing", status: "success", minutesAgo: 1820, durationMs: 1340, credits: 1 },
  { endpoint: "crawl", url: "https://kit.svelte.dev/docs", status: "success", minutesAgo: 1900, durationMs: 19880, credits: 13 },
  { endpoint: "search", url: "react server components patterns", status: "success", minutesAgo: 1980, durationMs: 1050, credits: 2 },
  { endpoint: "scrape", url: "https://www.cloudflare.com/", status: "success", minutesAgo: 2060, durationMs: 1180, credits: 1 },
  { endpoint: "map", url: "https://railway.app/changelog", status: "success", minutesAgo: 2140, durationMs: 1990, credits: 3 },
  { endpoint: "scrape", url: "https://buildwith.fly.io/", status: "queued", minutesAgo: 2220, durationMs: 0, credits: 0 },
]

const MOCK_JOBS: Job[] = MOCK_SEEDS.map((s, i) => ({
  id: `mock-${i}`,
  endpoint: s.endpoint,
  url: s.url,
  status: s.status,
  createdAt: new Date(Date.now() - 1000 * 60 * s.minutesAgo).toISOString(),
  durationMs: s.durationMs,
  credits: s.credits,
}))

export async function getHistory(): Promise<{ points: HistoryPoint[]; jobs: Job[] }> {
  const raw = await rawGet("/usage/history?per_page=50")
  const rawJobs: any[] = Array.isArray(raw?.jobs) ? raw.jobs : []
  const jobs: Job[] = rawJobs.map(normalizeJobRow)
  const byDay: Record<string, number> = {}
  for (const j of jobs) {
    const day = (j.createdAt || "").slice(5, 10)
    if (!day) continue
    byDay[day] = (byDay[day] ?? 0) + 1
  }
  const points: HistoryPoint[] = Object.keys(byDay).sort().map((date) => ({
    date,
    pages: byDay[date],
  }))
  return { points, jobs }
}

function parseConfigString(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  if (typeof raw === "object") return raw as Record<string, unknown>
  if (typeof raw !== "string") return {}
  try { return JSON.parse(raw) } catch {}
  try {
    return JSON.parse(
      raw
        .replace(/'/g, '"')
        .replace(/\bNone\b/g, "null")
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false")
    )
  } catch {}
  const m = raw.match(/['"]?url['"]?\s*[:=]\s*['"]([^'"]+)['"]/)
  if (m) return { url: m[1] }
  const q = raw.match(/['"]?query['"]?\s*[:=]\s*['"]([^'"]+)['"]/)
  if (q) return { query: q[1] }
  return {}
}

function normalizeStatus(s: unknown): Job["status"] {
  const v = String(s ?? "").toLowerCase()
  if (v === "completed" || v === "success" || v === "finished" || v === "done") return "success"
  if (v === "pending" || v === "queued") return "queued"
  if (v === "running" || v === "in_progress") return "running"
  if (v === "cancelled" || v === "canceled") return "cancelled"
  return "failed"
}

function normalizeEndpoint(row: any): Job["endpoint"] {
  const v = String(row?.endpoint ?? row?.type ?? "").toLowerCase()
  if (v === "scrape" || v === "crawl" || v === "search" || v === "map") return v
  return "scrape"
}

function normalizeJobRow(j: any): Job {
  const cfg = parseConfigString(j?.config)
  const url =
    (typeof j?.url === "string" && j.url) ||
    (typeof j?.target_url === "string" && j.target_url) ||
    (typeof cfg?.url === "string" && (cfg as any).url) ||
    (typeof cfg?.query === "string" && (cfg as any).query) ||
    ""
  let durationMs: number | undefined
  if (typeof j?.duration_ms === "number") durationMs = j.duration_ms
  else if (typeof j?.duration_seconds === "number" && j.duration_seconds > 0)
    durationMs = Math.round(j.duration_seconds * 1000)
  else if (typeof j?.durationMs === "number") durationMs = j.durationMs
  const credits =
    typeof j?.credits_used === "number" ? j.credits_used :
    typeof j?.credits === "number" ? j.credits :
    undefined
  const createdAt = String(
    j?.created_at ?? j?.createdAt ?? j?.started_at ?? j?.completed_at ?? ""
  )
  return {
    id: String(j?.id ?? j?.job_id ?? ""),
    endpoint: normalizeEndpoint(j),
    url: String(url),
    status: normalizeStatus(j?.status),
    createdAt,
    durationMs,
    credits,
    totalPages: typeof j?.total_pages === "number" ? j.total_pages : undefined,
    completedPages: typeof j?.completed_pages === "number" ? j.completed_pages : undefined,
    error: typeof j?.error === "string" && j.error ? j.error : undefined,
  }
}

export type JobsPage = { jobs: Job[]; total: number; page: number; perPage: number }

export type LinkRecord = { url: string; text: string; type: "internal" | "external" }
export type LogLine = { ts: string; level: "info" | "warn" | "error"; message: string }
export type JobMeta = {
  finalUrl?: string
  statusCode?: number
  responseMs?: number
  contentType?: string
  contentLength?: number
  userAgent?: string
  robotsRespected?: boolean
  requestHeaders?: Record<string, string>
  responseHeaders?: Record<string, string>
}

export type JobDetail = Job & {
  markdown?: string
  html?: string
  rawHtml?: string
  json: unknown
  links?: LinkRecord[]
  screenshotUrl?: string
  metadata?: JobMeta
  logs?: LogLine[]
}

export async function getJobsPage(opts: {
  page: number
  perPage: number
  endpoint?: "all" | Job["endpoint"]
  query?: string
}): Promise<JobsPage> {
  const { page, perPage, endpoint = "all", query = "" } = opts
  const q = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })
  if (endpoint !== "all") q.set("type", endpoint)
  if (query) q.set("search", query)
  const raw = await rawGet(`/usage/history?${q.toString()}`)
  const rawJobs: any[] = Array.isArray(raw?.jobs) ? raw.jobs : []
  const jobs: Job[] = rawJobs.map(normalizeJobRow)
  return {
    jobs,
    total: Number(raw?.total ?? jobs.length),
    page: Number(raw?.page ?? page),
    perPage: Number(raw?.per_page ?? perPage),
  }
}

export async function getApiKeys(): Promise<{ keys: ApiKey[] }> {
  const raw = await rawGet("/auth/api-keys")
  const list = Array.isArray(raw) ? raw : raw?.keys ?? []
  const keys: ApiKey[] = list.map((k: any) => ({
    id: String(k.id ?? ""),
    name: String(k.name ?? ""),
    prefix: String(k.prefix ?? k.key_prefix ?? ""),
    createdAt: String(k.created_at ?? k.createdAt ?? ""),
    lastUsed: k.last_used_at ?? k.lastUsed ?? undefined,
  }))
  return { keys }
}

export async function getPlans(): Promise<Plan[]> {
  console.log("Fetching live plans from /plans/available...");
  const raw = await rawGet("/plans/available")
  console.log("Raw plans response:", raw);
  const list: any[] = Array.isArray(raw) ? raw : []
  return list.map((p: any) => ({
    id: String(p.id ?? ""),
    slug: String(p.slug ?? p.name ?? "").toLowerCase(),
    name: String(p.display_name ?? p.name ?? ""),
    description: p.description || undefined,
    priceMonthly: Number(p.price_monthly ?? 0) / 100,
    priceYearly: Number(p.price_yearly ?? 0) / 100,
    credits: Number(p.credits_monthly ?? p.credits ?? 0),
    currency: String(p.currency ?? "INR"),
    scrapeLimit: Number(p.scrape_limit ?? 0),
    crawlLimit: Number(p.crawl_limit ?? 0),
    searchLimit: Number(p.search_limit ?? 0),
    mapLimit: Number(p.map_limit ?? 0),
    extractLimit: Number(p.extract_limit ?? 0),
    monitorLimit: Number(p.monitor_limit ?? 0),
    dataApiLimit: Number(p.data_api_limit ?? 0),
    concurrencyLimit: Number(p.concurrency_limit ?? 0),
    rateLimitPerMin: Number(p.rate_limit_per_min ?? 0),
    maxPagesPerCrawl: Number(p.max_pages_per_crawl ?? 0),
    apiKeysLimit: Number(p.api_keys_limit ?? 0),
    monitorsLimit: Number(p.monitors_limit ?? 0),
    schedulesLimit: Number(p.schedules_limit ?? 0),
    trialDays: Number(p.trial_days ?? 0),
    featureFlags: (p.feature_flags && typeof p.feature_flags === "object") ? p.feature_flags : {},
    isCurrent: Boolean(p.is_current),
    isEnterprise: String(p.slug ?? p.name ?? "").toLowerCase() === "enterprise",
    isFree: !p.price_monthly,
  }))
}

export async function getSubscription(): Promise<Subscription> {
  const raw = await rawGet("/billing/subscription")
  if (!raw) {
    return {
      id: "",
      userId: "",
      planSlug: "free",
      status: "FREE",
      periodLabel: "",
      totalJobs: 0,
      successRate: 0,
      cancelAtPeriodEnd: false,
    }
  }
  const currentPeriodEnd = raw.current_period_end || raw.currentPeriodEnd
  const currentPeriodStart = raw.current_period_start || raw.currentPeriodStart
  const amountMinor = typeof raw.amount === "number" ? Number(raw.amount) : undefined
  return {
    id: String(raw.id ?? ""),
    userId: String(raw.user_id ?? raw.userId ?? ""),
    planId: raw.plan_id ? String(raw.plan_id) : raw.planId ? String(raw.planId) : undefined,
    planSlug: raw.plan_name || raw.plan_slug || raw.planSlug || raw.plan || "free",
    planName: raw.plan_name || raw.planName || undefined,
    planDisplayName: raw.plan_display_name || raw.planDisplayName,
    status: (raw.status || "ACTIVE").toUpperCase() as Subscription["status"],
    periodLabel: raw.period_label || raw.periodLabel || "",
    totalJobs: Number(raw.total_jobs ?? raw.totalJobs ?? 0),
    successRate: Number(raw.success_rate ?? raw.successRate ?? 0),
    amount: amountMinor !== undefined ? amountMinor / 100 : undefined,
    amountMinor,
    currency: raw.currency,
    billingCycle: raw.billing_cycle || raw.billingCycle,
    nextBillingDate: raw.next_billing_date || raw.nextBillingDate || currentPeriodEnd,
    currentPeriodStart,
    currentPeriodEnd,
    cancelAtPeriodEnd: Boolean(raw.cancel_at_period_end ?? raw.cancelAtPeriodEnd),
    cancelledAt: raw.cancelled_at || raw.cancelledAt || undefined,
    trialEndsAt: raw.trial_end_at || raw.trialEndsAt || undefined,
    createdAt: raw.created_at || raw.createdAt || undefined,
    updatedAt: raw.updated_at || raw.updatedAt || undefined,
    razorpaySubscriptionId: raw.razorpay_subscription_id || raw.razorpaySubscriptionId || undefined,
    razorpayCustomerId: raw.razorpay_customer_id || raw.razorpayCustomerId || undefined,
  }
}

export async function getLlmKeys(): Promise<LlmKey[]> {
  const raw = await rawGet("/settings/llm-keys")
  const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.keys) ? raw.keys : []
  return list.map((k: any) => ({
    id: String(k.id ?? ""),
    provider: String(k.provider ?? ""),
    model: String(k.model ?? ""),
    isDefault: Boolean(k.is_default ?? k.isDefault),
  }))
}

export function buildMockDetail(job: Job): JobDetail {
  const detail: JobDetail = { ...job, json: {} }
  const host = job.url.startsWith("http") ? new URL(job.url).hostname : job.url
  const finalUrl = job.url.startsWith("http") ? job.url : undefined
  detail.metadata = {
    finalUrl,
    statusCode: job.status === "failed" ? 500 : job.status === "running" || job.status === "queued" ? undefined : 200,
    responseMs: job.durationMs,
    contentType: job.endpoint === "search" ? "application/json" : "text/html; charset=utf-8",
    contentLength: 24_881,
    userAgent: "DataBlueBot/1.0 (+https://datablue.dev/bot)",
    robotsRespected: job.endpoint === "crawl" ? true : undefined,
    requestHeaders: {
      "User-Agent": "DataBlueBot/1.0",
      "Accept": "text/html,application/xhtml+xml",
      "Accept-Language": "en-US,en;q=0.9",
    },
    responseHeaders: {
      "Content-Type": detail.metadata?.contentType ?? "text/html",
      "Server": "cloudflare",
      "X-Robots-Tag": "all",
      "Cache-Control": "public, max-age=300",
    },
  }
  if (job.status === "failed") {
    detail.json = { error: "Request failed", statusCode: 500, attempts: 3 }
    detail.logs = [
      { ts: job.createdAt, level: "info", message: `Starting ${job.endpoint} for ${job.url}` },
      { ts: job.createdAt, level: "warn", message: "Upstream timeout, retrying (1/3)" },
      { ts: job.createdAt, level: "warn", message: "Upstream timeout, retrying (2/3)" },
      { ts: job.createdAt, level: "error", message: "Failed after 3 attempts" },
    ]
    return detail
  }
  if (job.endpoint === "search") {
    detail.json = {
      query: job.url,
      count: 6,
      results: Array.from({ length: 6 }, (_, i) => ({
        title: `Result ${i + 1} for ${job.url}`,
        url: `https://example.com/result-${i + 1}`,
        snippet: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      })),
    }
    detail.markdown = `# Results for "${job.url}"\n\n` +
      Array.from({ length: 6 }, (_, i) => `${i + 1}. **Result ${i + 1}** — example.com/result-${i + 1}\n   _Lorem ipsum dolor sit amet._`).join("\n\n")
    return detail
  }
  detail.markdown = `# ${host}\n\n## Overview\n\nClean structured content extracted from \`${job.url}\`.\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\n## Sections\n\n- Pricing\n- Features\n- Customers\n- Documentation\n\n### Sample\n\n\`\`\`\nfetch("${job.url}")\n  .then(r => r.text())\n\`\`\`\n\n> Pull quote from the page.\n\n[Open original →](${job.url})`
  detail.html = `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <title>${host}</title>\n  </head>\n  <body>\n    <header><h1>${host}</h1></header>\n    <main>\n      <section>\n        <h2>Overview</h2>\n        <p>Clean structured content extracted from <code>${job.url}</code>.</p>\n      </section>\n      <ul>\n        <li>Pricing</li>\n        <li>Features</li>\n        <li>Customers</li>\n      </ul>\n    </main>\n  </body>\n</html>`
  if (job.endpoint === "crawl") detail.rawHtml = detail.html
  detail.json = {
    url: job.url,
    title: host,
    description: `Snapshot of ${host} captured by DataBlue.`,
    headings: ["Overview", "Sections", "Sample"],
    wordCount: 312,
  }
  detail.links = [
    { url: `${finalUrl ?? "https://example.com"}/pricing`, text: "Pricing", type: "internal" },
    { url: `${finalUrl ?? "https://example.com"}/features`, text: "Features", type: "internal" },
    { url: `${finalUrl ?? "https://example.com"}/docs`, text: "Documentation", type: "internal" },
    { url: "https://twitter.com/datablue", text: "Twitter", type: "external" },
    { url: "https://github.com/datablue", text: "GitHub", type: "external" },
    { url: "https://news.ycombinator.com", text: "Hacker News", type: "external" },
  ]
  detail.screenshotUrl = `https://placehold.co/1280x800?text=${encodeURIComponent(host)}`
  if (job.endpoint === "crawl") {
    detail.logs = Array.from({ length: 12 }, (_, i) => ({
      ts: job.createdAt,
      level: i === 4 ? "warn" : i === 9 ? "error" : "info",
      message:
        i === 4
          ? `Slow response (${(800 + i * 60).toFixed(0)}ms) on /page-${i}`
          : i === 9
          ? `404 on /page-${i}, skipping`
          : `Fetched /page-${i} (${(120 + i * 17)}ms)`,
    }))
  }
  return detail
}

export async function getJob(id: string, hintType?: Job["endpoint"]): Promise<JobDetail | null> {
  const types: Job["endpoint"][] = hintType ? [hintType] : ["scrape", "crawl", "search", "map"]
  for (const t of types) {
    try {
      const res = await fetch(`${BASE}/${t}/${encodeURIComponent(id)}`, {
        cache: "no-store",
        credentials: "include",
      })
      if (!res.ok) continue
      const raw = await res.json()
      return adaptJobDetail(id, t, raw)
    } catch {
      continue
    }
  }
  return null
}

function normalizeScreenshot(v: unknown): string | undefined {
  if (typeof v !== "string" || !v) return undefined
  if (v.startsWith("data:") || v.startsWith("http://") || v.startsWith("https://") || v.startsWith("/")) return v
  return `data:image/png;base64,${v}`
}

function adaptJobDetail(id: string, endpoint: Job["endpoint"], raw: any): JobDetail {
  const base: Job = {
    id,
    endpoint,
    url: String(raw?.url ?? raw?.metadata?.url ?? raw?.target_url ?? ""),
    status: (raw?.status ?? "success") as Job["status"],
    createdAt: String(raw?.created_at ?? raw?.createdAt ?? new Date().toISOString()),
    durationMs: raw?.duration_ms ?? raw?.durationMs,
    credits: raw?.credits_used ?? raw?.credits,
  }
  const first = Array.isArray(raw?.data) ? raw.data[0] : raw?.data ?? raw
  const detail: JobDetail = {
    ...base,
    markdown: first?.markdown ?? raw?.markdown,
    html: first?.html ?? raw?.html,
    rawHtml: first?.raw_html ?? raw?.raw_html,
    json: raw,
    links: Array.isArray(first?.links)
      ? first.links.map((l: any) => ({
          url: String(l.url ?? l.href ?? l),
          text: String(l.text ?? l.title ?? ""),
          type: (l.type ?? (String(l.url ?? l.href ?? "").startsWith("/") ? "internal" : "external")) as "internal" | "external",
        }))
      : undefined,
    screenshotUrl: normalizeScreenshot(first?.screenshot ?? raw?.screenshot),
    metadata: {
      finalUrl: first?.metadata?.final_url ?? raw?.final_url,
      statusCode: first?.metadata?.status_code ?? raw?.status_code,
      responseMs: first?.metadata?.response_ms ?? raw?.response_ms,
      contentType: first?.metadata?.content_type ?? raw?.content_type,
      contentLength: first?.metadata?.content_length ?? raw?.content_length,
      userAgent: first?.metadata?.user_agent ?? raw?.user_agent,
      robotsRespected: first?.metadata?.robots_respected ?? raw?.robots_respected,
      requestHeaders: first?.metadata?.request_headers ?? raw?.request_headers,
      responseHeaders: first?.metadata?.response_headers ?? raw?.response_headers,
    },
  }
  return detail
}

export class ApiError extends Error {
  status: number
  detail: unknown
  constructor(status: number, message: string, detail?: unknown) {
    super(message)
    this.status = status
    this.detail = detail
  }
}

async function parseError(res: Response): Promise<ApiError> {
  let detail: unknown = undefined
  let message = `Request failed (${res.status})`
  try {
    const data = await res.json()
    detail = data
    if (typeof data?.detail === "string") message = data.detail
    else if (Array.isArray(data?.detail) && data.detail[0]?.msg) message = data.detail[0].msg
    else if (typeof data?.message === "string") message = data.message
  } catch {}
  if (res.status === 429 && typeof detail === "object" && detail !== null) {
    const hdr = res.headers.get("Retry-After")
    const sec = hdr ? parseInt(hdr, 10) : NaN
    if (!isNaN(sec) && sec > 0) (detail as any).retry_after = sec
  }
  if (res.status === 401 && typeof window !== "undefined") {
    try { window.dispatchEvent(new Event("datablue-profile-invalidated")) } catch {}
    // Hard redirect to sign-in with ?next= so user returns to where they were.
    const path = window.location.pathname + window.location.search
    const isAuthRoute = path === "/login" || path === "/signin" || path.startsWith("/auth")
    if (!isAuthRoute) {
      const next = encodeURIComponent(path || "/overview")
      window.location.replace(`/signin?expired=1&next=${next}`)
    }
  }
  return new ApiError(res.status, message, detail)
}

export async function rawPost<T = any>(
  path: string,
  body: unknown,
  opts?: { signal?: AbortSignal }
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: opts?.signal,
  })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function rawPut<T = any>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function rawPatch<T = any>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(text || `PATCH ${path} failed`)
  }
  return (await res.json()) as T
}

export async function rawDelete<T = any>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    credentials: "include",
  })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function postJson<T>(path: string, body: unknown, _fallback?: T): Promise<T> {
  return rawPost<T>(path, body)
}

// Auth writes
export async function logoutBackend(): Promise<void> {
  try { await rawPost("/auth/logout", {}) } catch {}
}
export async function createApiKey(name: string): Promise<ApiKey & { fullKey?: string }> {
  const raw = await rawPost<any>("/auth/api-keys", { name })
  return {
    id: String(raw?.id ?? ""),
    name: String(raw?.name ?? name),
    prefix: String(raw?.key_prefix ?? raw?.prefix ?? ""),
    createdAt: String(raw?.created_at ?? new Date().toISOString()),
    lastUsed: raw?.last_used_at ?? undefined,
    fullKey: raw?.full_key,
  }
}
export async function revokeApiKey(id: string): Promise<void> {
  await rawDelete(`/auth/api-keys/${encodeURIComponent(id)}`)
}

// Settings writes
export async function saveLlmKey(body: { provider: string; api_key: string; model?: string; is_default?: boolean }): Promise<LlmKey> {
  const raw = await rawPut<any>("/settings/llm-keys", body)
  return {
    id: String(raw?.id ?? ""),
    provider: String(raw?.provider ?? body.provider),
    model: String(raw?.model ?? body.model ?? ""),
    isDefault: Boolean(raw?.is_default ?? body.is_default),
  }
}
export async function deleteLlmKey(id: string): Promise<void> {
  await rawDelete(`/settings/llm-keys/${encodeURIComponent(id)}`)
}

// Billing writes
export async function subscribeToPlan(plan_id: string, billing_cycle: "monthly" | "yearly", customer_phone?: string): Promise<any> {
  return rawPost("/billing/subscribe", { plan_id, billing_cycle })
}

// Run writes — real backend POSTs for /scraping and /scraper-pool
export type RunResponse = { job_id?: string; id?: string } & Record<string, any>

function attachWebhook<T extends Record<string, any>>(body: T): T {
  if (typeof window === "undefined") return body
  try {
    const url = window.localStorage.getItem("datablue_webhook_url") || ""
    const secret = window.localStorage.getItem("datablue_webhook_secret") || ""
    const out: any = { ...body }
    if (url && out.webhook_url === undefined) out.webhook_url = url
    if (secret && out.webhook_secret === undefined) out.webhook_secret = secret
    return out
  } catch { return body }
}

export async function runScrape(body: { url: string; formats?: string[]; [k: string]: any }, opts?: { signal?: AbortSignal }): Promise<RunResponse> {
  return rawPost("/scrape", attachWebhook(body), opts)
}
export async function runCrawl(body: { url: string; [k: string]: any }, opts?: { signal?: AbortSignal }): Promise<RunResponse> {
  return rawPost("/crawl", attachWebhook(body), opts)
}
export async function runSearch(body: { query: string; [k: string]: any }, opts?: { signal?: AbortSignal }): Promise<RunResponse> {
  return rawPost("/search", body, opts)
}
export async function runMap(body: { url: string; [k: string]: any }, opts?: { signal?: AbortSignal }): Promise<RunResponse> {
  return rawPost("/map", body, opts)
}
export async function runDataApi(endpointPath: string, body: any, opts?: { signal?: AbortSignal }): Promise<any> {
  // endpointPath already includes the full /api/v1/... prefix in scraper-pool-apis.ts
  const path = endpointPath.startsWith("/api/v1")
    ? endpointPath.slice("/api/v1".length)
    : endpointPath
  return rawPost(path, body, opts)
}

// Cache invalidation event: history strips subscribe to this
export const HISTORY_INVALIDATED_EVENT = "datablue-history-invalidated"
export const PROFILE_INVALIDATED_EVENT = "datablue-profile-invalidated"

export function invalidateProfile(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PROFILE_INVALIDATED_EVENT))
  }
}
export function invalidateHistory(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(HISTORY_INVALIDATED_EVENT))
  }
}

export type Payment = {
  id: string
  subscriptionId?: string
  invoiceId?: string
  invoiceNumber?: string
  amount: number
  amountMinor: number
  currency: string
  status: string
  createdAt: string
  method?: string
  description?: string
  razorpayPaymentId?: string
  razorpayOrderId?: string
  errorCode?: string
  errorDescription?: string
}

export type PaymentHistory = {
  items: Payment[]
  total: number
  limit: number
  offset: number
  hasMore: boolean
}

export type BillingInvoice = {
  id: string
  number?: string
  invoiceType?: string
  status: string
  amount: number
  amountMinor: number
  currency: string
  issuedAt?: string
  dueAt?: string
  paidAt?: string
  periodStart?: string
  periodEnd?: string
  downloadUrl?: string
  hostedUrl?: string
}

export type InvoiceHistory = {
  available: boolean
  items: BillingInvoice[]
  total: number
  limit: number
  offset: number
  hasMore: boolean
}

export type CancelSubscriptionResult = {
  success: boolean
  message: string
  subscription?: Subscription
}

export async function getPayments(limit = 10, offset = 0): Promise<PaymentHistory> {
  const raw = await rawGet(`/billing/payments?limit=${limit}&offset=${offset}`)
  const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.payments) ? raw.payments : Array.isArray(raw?.items) ? raw.items : []
  const items = list.map((r: any) => {
    const amountMinor = Number(r?.amount ?? 0)
    return {
      id: String(r?.id ?? ""),
      subscriptionId: r?.subscription_id ? String(r.subscription_id) : r?.subscriptionId ? String(r.subscriptionId) : undefined,
      invoiceId: r?.invoice_id ? String(r.invoice_id) : r?.invoiceId ? String(r.invoiceId) : undefined,
      invoiceNumber: r?.invoice_number ?? r?.invoiceNumber,
      amount: amountMinor / 100,
      amountMinor,
      currency: String(r?.currency ?? "INR"),
      status: String(r?.status ?? "unknown"),
      createdAt: String(r?.created_at ?? r?.createdAt ?? ""),
      method: r?.payment_method ?? r?.method,
      description: r?.description ?? r?.notes,
      razorpayPaymentId: r?.razorpay_payment_id ?? r?.razorpayPaymentId,
      razorpayOrderId: r?.razorpay_order_id ?? r?.razorpayOrderId,
      errorCode: r?.error_code ?? r?.errorCode,
      errorDescription: r?.error_description ?? r?.errorDescription,
    }
  })
  const total = Number(raw?.total ?? items.length)
  const resolvedLimit = Number(raw?.limit ?? limit)
  const resolvedOffset = Number(raw?.offset ?? offset)
  return {
    items,
    total,
    limit: resolvedLimit,
    offset: resolvedOffset,
    hasMore: resolvedOffset + items.length < total,
  }
}

export async function getInvoices(limit = 10, offset = 0): Promise<InvoiceHistory> {
  try {
    const res = await fetch(`${BASE}/billing/invoices?limit=${limit}&offset=${offset}`, {
      cache: "no-store",
      credentials: "include",
    })
    if (res.status === 404) {
      return { available: false, items: [], total: 0, limit, offset, hasMore: false }
    }
    if (!res.ok) {
      return { available: true, items: [], total: 0, limit, offset, hasMore: false }
    }
    const raw = await res.json()
    const list: any[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.invoices)
        ? raw.invoices
        : Array.isArray(raw?.items)
          ? raw.items
          : []
    const items = list.map((r: any) => {
      const amountMinor = Number(r?.amount ?? r?.total ?? 0)
      return {
        id: String(r?.id ?? ""),
        number: r?.number ?? r?.invoice_number ?? r?.invoiceNumber,
        invoiceType: r?.invoice_type ?? r?.invoiceType,
        status: String(r?.status ?? "unknown"),
        amount: amountMinor / 100,
        amountMinor,
        currency: String(r?.currency ?? "INR"),
        issuedAt: r?.issued_at ?? r?.issuedAt ?? r?.created_at ?? r?.createdAt,
        dueAt: r?.due_at ?? r?.dueAt,
        paidAt: r?.paid_at ?? r?.paidAt,
        periodStart: r?.period_start ?? r?.periodStart,
        periodEnd: r?.period_end ?? r?.periodEnd,
        downloadUrl: r?.download_url ?? r?.downloadUrl ?? r?.invoice_pdf,
        hostedUrl: r?.hosted_url ?? r?.hostedUrl ?? r?.short_url,
      }
    })
    const total = Number(raw?.total ?? items.length)
    const resolvedLimit = Number(raw?.limit ?? limit)
    const resolvedOffset = Number(raw?.offset ?? offset)
    return {
      available: true,
      items,
      total,
      limit: resolvedLimit,
      offset: resolvedOffset,
      hasMore: resolvedOffset + items.length < total,
    }
  } catch {
    return { available: false, items: [], total: 0, limit, offset, hasMore: false }
  }
}

export async function cancelSubscription(): Promise<CancelSubscriptionResult> {
  const raw = await rawPost<any>("/billing/cancel", {})
  return {
    success: Boolean(raw?.success),
    message: String(raw?.message ?? "Subscription updated"),
    subscription: raw?.subscription
      ? {
          ...(await getSubscription()),
          ...{
            id: String(raw.subscription.id ?? ""),
            userId: String(raw.subscription.user_id ?? raw.subscription.userId ?? ""),
            planId: raw.subscription.plan_id
              ? String(raw.subscription.plan_id)
              : raw.subscription.planId
                ? String(raw.subscription.planId)
                : undefined,
            planSlug:
              raw.subscription.plan_name ||
              raw.subscription.plan_slug ||
              raw.subscription.planSlug ||
              raw.subscription.plan ||
              "free",
            planName: raw.subscription.plan_name || raw.subscription.planName || undefined,
            planDisplayName:
              raw.subscription.plan_display_name || raw.subscription.planDisplayName || undefined,
            status: String(raw.subscription.status ?? "ACTIVE").toUpperCase() as Subscription["status"],
            periodLabel: raw.subscription.period_label || raw.subscription.periodLabel || "",
            totalJobs: Number(raw.subscription.total_jobs ?? raw.subscription.totalJobs ?? 0),
            successRate: Number(raw.subscription.success_rate ?? raw.subscription.successRate ?? 0),
            amount:
              typeof raw.subscription.amount === "number"
                ? Number(raw.subscription.amount) / 100
                : undefined,
            amountMinor:
              typeof raw.subscription.amount === "number" ? Number(raw.subscription.amount) : undefined,
            currency: raw.subscription.currency,
            billingCycle: raw.subscription.billing_cycle || raw.subscription.billingCycle,
            nextBillingDate:
              raw.subscription.next_billing_date ||
              raw.subscription.nextBillingDate ||
              raw.subscription.current_period_end,
            currentPeriodStart:
              raw.subscription.current_period_start || raw.subscription.currentPeriodStart || undefined,
            currentPeriodEnd:
              raw.subscription.current_period_end || raw.subscription.currentPeriodEnd || undefined,
            cancelAtPeriodEnd: Boolean(
              raw.subscription.cancel_at_period_end ?? raw.subscription.cancelAtPeriodEnd
            ),
            cancelledAt: raw.subscription.cancelled_at || raw.subscription.cancelledAt || undefined,
            trialEndsAt: raw.subscription.trial_end_at || raw.subscription.trialEndsAt || undefined,
            createdAt: raw.subscription.created_at || raw.subscription.createdAt || undefined,
            updatedAt: raw.subscription.updated_at || raw.subscription.updatedAt || undefined,
            razorpaySubscriptionId:
              raw.subscription.razorpay_subscription_id ||
              raw.subscription.razorpaySubscriptionId ||
              undefined,
            razorpayCustomerId:
              raw.subscription.razorpay_customer_id || raw.subscription.razorpayCustomerId || undefined,
          },
        }
      : undefined,
  }
}

export async function getBillingProfile(): Promise<BillingIdentityProfile | null> {
  const raw = await rawGet("/billing/profile")
  if (!raw) return null
  return {
    id: raw.id ? String(raw.id) : undefined,
    userId: String(raw.user_id ?? raw.userId ?? ""),
    fullName: raw.full_name ?? raw.fullName ?? undefined,
    companyName: raw.company_name ?? raw.companyName ?? undefined,
    billingEmail: raw.billing_email ?? raw.billingEmail ?? undefined,
    phone: raw.phone ?? undefined,
    taxId: raw.tax_id ?? raw.taxId ?? undefined,
    taxType: raw.tax_type ?? raw.taxType ?? undefined,
    addressLine1: raw.address_line1 ?? raw.addressLine1 ?? undefined,
    addressLine2: raw.address_line2 ?? raw.addressLine2 ?? undefined,
    city: raw.city ?? undefined,
    state: raw.state ?? undefined,
    postalCode: raw.postal_code ?? raw.postalCode ?? undefined,
    countryCode: raw.country_code ?? raw.countryCode ?? undefined,
    notes: raw.notes ?? undefined,
    createdAt: raw.created_at ?? raw.createdAt ?? undefined,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? undefined,
  }
}

export async function getCreditPacks(): Promise<CreditPack[]> {
  const raw = await rawGet("/billing/credit-packs")
  const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.packs) ? raw.packs : []
  return list.map((item: any) => {
    const priceMinor = Number(item?.price ?? 0)
    return {
      id: String(item?.id ?? ""),
      name: String(item?.name ?? ""),
      displayName: String(item?.display_name ?? item?.displayName ?? ""),
      credits: Number(item?.credits ?? 0),
      priceMinor,
      price: priceMinor / 100,
      currency: String(item?.currency ?? "INR"),
      isActive: Boolean(item?.is_active ?? item?.isActive),
      sortOrder: Number(item?.sort_order ?? item?.sortOrder ?? 0),
    }
  })
}

export async function createCreditPackCheckout(
  packId: string
): Promise<CreditPackCheckout> {
  const raw = await rawPost<any>(`/billing/credit-packs/${encodeURIComponent(packId)}/checkout`, {})
  const amountMinor = Number(raw?.amount ?? 0)
  return {
    purchaseId: String(raw?.purchase_id ?? raw?.purchaseId ?? ""),
    packId: String(raw?.pack_id ?? raw?.packId ?? packId),
    razorpayOrderId: String(raw?.razorpay_order_id ?? raw?.razorpayOrderId ?? ""),
    razorpayKeyId: String(raw?.razorpay_key_id ?? raw?.razorpayKeyId ?? ""),
    amountMinor,
    amount: amountMinor / 100,
    currency: String(raw?.currency ?? "INR"),
  }
}

export async function updateBillingProfile(
  body: BillingIdentityInput
): Promise<BillingIdentityProfile> {
  const raw = await rawPatch<any>("/billing/profile", {
    full_name: body.fullName,
    company_name: body.companyName,
    billing_email: body.billingEmail,
    phone: body.phone,
    tax_id: body.taxId,
    tax_type: body.taxType,
    address_line1: body.addressLine1,
    address_line2: body.addressLine2,
    city: body.city,
    state: body.state,
    postal_code: body.postalCode,
    country_code: body.countryCode,
    notes: body.notes,
  })
  return {
    id: raw.id ? String(raw.id) : undefined,
    userId: String(raw.user_id ?? raw.userId ?? ""),
    fullName: raw.full_name ?? raw.fullName ?? undefined,
    companyName: raw.company_name ?? raw.companyName ?? undefined,
    billingEmail: raw.billing_email ?? raw.billingEmail ?? undefined,
    phone: raw.phone ?? undefined,
    taxId: raw.tax_id ?? raw.taxId ?? undefined,
    taxType: raw.tax_type ?? raw.taxType ?? undefined,
    addressLine1: raw.address_line1 ?? raw.addressLine1 ?? undefined,
    addressLine2: raw.address_line2 ?? raw.addressLine2 ?? undefined,
    city: raw.city ?? undefined,
    state: raw.state ?? undefined,
    postalCode: raw.postal_code ?? raw.postalCode ?? undefined,
    countryCode: raw.country_code ?? raw.countryCode ?? undefined,
    notes: raw.notes ?? undefined,
    createdAt: raw.created_at ?? raw.createdAt ?? undefined,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? undefined,
  }
}

export async function getFullJobResults(
  jobId: string,
  endpoint: "crawl" | "search",
  base: JobDetail
): Promise<JobDetail[]> {
  try {
    const res = await fetch(`${BASE}/${endpoint}/${encodeURIComponent(jobId)}`, {
      credentials: "include",
      cache: "no-store",
    })
    if (!res.ok) return [base]
    const raw = await res.json()
    const items: any[] = Array.isArray(raw?.data) ? raw.data : []
    if (items.length === 0) return [base]
    const out = items.map((it, i) => adaptSinglePage(jobId, endpoint, it, i, base.createdAt))
    // Hydrate html + screenshot for crawl pages that only have the "available" sentinel.
    if (endpoint === "crawl") {
      await Promise.all(
        out.map(async (p, i) => {
          const rid = (items[i]?.id as string | undefined) ?? undefined
          if (!rid) return
          const needsHydration = p.html === undefined || p.screenshotUrl === undefined
          if (!needsHydration) return
          try {
            const r = await fetch(`${BASE}/jobs/${encodeURIComponent(jobId)}/results/${encodeURIComponent(rid)}`, {
              credentials: "include",
              cache: "no-store",
            })
            if (!r.ok) return
            const full = await r.json()
            p.html = p.html ?? (typeof full?.html === "string" ? full.html : undefined)
            p.screenshotUrl = p.screenshotUrl ?? normalizeScreenshot(full?.screenshot)
          } catch {}
        })
      )
    }
    return out
  } catch {
    return [base]
  }
}

function adaptSinglePage(jobId: string, endpoint: "crawl" | "search", it: any, i: number, createdAt: string): JobDetail {
  const htmlVal = typeof it?.html === "string" && it.html && it.html !== "available" ? it.html : undefined
  const rawHtmlVal = typeof it?.raw_html === "string" && it.raw_html && it.raw_html !== "available" ? it.raw_html : undefined
  const screenVal = typeof it?.screenshot === "string" && it.screenshot !== "available" ? it.screenshot : undefined
  const links = Array.isArray(it?.links)
    ? it.links.map((l: any) => ({
        url: typeof l === "string" ? l : String(l?.url ?? l?.href ?? ""),
        text: typeof l === "string" ? l : String(l?.text ?? l?.title ?? l?.url ?? ""),
        type: (l?.type ?? "external") as "internal" | "external",
      }))
    : undefined
  return {
    id: it?.id ? `${jobId}:${it.id}` : `${jobId}-p${i}`,
    endpoint,
    url: String(it?.url ?? ""),
    status: it?.success === false ? "failed" : "success",
    createdAt,
    durationMs: it?.metadata?.response_ms,
    credits: undefined,
    markdown: it?.markdown,
    html: htmlVal,
    rawHtml: rawHtmlVal,
    json: it,
    links,
    screenshotUrl: normalizeScreenshot(screenVal),
    metadata: {
      finalUrl: it?.metadata?.source_url ?? it?.url,
      statusCode: it?.metadata?.status_code,
      contentLength: it?.metadata?.content_length,
      responseMs: it?.metadata?.response_ms,
    },
  }
}
