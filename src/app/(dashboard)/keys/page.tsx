"use client"

import * as React from "react"
import { Copy, Plus, ExternalLink, X } from "lucide-react"
import {
  DashCard,
  SectionHeader,
  InputField,
  Segmented,
  EmptyState,
  Skeleton,
} from "@/components/dashboard/primitives"
import { ApiError as DashApiError, createApiKey, getApiKeys, revokeApiKey, type ApiKey } from "@/lib/dashboard-api"
import { invalidateApiKeys, useDashboardEvent, DASHBOARD_EVENT } from "@/lib/dashboard-events"
import { useToast } from "@/lib/use-toast"

type Endpoint = "scrape" | "crawl" | "search" | "map"
type Lang = "curl" | "python" | "JS"

const FORMATS = ["markdown", "json", "html", "text"]

function buildSnippet(opts: {
  lang: Lang
  endpoint: Endpoint
  url: string
  selector: string
  format: string
  apiKey: string
}) {
  const { lang, endpoint, url, selector, format, apiKey } = opts
  const body = {
    url: url || "https://example.com",
    ...(selector ? { selector } : {}),
    format,
  }
  const endpointUrl = `https://api.datablue.dev/v1/${endpoint}`
  if (lang === "curl") {
    return `curl -X POST ${endpointUrl} \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(body)}'`
  }
  if (lang === "python") {
    return `import requests

resp = requests.post(
  "${endpointUrl}",
  headers={"Authorization": "Bearer ${apiKey}"},
  json=${JSON.stringify(body, null, 2)}
)
print(resp.json())`
  }
  return `const resp = await fetch("${endpointUrl}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ${apiKey}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${JSON.stringify(body, null, 2)}),
});
console.log(await resp.json());`
}


