"use client"

import * as React from "react"
import { SidebarChild } from "./sidebar-item"

export type FlyoutChild = { label: string; href: string; active?: boolean }

export function SidebarFlyout({
  title,
  items,
  anchorRect,
  onClose,
}: {
  title: string
  items: FlyoutChild[]
  anchorRect: DOMRect | null
  onClose: () => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDoc)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onDoc)
    }
  }, [onClose])

  React.useEffect(() => {
    const first = ref.current?.querySelector<HTMLElement>("[data-flyout-item]")
    first?.focus()
  }, [])

  if (!anchorRect) return null
  const top = anchorRect.top
  const left = anchorRect.right + 12

  function onEnter() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
  }
  function onLeave() {
    closeTimer.current = setTimeout(onClose, 140)
  }

  function handleKey(e: React.KeyboardEvent) {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-flyout-item]") ?? [])
    const idx = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown") {
      items[Math.min(items.length - 1, idx + 1)]?.focus()
      e.preventDefault()
    }
    if (e.key === "ArrowUp") {
      items[Math.max(0, idx - 1)]?.focus()
      e.preventDefault()
    }
    if (e.key === "ArrowLeft") onClose()
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={title}
      onKeyDown={handleKey}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ top, left }}
      className="fixed z-50 w-[220px] rounded-xl border border-border bg-card shadow-[0_12px_48px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.4)] p-2 motion-safe:animate-[fade-in_0.18s_ease-out]"
    >
      <p className="px-3 pt-1 pb-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
        {title}
      </p>
      <div className="flex flex-col gap-0.5">
        {items.map((c) => (
          <span key={c.href} data-flyout-item tabIndex={-1}>
            <SidebarChild label={c.label} href={c.href} active={c.active} onClick={onClose} />
          </span>
        ))}
      </div>
    </div>
  )
}
