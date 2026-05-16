"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Check, Monitor, Moon, Sun, Sparkles, Globe } from "lucide-react"
import { COUNTRIES, useCurrency } from "@/lib/country-currency"
import { signOut } from "@/lib/use-auth"
import {
  DashCard,
  SectionHeader,
  InputField,
  Chip,
  Skeleton,
} from "@/components/dashboard/primitives"
import { ApiError as DashApiError, deleteLlmKey, getLlmKeys, getMe, saveLlmKey, type LlmKey, type Me } from "@/lib/dashboard-api"
import { invalidateLlmKeys, invalidateProfile, useDashboardEvent, DASHBOARD_EVENT, emitWebhookSaved } from "@/lib/dashboard-events"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

const LLM_PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "OpenRouter",
  "Groq",
  "Together AI",
  "Mistral",
  "DeepSeek",
  "Fireworks",
  "Cohere",
  "Ollama (Local)",
]

function Avatar({ name }: { name: string }) {
  const initial = (name ?? "").trim().charAt(0).toUpperCase() || "U"
  return (
    <div className="flex size-14 items-center justify-center rounded-full bg-foreground text-background text-xl font-semibold">
      {initial}
    </div>
  )
}

function UserCard({ me }: { me: Me | null }) {
  const router = useRouter()
  function handleSignOut() {
    signOut()
    router.push("/")
  }
  return (
    <DashCard className="p-5">
      {!me ? (
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-5 w-40 mb-2" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <Avatar name={me.name} />
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-dot)] text-lg text-foreground">{me.name}</p>
              <p className="text-sm text-foreground truncate">{me.email}</p>
              <div className="mt-2 flex gap-1.5">
                <Chip tone="muted" className="capitalize">{me.role}</Chip>
                <Chip tone="muted" className="capitalize">{me.plan}</Chip>
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Link
              href="/billing"
              className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted motion-safe:transition-all motion-safe:duration-200"
            >
              Billing
            </Link>
            <button
              onClick={handleSignOut}
              className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:text-destructive hover:border-destructive/30 motion-safe:transition-all motion-safe:duration-200"
            >
              Sign Out
            </button>
          </div>
        </>
      )}
    </DashCard>
  )
}

function LlmKeysCard() {
  const { push } = useToast()
  const [keys, setKeys] = React.useState<LlmKey[] | null>(null)
  useDashboardEvent(DASHBOARD_EVENT.LLM_KEYS, () => {
    getLlmKeys().then((r) => setKeys(Array.isArray(r) ? r : r?.keys ?? []))
  }, { alsoOnFocus: false })
  const [provider, setProvider] = React.useState(LLM_PROVIDERS[0])
  const [apiKey, setApiKey] = React.useState("")
  const [model, setModel] = React.useState("")
  const [isDefault, setIsDefault] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    getLlmKeys().then((r) => setKeys(Array.isArray(r) ? r : r?.keys ?? []))
  }, [])

  const valid = apiKey.trim().length > 0 && model.trim().length > 0

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    let saved: LlmKey
    try {
      saved = await saveLlmKey({
        provider,
        api_key: apiKey,
        model: model || undefined,
        is_default: isDefault,
      })
    } catch (err) {
      const msg = err instanceof DashApiError ? err.message : err instanceof Error ? err.message : "Save failed"
      push({ title: "Could not save LLM key", description: msg, tone: "error" })
      setBusy(false)
      return
    }
    setKeys((k) => (k ? [saved, ...k] : [saved]))
    setApiKey("")
    setModel("")
    setIsDefault(false)
    setBusy(false)
    invalidateLlmKeys()
    push({ title: "LLM key saved", tone: "success" })
  }

  return (
    <DashCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-[family-name:var(--font-dot)] text-xl text-foreground">LLM Keys</h2>
        <Chip tone="muted">
          <span className="font-mono">AES-256</span> · {keys?.length ?? 0} saved
        </Chip>
      </div>

      <form onSubmit={save} className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex flex-col">
            <label className="mb-1.5 text-xs font-medium text-foreground">Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
            >
              {LLM_PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <InputField
            label="Model"
            placeholder="gpt-4o-mini"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </div>
        <InputField
          label="API Key"
          type="password"
          placeholder="sk-..."
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="size-4 accent-foreground"
          />
          Set as default
        </label>
        <button
          type="submit"
          disabled={!valid || busy}
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-medium text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Save Key
        </button>
      </form>
    </DashCard>
  )
}

