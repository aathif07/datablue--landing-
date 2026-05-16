"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export function DashCard({
  className,
  children,
  as: As = "div",
}: {
  className?: string
  children: React.ReactNode
  as?: React.ElementType
}) {
  return (
    <As
      className={cn(
        "rounded-2xl border border-border bg-card shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.25)]",
        className
      )}
    >
      {children}
    </As>
  )
}

export function SectionHeader({
  title,
  subtitle,
  right,
  eyebrow,
}: {
  title: string
  subtitle?: string
  right?: React.ReactNode
  eyebrow?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-mono uppercase tracking-wider text-foreground">
            {eyebrow}
          </p>
        )}
        <h1
          className="font-[family-name:var(--font-dot)] leading-[1.1] tracking-tight text-foreground"
          style={{ fontSize: "clamp(26px, 2.4vw, 34px)" }}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm text-foreground max-w-[620px]">{subtitle}</p>}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  )
}

export function MetricTile({
  label,
  value,
  suffix,
  loading,
}: {
  label: string
  value: string | number
  suffix?: string
  loading?: boolean
}) {
  return (
    <DashCard className="px-5 py-5">
      <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">{label}</p>
      {loading ? (
        <div className="mt-3 h-8 w-20 rounded-md bg-muted animate-pulse" />
      ) : (
        <p className="mt-2 font-[family-name:var(--font-dot)] text-3xl leading-none tracking-tight text-foreground">
          {value}
          {suffix && <span className="ml-1 text-base text-foreground">{suffix}</span>}
        </p>
      )}
    </DashCard>
  )
}

export type ChipTone = "muted" | "solid" | "accent" | "success"

const CHIP_TONE_CLS: Record<ChipTone, string> = {
  muted: "border-border bg-card text-foreground",
  solid: "border-border bg-foreground text-background",
  accent: "border-accent/25 bg-accent/10 text-accent",
  success:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
}

export function Chip({
  children,
  tone = "muted",
  className,
}: {
  children: React.ReactNode
  tone?: ChipTone
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        CHIP_TONE_CLS[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("rounded-md bg-muted animate-pulse", className)} />
}

export function InputField({
  label,
  hint,
  error,
  id,
  type = "text",
  ...props
}: {
  label?: string
  hint?: string
  error?: string
  id?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 text-xs font-medium text-foreground">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        {...props}
        className={cn(
          "h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none motion-safe:transition-all motion-safe:duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-foreground/15 focus:border-ring focus:ring-3 focus:ring-ring/30 disabled:opacity-60",
          error && "border-destructive/50 focus:ring-destructive/20",
          props.className
        )}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-foreground/80">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  className?: string
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-card p-1",
        className
      )}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              active
                ? "bg-foreground text-background"
                : "text-foreground"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-md px-2 py-1 text-xs font-medium hover:bg-destructive/10 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string
  body?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center",
        className
      )}
    >
      <p className="font-[family-name:var(--font-dot)] text-lg text-foreground">{title}</p>
      {body && <p className="mt-2 max-w-sm text-sm text-foreground">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
