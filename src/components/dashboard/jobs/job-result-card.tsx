"use client"

import * as React from "react"
import Link from "next/link"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { JobDetail } from "@/lib/dashboard-api"
import { JobHeader } from "./job-header"
import { MarkdownView } from "./format-views/markdown-view"
import { HtmlView } from "./format-views/html-view"
import { RawHtmlView } from "./format-views/raw-html-view"
import { JsonView } from "./format-views/json-view"
import { LinksView } from "./format-views/links-view"
import { ScreenshotView } from "./format-views/screenshot-view"
import { MetadataView } from "./format-views/metadata-view"
import { LogsView } from "./format-views/logs-view"
import { useToast } from "@/lib/use-toast"
import { ScrapeLoader } from "@/components/dashboard/scraping/loaders/scrape-loader"
import { CrawlLoader } from "@/components/dashboard/scraping/loaders/crawl-loader"
import { SearchLoader } from "@/components/dashboard/scraping/loaders/search-loader"
import { MapLoader } from "@/components/dashboard/scraping/loaders/map-loader"

type Format = "markdown" | "html" | "rawHtml" | "json" | "links" | "screenshot" | "metadata" | "logs"

const LABELS: Record<Format, string> = {
  markdown: "Markdown",
  html: "HTML",
  rawHtml: "Raw HTML",
  json: "JSON",
  links: "Links",
  screenshot: "Screenshot",
  metadata: "Metadata",
  logs: "Logs",
}

function fmtSize(s?: string) {
  if (!s) return null
  const lines = s.split("\n").length
  return `${lines.toLocaleString()} lines`
}

function bytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function formatsFor(job: JobDetail): { id: Format; meta: string | null }[] {
  const list: { id: Format; meta: string | null }[] = []
  if (job.markdown) list.push({ id: "markdown", meta: fmtSize(job.markdown) })
  if (job.html) list.push({ id: "html", meta: bytes(job.html.length) })
  if (job.rawHtml) list.push({ id: "rawHtml", meta: bytes(job.rawHtml.length) })
  const jsonStr = (() => { try { return JSON.stringify(job.json) ?? "" } catch { return "" } })()
  list.push({ id: "json", meta: bytes(jsonStr.length) })
  if (job.links) list.push({ id: "links", meta: `${job.links.length} links` })
  if (job.screenshotUrl) list.push({ id: "screenshot", meta: null })
  if (job.metadata) list.push({ id: "metadata", meta: null })
  if (job.logs) list.push({ id: "logs", meta: `${job.logs.length} lines` })
  return list
}

function buildCopyText(job: JobDetail, fmt: Format): string {
  switch (fmt) {
    case "markdown": return job.markdown ?? ""
    case "html": return job.html ?? ""
    case "rawHtml": return job.rawHtml ?? ""
    case "json": return JSON.stringify(job.json, null, 2)
    case "links":
      return ["url\ttext\ttype", ...(job.links ?? []).map((l) => `${l.url}\t${l.text}\t${l.type}`)].join("\n")
    case "screenshot": return job.screenshotUrl ?? ""
    case "metadata": return JSON.stringify(job.metadata ?? {}, null, 2)
    case "logs": return (job.logs ?? []).map((l) => `${l.ts}\t${l.level}\t${l.message}`).join("\n")
  }
}

