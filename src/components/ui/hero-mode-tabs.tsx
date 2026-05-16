"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type HeroModeOption<T extends string> = { id: T; label: string }

export function HeroModeTabs<T extends string>({
  value,
  onChange,
  options,
  className,
  ariaLabel = "Mode",
}: {
  value: T
  onChange: (v: T) => void
  options: ReadonlyArray<HeroModeOption<T>>
  className?: string
  ariaLabel?: string
}) {
  const buttonRefs = React.useRef<Map<T, HTMLButtonElement>>(new Map())
  const [pillStyle, setPillStyle] = React.useState<{ x: number; w: number }>({ x: 0, w: 0 })

  React.useLayoutEffect(() => {
    const btn = buttonRefs.current.get(value)
    if (btn) setPillStyle({ x: btn.offsetLeft, w: btn.offsetWidth })
  }, [value, options])

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("relative inline-flex items-center gap-1", className)}
    >
      <div
        aria-hidden
        className="absolute rounded-full border border-border bg-card shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.3)] motion-safe:transition-all motion-safe:duration-[450ms] motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          left: `${pillStyle.x}px`,
          width: `${pillStyle.w}px`,
          top: 0,
          bottom: 0,
        }}
      />
      {options.map((mode) => {
        const isActive = mode.id === value
        return (
          <button
            key={mode.id}
            ref={(el) => {
              if (el) buttonRefs.current.set(mode.id, el)
              else buttonRefs.current.delete(mode.id)
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(mode.id)}
            className={cn(
              "relative z-10 rounded-full px-5 py-2.5 text-sm font-medium select-none motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              isActive ? "text-foreground" : "text-foreground/70 hover:text-foreground"
            )}
          >
            {mode.label}
          </button>
        )
      })}
    </div>
  )
}
