"use client"

import * as React from "react"
import { RefreshCw } from "lucide-react"

export function RetryBanner({
  title = "Couldn't load",
  description,
  onRetry,
}: {
  title?: string
  description?: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground"
    >
      <RefreshCw className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        {description && <p className="mt-0.5 text-xs opacity-80">{description}</p>}
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium hover:bg-muted motion-safe:transition-colors"
      >
        Retry
      </button>
    </div>
  )
}