function WebhookCard() {
  const { push } = useToast()
  const [endpoint, setEndpoint] = React.useState("")
  const [secret, setSecret] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      window.localStorage.setItem("datablue_webhook_url", endpoint)
      if (secret) window.localStorage.setItem("datablue_webhook_secret", secret)
      else window.localStorage.removeItem("datablue_webhook_secret")
      emitWebhookSaved()
      // client-side URL validation already passed to reach here
      push({ title: "Webhook saved", description: "Applied to new scrape/crawl jobs.", tone: "success" })
    } catch (err) {
      push({ title: "Could not save webhook", tone: "error" })
      return
    }
    setBusy(false)
    push({ title: "Webhook saved", tone: "success" })
  }

  return (
    <DashCard className="p-5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-[family-name:var(--font-dot)] text-xl text-foreground">Webhook</h2>
      </div>
      <p className="text-xs text-foreground mb-4">
        Auto-applied to new scrape/crawl jobs. Secret is re-entered each session.
      </p>
      <form onSubmit={save} className="space-y-3">
        <InputField
          label="Endpoint URL"
          type="url"
          placeholder="https://your-server.com/webhook"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
        />
        <InputField
          label="HMAC Secret"
          type="password"
          placeholder="sk_webhook_..."
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-medium text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none"
        >
          Save Webhook
        </button>
      </form>
    </DashCard>
  )
}

const THEMES = [
  { value: "dark", label: "Dark", caption: "Easy on the eyes", icon: Moon },
  { value: "light", label: "Light", caption: "Bright workspace", icon: Sun },
  { value: "system", label: "System", caption: "Match OS setting", icon: Monitor },
] as const

function AppearanceCard() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const active = mounted ? theme ?? "system" : "system"
  return (
    <DashCard className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="size-4 text-foreground" />
        <h2 className="font-[family-name:var(--font-dot)] text-xl text-foreground">Appearance</h2>
      </div>
      <p className="text-xs text-foreground mb-4">Theme</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {THEMES.map((t) => {
          const Icon = t.icon
          const selected = active === t.value
          return (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-xl border bg-card px-4 py-4 text-left motion-safe:transition-all motion-safe:duration-300",
                selected
                  ? "border-foreground/30 bg-muted ring-1 ring-foreground/10"
                  : "border-border hover:border-foreground/15 hover:bg-muted"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <Icon className="size-4 text-foreground" />
                {selected && <Check className="size-3.5 text-foreground" />}
              </div>
              <p className="text-sm font-medium text-foreground">{t.label}</p>
              <p className="text-xs text-foreground">{t.caption}</p>
            </button>
          )
        })}
      </div>
    </DashCard>
  )
}


function CountryCard() {
  const { country, setCountry, currency, symbol, loading, rate } = useCurrency()
  return (
    <DashCard className="p-5">
      <div className="flex items-center gap-2 mb-3">
        <Globe className="size-4 text-foreground" />
        <h2 className="font-[family-name:var(--font-dot)] text-xl text-foreground">Country & Currency</h2>
      </div>
      <p className="text-xs text-foreground mb-4">
        Your location controls the currency shown on the Billing page. Payments still process in INR.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="h-11 flex-1 rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.currency})
            </option>
          ))}
        </select>
        <div className="rounded-xl border border-border bg-muted/30 px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">Display: </span>
          <span className="font-mono text-foreground">
            {symbol} {currency}
          </span>
          {!loading && rate != null && currency !== "INR" && (
            <span className="ml-2 text-xs text-muted-foreground">
              (1 ₹ ≈ {rate.toFixed(4)})
            </span>
          )}
          {loading && <span className="ml-2 text-xs text-muted-foreground">(loading rates…)</span>}
        </div>
      </div>
    </DashCard>
  )
}

export default function SettingsPage() {
  const [me, setMe] = React.useState<Me | null>(null)
  React.useEffect(() => {
    getMe().then(setMe)
  }, [])
  useDashboardEvent(DASHBOARD_EVENT.PROFILE, () => { getMe().then(setMe) }, { alsoOnFocus: false })
  return (
    <>
      <SectionHeader
        eyebrow="Account"
        title="Settings"
        subtitle="Your account, integrations, and preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <UserCard me={me} />
        <AppearanceCard />
        <CountryCard />
        <LlmKeysCard />
        <WebhookCard />
      </div>
    </>
  )
}