function downloadAs(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function downloadFor(job: JobDetail, fmt: Format) {
  const base = `job-${job.id}`
  switch (fmt) {
    case "markdown": return downloadAs(`${base}-markdown.md`, job.markdown ?? "", "text/markdown")
    case "html": return downloadAs(`${base}-html.html`, job.html ?? "", "text/html")
    case "rawHtml": return downloadAs(`${base}-raw.html`, job.rawHtml ?? "", "text/html")
    case "json": return downloadAs(`${base}.json`, JSON.stringify(job.json, null, 2), "application/json")
    case "links": return downloadAs(`${base}-links.tsv`, buildCopyText(job, "links"), "text/tab-separated-values")
    case "metadata": return downloadAs(`${base}-metadata.json`, JSON.stringify(job.metadata ?? {}, null, 2), "application/json")
    case "logs": return downloadAs(`${base}-logs.txt`, buildCopyText(job, "logs"), "text/plain")
    case "screenshot":
      if (job.screenshotUrl) window.open(job.screenshotUrl, "_blank", "noopener,noreferrer")
      return
  }
}

export function JobResultCard({
  job,
  size = "full",
  footer,
}: {
  job: JobDetail | null
  size?: "full" | "mini"
  footer?: React.ReactNode
}) {
  const { push } = useToast()
  // Compute formats lazily — null-safe so skeleton/loading cards never crash
  const formats = job && job.status !== "running" ? formatsFor(job) : []
  const initial: Format = formats.find((f) => f.id === "markdown")?.id ?? formats[0]?.id ?? "json"
  const [active, setActive] = React.useState<Format>(initial)

  React.useEffect(() => {
    if (job && job.status !== "running") setActive(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id])

  if (!job) {
    return (
      <div className="rounded-2xl border border-border bg-card shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)] p-12 text-center">
        <p className="font-[family-name:var(--font-dot)] text-2xl text-foreground">Job not found</p>
        <p className="mt-2 text-sm text-foreground">The requested job does not exist or has been deleted.</p>
        <Link
          href="/overview"
          className="mt-6 inline-flex h-9 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background hover:opacity-85 motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98]"
        >
          Back to Overview
        </Link>
      </div>
    )
  }

  // Skeleton card while the page result is still being fetched (search/crawl progressive)
  if (job.status === "running") {
    const Loader =
      job.endpoint === "crawl" ? CrawlLoader :
      job.endpoint === "search" ? SearchLoader :
      job.endpoint === "map" ? MapLoader :
      ScrapeLoader
    return (
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <span className="size-2 rounded-full bg-accent gentle-pulse" />
          <span className="text-xs font-mono text-foreground">{job.endpoint.toUpperCase()}</span>
          <span className="text-xs text-muted-foreground">Loading...</span>
        </div>
        <Loader />
      </div>
    )
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(buildCopyText(job, active))
      push({ title: "Copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  function download() {
    downloadFor(job, active)
  }

  const heightCls = size === "mini" ? "h-[calc(100dvh-14rem)] min-h-[640px]" : "h-[calc(100dvh-7rem)]"

  return (
    <div className={`flex ${heightCls} flex-col rounded-2xl border border-border bg-card shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)] overflow-hidden`}>
      <JobHeader job={job} onCopy={copy} onDownload={download} />

      <Tabs value={active} onValueChange={(v) => setActive(v as Format)} className="flex flex-1 min-h-0 flex-col">
        <div className="border-b border-border px-3 py-2 overflow-x-auto">
          <TabsList variant="line" className="h-9 gap-2">
            {formats.map((f) => (
              <TabsTrigger key={f.id} value={f.id} className="px-3">
                {LABELS[f.id]}
                {f.meta && <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{f.meta}</span>}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="flex-1 min-h-0" aria-live="polite">
          <TabsContent value="markdown" className="h-full">
            {job.markdown && <MarkdownView source={job.markdown} />}
          </TabsContent>
          <TabsContent value="html" className="h-full">
            {job.html && <HtmlView source={job.html} />}
          </TabsContent>
          <TabsContent value="rawHtml" className="h-full">
            {job.rawHtml && <RawHtmlView source={job.rawHtml} />}
          </TabsContent>
          <TabsContent value="json" className="h-full">
            <JsonView data={job.json} />
          </TabsContent>
          <TabsContent value="links" className="h-full">
            {job.links && <LinksView links={job.links} />}
          </TabsContent>
          <TabsContent value="screenshot" className="h-full">
            {job.screenshotUrl && <ScreenshotView url={job.screenshotUrl} />}
          </TabsContent>
          <TabsContent value="metadata" className="h-full">
            {job.metadata && <MetadataView meta={job.metadata} />}
          </TabsContent>
          <TabsContent value="logs" className="h-full">
            {job.logs && <LogsView logs={job.logs} />}
          </TabsContent>
        </div>
      </Tabs>
      {footer && (
        <div className="flex items-center justify-end border-t border-border px-5 py-2.5">
          {footer}
        </div>
      )}
    </div>
  )
}
