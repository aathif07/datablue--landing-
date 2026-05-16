"use client"

import * as React from "react"
import { Bell, MessageSquare, Menu, Search, Sparkles } from "lucide-react"
import { ProfileMenu } from "./profile-menu"
import type { Me } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

function IconButton({
  label,
  onClick,
  children,
  dot,
}: {
  label: string
  onClick?: () => void
  children: React.ReactNode
  dot?: boolean
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="relative flex size-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {children}
        {dot && (
          <span
            aria-hidden
            className="absolute top-2 right-2 size-1.5 rounded-full bg-accent"
          />
        )}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] z-50 opacity-0 motion-safe:transition-opacity motion-safe:duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {label}
      </span>
    </div>
  )
}

type TopbarSearchHandler = (q: string) => Promise<void>

export function Topbar({
  me,
  onSearch,
  onOpenMobileNav,
  unreadCount = 0,
}: {
  me: Me | null
  onSearch?: TopbarSearchHandler
  onOpenMobileNav?: () => void
  unreadCount?: number
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return
      e.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (onSearch) await onSearch(query.trim())
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="grid h-14 items-center gap-3 px-4 md:px-6 grid-cols-[auto_1fr_auto]">
        <div className="flex items-center">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation"
            className="md:hidden flex size-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Menu className="size-5" />
          </button>
        </div>

        <form onSubmit={submit} className="justify-self-center w-full max-w-[560px]">
          <label className={cn(
            "flex items-center gap-2 h-10 rounded-full border border-border bg-card px-4 motion-safe:transition-all motion-safe:duration-200",
            "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
          )}>
            <Search className="size-4 text-foreground" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anything"
              aria-label="Search"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
            />
            <kbd className="hidden sm:inline font-mono text-[10px] text-muted-foreground/70 border border-border rounded px-1.5 py-0.5">
              Ctrl K
            </kbd>
          </label>
        </form>

        <div className="flex items-center gap-2 justify-self-end">
          <IconButton label="Messages">
            <MessageSquare className="size-4" />
          </IconButton>
          <IconButton label="Notifications" dot={unreadCount > 0}>
            <Bell className="size-4" />
          </IconButton>
          <a
            href="/billing"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3.5 h-9 text-xs font-medium text-accent motion-safe:transition-colors motion-safe:duration-200 hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Sparkles className="size-3.5" />
            Upgrade plan
          </a>
          <ProfileMenu me={me} />
        </div>
      </div>
    </header>
  )
}
