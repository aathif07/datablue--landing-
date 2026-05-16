"use client"

import * as React from "react"
import { use } from "react"
import Link from "next/link"
import { findApi } from "@/lib/scraper-pool-apis"
import { ApiRunCard } from "@/components/dashboard/scraper-pool/api-run-card"

export default function ScraperPoolDetailPage({
  params,
}: {
  params: Promise<{ provider: string; api: string }>
}) {
  const { provider, api } = use(params)
  const spec = findApi(provider, api)

  if (!spec) {
    return (
      <div className="flex h-[calc(100dvh-7rem)] flex-col items-center justify-center rounded-2xl border border-border bg-card px-12 py-16 text-center">
        <p className="font-[family-name:var(--font-dot)] text-2xl text-foreground">API not found</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {provider} / {api} is not in the scraper pool.
        </p>
        <Link
          href="/scraper-pool"
          className="mt-6 inline-flex h-9 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background hover:opacity-85 motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98]"
        >
          Back to Scraper Pool
        </Link>
      </div>
    )
  }

  return <ApiRunCard spec={spec} />
}
