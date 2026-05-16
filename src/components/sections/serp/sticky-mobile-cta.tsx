"use client"

import { useEffect, useState } from "react"
import { X, ArrowRight } from "lucide-react"

const STORAGE_KEY = "serp_cta_dismissed"
const DISMISS_DAYS = 7
const SCROLL_THRESHOLD = 600

export function StickyMobileCta() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Honor 7-day dismissal
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const ts = parseInt(raw, 10)
        if (!Number.isNaN(ts)) {
          const ageDays = (Date.now() - ts) / (1000 * 60 * 60 * 24)
          if (ageDays < DISMISS_DAYS) {
            return // stay hidden, no listener attached
          }
        }
      }
    } catch {
      // localStorage unavailable; fall through
    }

    const onScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()))
    } catch {
      // ignore
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-stretch h-14 shadow-[0_-4px_16px_rgba(0,0,0,0.18)] bg-[#1a3cff] text-white dark:bg-foreground dark:text-background"
      role="region"
      aria-label="Get free API key"
    >
      <a
        href="/signup"
        className="flex items-center justify-center gap-2 basis-[70%] font-medium text-sm tracking-tight"
        style={{ fontFamily: "Geist, sans-serif" }}
      >
        Get free API key
        <ArrowRight className="w-4 h-4" strokeWidth={2} />
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="flex items-center justify-center basis-[30%] border-l border-white/20 dark:border-background/20 hover:bg-white/10 dark:hover:bg-background/10 transition-colors"
      >
        <X className="w-5 h-5" strokeWidth={2} />
      </button>
    </div>
  )
}
