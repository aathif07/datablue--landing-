"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export function GroupHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-[10px] font-mono uppercase tracking-wider text-foreground">{children}</p>
  )
}

export function SwitchRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <label htmlFor={id} className="text-sm text-foreground cursor-pointer">
        {label}
      </label>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          checked ? "bg-foreground" : "bg-muted"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-background shadow-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
            checked ? "translate-x-[18px]" : "translate-x-[2px]"
          )}
        />
      </button>
    </div>
  )
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  unit,
  helper,
}: {
  id: string
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  unit: string
  helper?: string
}) {
  const [local, setLocal] = React.useState(String(value))
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setLocal(String(value))
  }, [value])

  function commit() {
    const n = Number(local)
    if (Number.isNaN(n)) {
      setError("Must be a number")
      return
    }
    const clamped = Math.min(max, Math.max(min, n))
    if (clamped !== n) {
      setError(`Clamped to ${min}–${max}`)
    } else {
      setError(null)
    }
    setLocal(String(clamped))
    onChange(clamped)
  }

  const hId = `${id}-h`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 motion-safe:transition-all motion-safe:duration-200 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={commit}
          aria-describedby={helper ? hId : undefined}
          className="flex-1 bg-transparent py-0.5 text-sm font-mono text-foreground outline-none"
        />
        <span className="text-xs font-mono text-muted-foreground">{unit}</span>
      </div>
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : helper ? (
        <p id={hId} className="text-xs text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  )
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  mono = false,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none motion-safe:transition-all motion-safe:duration-200 focus:border-ring focus:ring-3 focus:ring-ring/30",
          mono && "font-mono"
        )}
      />
    </div>
  )
}
