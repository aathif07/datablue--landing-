"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export function SidebarUploadCard({ collapsed }: { collapsed: boolean }) {
  const router = useRouter()
  const [hover, setHover] = React.useState(false)

  function goWithUrl(url?: string) {
    const q = url ? `?endpoint=scrape&url=${encodeURIComponent(url)}` : "?endpoint=scrape"
    router.push(`/scraping${q}`)
  }

  async function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setHover(false)
    const text = e.dataTransfer.getData("text/plain")?.trim()
    if (text) {
      goWithUrl(text)
      return
    }
    const file = e.dataTransfer.files?.[0]
    if (file) {
      try {
        const content = await file.text()
        const firstUrl = content.match(/https?:\/\/\S+/)?.[0]
        goWithUrl(firstUrl)
      } catch {
        goWithUrl()
      }
    }
  }

  if (collapsed) {
    return (
      <button
        type="button"
        aria-label="Start a job"
        title="Start a job"
        onClick={() => goWithUrl()}
        className="flex size-10 items-center justify-center rounded-full bg-foreground text-background motion-safe:transition-all motion-safe:duration-300 hover:opacity-85 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Plus className="size-4" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => goWithUrl()}
      onDragOver={(e) => {
        e.preventDefault()
        setHover(true)
      }}
      onDragLeave={() => setHover(false)}
      onDrop={onDrop}
      className={cn(
        "group flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center motion-safe:transition-all motion-safe:duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        hover ? "border-foreground/40 bg-muted" : "border-border bg-card hover:bg-muted/60",
        "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-300 group-hover:scale-[1.04]">
        <Plus className="size-4" />
      </span>
      <span className="text-sm font-medium text-foreground">Start a job</span>
      <span className="text-xs text-foreground">Paste a URL or drop a sitemap</span>
    </button>
  )
}
