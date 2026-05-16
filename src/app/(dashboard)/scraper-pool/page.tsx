"use client"

import * as React from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { DashCard, SectionHeader, Chip } from "@/components/dashboard/primitives"
import { APIS } from "@/lib/scraper-pool-apis"
import {
  GoogleG,
  YouTube,
  XTwitter,
  Reddit,
  Instagram,
  Telegram,
  Amazon,
  Facebook,
  LinkedIn,
  TikTok,
} from "@/components/dashboard/provider-icons"
import { cn } from "@/lib/utils"

type Endpoint = {
  slug?: string
  name: string
  desc: string
  credits: number
  status: "active" | "coming soon"
}

type Group = {
  slug: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  endpoints: Endpoint[]
}

const PROVIDER_META: Record<string, { name: string; icon: React.ComponentType<{ className?: string }> }> = {
  google: { name: "Google", icon: GoogleG },
  youtube: { name: "YouTube", icon: YouTube },
  twitter: { name: "Twitter", icon: XTwitter },
  reddit: { name: "Reddit", icon: Reddit },
  instagram: { name: "Instagram", icon: Instagram },
  telegram: { name: "Telegram", icon: Telegram },
}

const PROVIDER_ORDER = ["google", "youtube", "twitter", "reddit", "instagram", "telegram"]

const ACTIVE_GROUPS: Group[] = PROVIDER_ORDER.map((slug) => {
  const meta = PROVIDER_META[slug]
  return {
    slug,
    name: meta.name,
    icon: meta.icon,
    endpoints: APIS.filter((api) => api.provider === slug).map((api) => ({
      slug: api.slug,
      name: api.name,
      desc: api.description,
      credits: api.creditCost,
      status: "active" as const,
    })),
  }
}).filter((group) => group.endpoints.length > 0)

const COMING_SOON_GROUPS: Group[] = [
  {
    slug: "amazon",
    name: "Amazon",
    icon: Amazon,
    endpoints: [{ name: "Products", desc: "Product listings", credits: 0, status: "coming soon" }],
  },
]

const GROUPS: Group[] = [...ACTIVE_GROUPS, ...COMING_SOON_GROUPS]

const META_COMING = [
  { name: "Instagram", icon: Instagram, desc: "Posts, reels, stories" },
  { name: "Facebook", icon: Facebook, desc: "Pages, groups" },
  { name: "LinkedIn", icon: LinkedIn, desc: "Profiles, jobs" },
  { name: "TikTok", icon: TikTok, desc: "Videos, trends" },
]

const FILTER_COUNTS = [
  { slug: "all", label: "All", count: GROUPS.reduce((total, group) => total + group.endpoints.length, 0) },
  ...GROUPS.map((group) => ({ slug: group.slug, label: group.name, count: group.endpoints.length })),
]

const ACTIVE_ENDPOINT_COUNT = ACTIVE_GROUPS.reduce((total, group) => total + group.endpoints.length, 0)

function EndpointItem({ ep, providerSlug }: { ep: Endpoint; providerSlug: string }) {
  const isActive = ep.status === "active"
  const apiSlug = ep.slug
  const href = isActive && apiSlug ? `/scraper-pool/${providerSlug}/${apiSlug}` : null
  const cls = cn(
    "flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 motion-safe:transition-all motion-safe:duration-300",
    isActive && "hover:border-foreground/20 hover:bg-muted",
    href && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
  )
  const inner = (
    <>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{ep.name}</p>
        <p className="text-xs text-foreground mt-0.5">{ep.desc}</p>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        {isActive ? (
          <span className="font-mono text-xs text-foreground">{ep.credits} cr</span>
        ) : (
          <Chip tone="muted">coming soon</Chip>
        )}
        {isActive && <Chip tone="success">active</Chip>}
      </div>
    </>
  )
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    )
  }
  return <div className={cls}>{inner}</div>
}

export default function ScraperPoolPage() {
  const [filter, setFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")

  const visibleGroups = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return GROUPS.filter((g) => filter === "all" || g.slug === filter).map((g) => ({
      ...g,
      endpoints: g.endpoints.filter(
        (e) => !q || e.name.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q)
      ),
    })).filter((g) => g.endpoints.length > 0)
  }, [filter, query])

  return (
    <>
      <SectionHeader
        eyebrow="Data"
        title="Data APIs"
        subtitle="Structured JSON output from Google, Amazon, and more."
        right={<Chip tone="success">{ACTIVE_ENDPOINT_COUNT} ACTIVE</Chip>}
      />

      <DashCard className="p-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_COUNTS.map((f) => {
            const active = filter === f.slug
            return (
              <button
                key={f.slug}
                onClick={() => setFilter(f.slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-300",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-foreground hover:bg-muted"
                )}
              >
                {f.label}
                <span className="font-mono text-[10px]">
                  {f.count}
                </span>
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-background px-3">
          <Search className="size-4 text-foreground" />
          <input
            type="search"
            placeholder="Filter APIs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 h-10 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
          />
        </div>
      </DashCard>

      <div className="space-y-8">
        {visibleGroups.map((g) => {
          const Icon = g.icon
          return (
            <section key={g.slug}>
              <div className="flex items-center gap-3 mb-3">
                <Icon className="size-5" />
                <h2 className="font-[family-name:var(--font-dot)] text-lg text-foreground">{g.name}</h2>
                <span className="font-mono text-[11px] uppercase tracking-wider text-foreground">
                  {g.endpoints.length} endpoints
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {g.endpoints.map((ep) => (
                  <EndpointItem key={ep.name} ep={ep} providerSlug={g.slug} />
                ))}
              </div>
            </section>
          )
        })}

        {filter === "all" && (
          <section>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="font-[family-name:var(--font-dot)] text-lg text-foreground">Meta</h2>
              <Chip tone="muted">coming soon</Chip>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {META_COMING.map((m) => {
                const Icon = m.icon
                return (
                  <div
                    key={m.name}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 opacity-70"
                  >
                    <Icon className="size-5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.name}</p>
                      <p className="text-xs text-foreground">{m.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
