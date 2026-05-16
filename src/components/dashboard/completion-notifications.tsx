"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CheckCircle2, X, ArrowRight } from "lucide-react"

export interface CompletionNotification {
  id: string
  endpoint: "scrape" | "crawl" | "search" | "map"
  jobId: string
  url: string
  message: string
  createdAt: number
}

export const COMPLETION_EVENT = "datablue-run-completed"

export function dispatchRunCompleted(detail: Omit<CompletionNotification, "id" | "createdAt">) {
  if (typeof window === "undefined") return
  const payload: CompletionNotification = {
    ...detail,
    id: `${detail.jobId}:${Date.now()}`,
    createdAt: Date.now(),
  }
  window.dispatchEvent(new CustomEvent(COMPLETION_EVENT, { detail: payload }))
}

const AUTO_DISMISS_MS = 12000
const MAX_STACK = 3

export function CompletionNotifications() {
  const [items, setItems] = React.useState<CompletionNotification[]>([])
  const pathname = usePathname()

  React.useEffect(() => {
    const onEvent = (e: Event) => {
      const custom = e as CustomEvent<CompletionNotification>
      const n = custom.detail
      if (!n) return
      // Suppress the notification if the user is already on the job's detail page
      if (pathname === `/jobs/${n.jobId}`) return
      setItems((prev) => [n, ...prev.filter((x) => x.jobId !== n.jobId)].slice(0, MAX_STACK))
      window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== n.id))
      }, AUTO_DISMISS_MS)
    }
    window.addEventListener(COMPLETION_EVENT, onEvent as EventListener)
    return () => window.removeEventListener(COMPLETION_EVENT, onEvent as EventListener)
  }, [pathname])

  const dismiss = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id))
  }, [])

  if (items.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-6 top-6 z-[100] flex w-[320px] flex-col gap-2"
    >
      {items.map((n) => (
        <Link
          key={n.id}
          href={`/jobs/${n.jobId}`}
          onClick={() => dismiss(n.id)}
          role="status"
          className="group pointer-events-auto flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-card px-4 py-3 text-sm shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] motion-safe:animate-[slide-in-right_220ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              {n.endpoint} completed
            </p>
            <p className="mt-0.5 truncate font-medium text-foreground" title={n.url || n.message}>
              {n.url || n.message}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100">
              View result <ArrowRight className="size-3" aria-hidden />
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); dismiss(n.id) }}
            className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </Link>
      ))}
      <style>{`
        @keyframes slide-in-right {
          0% { opacity: 0; transform: translateX(24px); }
          100% { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}
