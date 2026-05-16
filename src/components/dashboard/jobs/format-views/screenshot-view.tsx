"use client"

import * as React from "react"
import { ExternalLink, Maximize2, Minimize2 } from "lucide-react"
import { Skeleton } from "@/components/dashboard/primitives"
import { cn } from "@/lib/utils"

export function ScreenshotView({ url }: { url: string }) {
  const [state, setState] = React.useState<"loading" | "loaded" | "error">("loading")
  const [zoom, setZoom] = React.useState<"fit" | "actual">("fit")
  const [tries, setTries] = React.useState(0)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-end gap-1.5 border-b border-border px-5 py-2.5">
        <button
          type="button"
          onClick={() => setZoom((z) => (z === "fit" ? "actual" : "fit"))}
          aria-label={zoom === "fit" ? "Actual size" : "Fit to view"}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          {zoom === "fit" ? <Maximize2 className="size-3.5" /> : <Minimize2 className="size-3.5" />}
          {zoom === "fit" ? "Actual size" : "Fit"}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open screenshot in new tab"
          className="flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <ExternalLink className="size-3.5" />
        </a>
      </div>
      <div className={cn("flex-1 overflow-auto bg-muted/20", zoom === "fit" ? "p-6 flex items-center justify-center" : "p-6")}>
        {state === "loading" && <Skeleton className="aspect-[16/10] w-full max-w-3xl" />}
        {state === "error" && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-foreground">Could not load screenshot</p>
            <button
              type="button"
              onClick={() => {
                setTries((t) => t + 1)
                setState("loading")
              }}
              className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150"
            >
              Retry
            </button>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={tries}
          src={url}
          alt="Page screenshot"
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            state === "loaded" ? "block" : "hidden",
            zoom === "fit" ? "max-h-full max-w-full object-contain rounded-lg border border-border" : "max-w-none rounded-lg border border-border"
          )}
        />
      </div>
    </div>
  )
}
