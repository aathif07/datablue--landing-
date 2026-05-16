"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, ArrowRight } from "lucide-react"

type Tone = "block" | "warn"

export function QuotaBanner({
  tone = "block",
  title,
  description,
  ctaHref = "/billing",
  ctaLabel = "View plans",
}: {
  tone?: Tone
  title: string
  description?: string
  ctaHref?: string
  ctaLabel?: string
}) {
  const isBlock = tone === "block"
  return (
    <div
      role={isBlock ? "alert" : "status"}
      aria-live={isBlock ? "assertive" : "polite"}
      className={
        "mb-4 flex flex-wrap items-start gap-3 rounded-xl border px-4 py-3 text-sm motion-safe:animate-[fade-in_0.18s_ease-out] " +
        (isBlock
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-accent/30 bg-accent/5 text-foreground")
      }
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        {description && <p className="mt-0.5 text-xs opacity-80">{description}</p>}
      </div>
      <Link
        href={ctaHref}
        className={
          "inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium motion-safe:transition-opacity hover:opacity-85 " +
          (isBlock ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background")
        }
      >
        {ctaLabel} <ArrowRight className="size-3" aria-hidden />
      </Link>
    </div>
  )
}
