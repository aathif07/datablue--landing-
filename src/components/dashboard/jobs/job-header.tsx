"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Copy, Download, RotateCw } from "lucide-react"
import { Chip } from "@/components/dashboard/primitives"
import type { Job, JobDetail } from "@/lib/dashboard-api"
import { useToast } from "@/lib/use-toast"
import { cn } from "@/lib/utils"

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.round(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

function fmtDuration(ms?: number) {
  if (!ms) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function statusTone(s: Job["status"]): React.ComponentProps<typeof Chip>["tone"] {
  if (s === "success") return "success"
  if (s === "running") return "accent"
  return "muted"
}

export function JobHeader({
  job,
  onCopy,
  onDownload,
}: {
  job: JobDetail
  onCopy: () => void
  onDownload: () => void
}) {
  const router = useRouter()
  const { push } = useToast()
  const [confirmRerun, setConfirmRerun] = React.useState(false)
  const rerunTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  function back() {
    if (window.history.length > 1) router.back()
    else router.push("/overview")
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(job.url)
      push({ title: "URL copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }

  function rerun() {
    if (!confirmRerun) {
      setConfirmRerun(true)
      rerunTimer.current = setTimeout(() => setConfirmRerun(false), 2200)
      return
    }
    if (rerunTimer.current) clearTimeout(rerunTimer.current)
    setConfirmRerun(false)
    const q = new URLSearchParams({ endpoint: job.endpoint, url: job.url })
    router.push(`/scraping?${q.toString()}`)
  }

  const absolute = new Date(job.createdAt).toLocaleString()

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
      <button
        type="button"
        onClick={back}
        className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ChevronLeft className="size-4" />
        Back
      </button>

      <Chip tone="muted" className="capitalize">{job.endpoint}</Chip>
      <Chip tone={statusTone(job.status)} className="capitalize">{job.status}</Chip>

      <div className="min-w-0 flex-1 flex items-center gap-1.5">
        <p
          className="truncate font-mono text-sm text-foreground"
          title={job.url}
        >
          {job.url}
        </p>
        <button
          type="button"
          onClick={copyUrl}
          aria-label="Copy URL"
          className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span title={absolute} className="text-xs text-foreground">{relTime(job.createdAt)}</span>
        <span className="text-xs text-muted-foreground">·</span>
        <span className="font-mono text-xs text-foreground">{fmtDuration(job.durationMs)}</span>
        <span className="text-xs text-muted-foreground">·</span>
        <span className="font-mono text-xs text-foreground">{job.credits ?? 0} cr</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <ActionButton label="Copy" onClick={onCopy}>
          <Copy className="size-3.5" />
        </ActionButton>
        <ActionButton label="Download" onClick={onDownload}>
          <Download className="size-3.5" />
        </ActionButton>
        <button
          type="button"
          onClick={rerun}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            confirmRerun
              ? "bg-foreground text-background"
              : "border border-border bg-card text-foreground hover:bg-muted"
          )}
        >
          <RotateCw className="size-3.5" />
          {confirmRerun ? "Confirm re-run" : "Re-run"}
        </button>
      </div>
    </header>
  )
}

function ActionButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <div className="group/iconbtn relative">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {children}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] z-50 opacity-0 motion-safe:transition-opacity motion-safe:duration-150 group-hover/iconbtn:opacity-100 group-focus-within/iconbtn:opacity-100"
      >
        {label}
      </span>
    </div>
  )
}
