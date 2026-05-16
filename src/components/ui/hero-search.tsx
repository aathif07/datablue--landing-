"use client"

import * as React from "react"
import { ArrowRightMd } from "react-coolicons"
import { cn } from "@/lib/utils"

export type HeroSearchProps = {
  value: string
  onChange: (v: string) => void
  onSubmit?: () => void
  placeholder?: string
  srLabel?: string
  loading?: boolean
  disabled?: boolean
  trailing?: React.ReactNode
  submitOverride?: React.ReactNode
  className?: string
}

export function HeroSearch({
  value,
  onChange,
  onSubmit,
  placeholder,
  srLabel = "Search",
  loading = false,
  disabled = false,
  trailing,
  submitOverride,
  className,
}: HeroSearchProps) {
  const inputId = React.useId()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!loading && !disabled) onSubmit?.()
  }

  return (
    <form onSubmit={handleSubmit} className={cn("w-full", className)}>
      <label htmlFor={inputId} className="sr-only">
        {srLabel}
      </label>
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 motion-safe:transition-all motion-safe:duration-300 hover:border-foreground/15",
          "shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]",
          "focus-within:shadow-[0_8px_40px_rgba(0,0,0,0.14)] dark:focus-within:shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
        )}
      >
        <span
          aria-hidden
          className="flex-shrink-0 font-[family-name:var(--font-mono)] text-base text-foreground/40 motion-safe:animate-[blink_1.1s_step-end_infinite]"
          style={{ lineHeight: 1 }}
        >
          {">_"}
        </span>
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground/50 outline-none"
        />
        {trailing}
        {submitOverride ?? (
          <button
            type="submit"
            aria-label="Submit"
            disabled={disabled || loading}
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-foreground text-background motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-80 active:scale-[0.94] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {loading ? (
              <span
                aria-hidden
                className="size-4 rounded-full border-2 border-background/30 border-t-background motion-safe:animate-spin"
              />
            ) : (
              <ArrowRightMd className="size-5" />
            )}
          </button>
        )}
      </div>
    </form>
  )
}