function KeysCard() {
  const { push } = useToast()
  const [name, setName] = React.useState("")
  const [keys, setKeys] = React.useState<ApiKey[] | null>(null)

  async function revokeKey(id: string, name: string) {
    if (!window.confirm(`Revoke API key "${name}"? This cannot be undone.`)) return
    try {
      await revokeApiKey(id)
      setKeys((k) => k.filter((x) => x.id !== id))
      invalidateApiKeys()
      push({ title: `Key "${name}" revoked`, tone: "success" })
    } catch (err) {
      const msg = err instanceof DashApiError ? err.message : err instanceof Error ? err.message : "Failed"
      push({ title: "Could not revoke key", description: msg, tone: "error" })
    }
  }

  const [busy, setBusy] = React.useState(false)
  const [revealed, setRevealed] = React.useState<{ name: string; secret: string } | null>(null)

  React.useEffect(() => {
    getApiKeys().then((r) => setKeys(r.keys))
  }, [])

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      push({ title: `${label} copied`, tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    let newKey: ApiKey & { fullKey?: string }
    try {
      newKey = await createApiKey(name.trim())
    } catch (err) {
      const msg = err instanceof DashApiError ? err.message : err instanceof Error ? err.message : "Failed"
      push({ title: "Could not generate API key", description: msg, tone: "error" })
      setBusy(false)
      return
    }
    setKeys((k) => (k ? [newKey, ...k] : [newKey]))
    setRevealed({ name: newKey.name, secret: newKey.fullKey ?? "" })
    setName("")
    setBusy(false)
  }

  const active = keys?.length ?? 0
  const total = keys?.length ?? 0

  return (
    <DashCard className="p-5">
      <p className="text-sm text-foreground mb-4">
        <span className="text-foreground font-medium">{active}</span> active ·{" "}
        <span className="text-foreground font-medium">{total}</span> total
      </p>
      <form onSubmit={generate} className="flex gap-2">
        <InputField
          aria-label="Key name"
          placeholder="Key name (e.g. Production Server)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1"
        />
        <button
          type="submit"
          disabled={!name.trim() || busy}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-foreground px-4 text-sm font-medium text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Plus className="size-4" />
          Generate
        </button>
      </form>

      {revealed && (
        <div className="mt-5 rounded-xl border border-accent/30 bg-accent/10 p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="text-sm font-medium text-foreground">
                Key “{revealed.name}” generated
              </p>
              <p className="text-xs text-foreground/80 mt-0.5">
                Copy this secret now — you won&apos;t be able to see it again.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRevealed(null)}
              aria-label="Dismiss"
              className="text-foreground/70 hover:text-foreground motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <code className="flex-1 truncate font-mono text-xs text-foreground select-all">
              {revealed.secret}
            </code>
            <button
              type="button"
              onClick={() => copy(revealed.secret, "Secret")}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <Copy className="size-3.5" />
              Copy
            </button>
          </div>
        </div>
      )}

      <div className="mt-5">
        {keys === null ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : keys.length === 0 ? (
          <EmptyState title="No API keys yet. Generate one above." />
        ) : (
          <ul className="space-y-2">
            {keys.map((k) => (
              <li
                key={k.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{k.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{k.prefix}…</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">
                    {new Date(k.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(k.prefix, "Prefix")}
                    aria-label={`Copy prefix for ${k.name}`}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    <Copy className="size-3" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => revokeKey(k.id, k.name)}
                    aria-label={`Revoke ${k.name}`}
                    className="inline-flex items-center justify-center size-7 rounded-md border border-border bg-card text-muted-foreground hover:text-destructive hover:border-destructive/50 motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashCard>
  )
}

function Playground() {
  const { push } = useToast()
  const [endpoint, setEndpoint] = React.useState<Endpoint>("scrape")
  const [lang, setLang] = React.useState<Lang>("curl")
  const [url, setUrl] = React.useState("")
  const [selector, setSelector] = React.useState("")
  const [format, setFormat] = React.useState(FORMATS[0])
  const [includeMeta, setIncludeMeta] = React.useState(true)
  const [screenshots, setScreenshots] = React.useState(false)
  const [timeoutMs, setTimeoutMs] = React.useState(30000)
  const [waitFor, setWaitFor] = React.useState(0)

  const snippet = buildSnippet({
    lang,
    endpoint,
    url,
    selector,
    format,
    apiKey: "YOUR_API_KEY",
  })

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
      push({ title: "Snippet copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  return (
    <DashCard className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-[family-name:var(--font-dot)] text-xl text-foreground">Playground</h2>
          <p className="text-xs text-foreground font-mono mt-1">
            Endpoint: POST /v1/{endpoint}
          </p>
        </div>
        <a
          href="https://docs.datablue.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-foreground"
        >
          docs.datablue.dev <ExternalLink className="size-3" />
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Segmented
          value={endpoint}
          onChange={(v) => setEndpoint(v as Endpoint)}
          options={[
            { value: "scrape", label: "scrape" },
            { value: "crawl", label: "crawl" },
            { value: "search", label: "search" },
            { value: "map", label: "map" },
          ]}
        />
        <Segmented
          value={lang}
          onChange={(v) => setLang(v as Lang)}
          options={[
            { value: "curl", label: "curl" },
            { value: "python", label: "python" },
            { value: "JS", label: "JS" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <InputField
          label="Target URL"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <div className="flex flex-col">
          <label className="mb-1.5 text-xs font-medium text-foreground">Output Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-foreground mb-2">Settings</p>
          <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
            <label className="flex items-center justify-between text-sm text-foreground">
              <span>Include metadata</span>
              <input
                type="checkbox"
                checked={includeMeta}
                onChange={(e) => setIncludeMeta(e.target.checked)}
                className="size-4 accent-foreground"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-foreground">
              <span>Screenshots</span>
              <input
                type="checkbox"
                checked={screenshots}
                onChange={(e) => setScreenshots(e.target.checked)}
                className="size-4 accent-foreground"
              />
            </label>
          </div>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-foreground mb-2">Timing</p>
          <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
            <label className="flex items-center justify-between text-sm text-foreground gap-3">
              <span>Timeout (ms)</span>
              <input
                type="number"
                value={timeoutMs}
                onChange={(e) => setTimeoutMs(Number(e.target.value))}
                className="w-28 h-8 rounded-lg border border-border bg-background px-2 text-sm text-right outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-foreground gap-3">
              <span>Wait for (ms)</span>
              <input
                type="number"
                value={waitFor}
                onChange={(e) => setWaitFor(Number(e.target.value))}
                className="w-28 h-8 rounded-lg border border-border bg-background px-2 text-sm text-right outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <InputField
          label="CSS Selector"
          placeholder=".article, #content, main"
          value={selector}
          onChange={(e) => setSelector(e.target.value)}
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium uppercase tracking-wider text-foreground">Live snippet</p>
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-all motion-safe:duration-200"
          >
            <Copy className="size-3.5" />
            Copy
          </button>
        </div>
        <pre className="rounded-xl border border-border bg-muted/40 p-4 overflow-x-auto font-[family-name:var(--font-mono)] text-xs leading-relaxed text-foreground">
          {snippet}
        </pre>
      </div>
    </DashCard>
  )
}

export default function KeysPage() {
  return (
    <>
      <SectionHeader
        eyebrow="Account"
        title="API Keys"
        subtitle="Generate and manage keys. Test any endpoint in the live playground."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <KeysCard />
        </div>
        <div className="lg:col-span-2">
          <Playground />
        </div>
      </div>
    </>
  )
}
