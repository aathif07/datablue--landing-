"use client"

import * as React from "react"
import { SlidersHorizontal } from "lucide-react"

export const ConfigureTrigger = React.forwardRef<
  HTMLButtonElement,
  {
    open: boolean
    onClick: () => void
    active: boolean
    disabled?: boolean
  }
>(function ConfigureTrigger({ open, onClick, active, disabled }, ref) {
  return (
    <div className="group relative">
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label="Configure"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card text-foreground motion-safe:transition-colors motion-safe:duration-200 hover:bg-muted active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <SlidersHorizontal className="size-4" />
        {active && (
          <span
            aria-hidden
            className="absolute top-2 right-2 size-1.5 rounded-full bg-accent"
          />
        )}
      </button>
      {!disabled && (
        <span
          role="tooltip"
          className="pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] z-50 opacity-0 motion-safe:transition-opacity motion-safe:duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
        >
          Configure
        </span>
      )}
    </div>
  )
})
