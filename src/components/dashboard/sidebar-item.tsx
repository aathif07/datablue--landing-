"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronRight, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

type BaseProps = {
  icon: React.ComponentType<{ className?: string }>
  label: string
  active?: boolean
  badge?: React.ReactNode
  collapsed?: boolean
}

function RailTooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)] z-50 opacity-0 motion-safe:transition-opacity motion-safe:duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
    >
      {label}
    </span>
  )
}

export function SidebarLeaf({
  icon: Icon,
  label,
  href,
  active,
  badge,
  collapsed,
  external,
  onClick,
}: BaseProps & { href: string; external?: boolean; onClick?: () => void }) {
  const content = (
    <>
      <Icon className={cn("size-4 shrink-0", active ? "text-foreground" : "text-foreground")} />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge && <span className="ml-auto shrink-0">{badge}</span>}
          {external && <ExternalLink className="size-3 text-muted-foreground/70" />}
        </>
      )}
      {collapsed && <RailTooltip label={label} />}
    </>
  )

  const cls = cn(
    "group relative flex items-center gap-2.5 rounded-lg text-sm motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
    collapsed ? "h-10 w-10 justify-center mx-auto" : "h-9 px-3",
    active
      ? "bg-muted text-foreground"
      : "text-foreground hover:bg-muted",
    "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  )

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        aria-label={label}
      >
        {content}
      </a>
    )
  }
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cls}
      aria-current={active ? "page" : undefined}
      aria-label={label}
    >
      {content}
    </Link>
  )
}

export function SidebarGroup({
  icon: Icon,
  label,
  active,
  expanded,
  onToggle,
  collapsed,
  onFlyoutOpen,
  children,
  flyoutAnchorRef,
}: BaseProps & {
  expanded: boolean
  onToggle: () => void
  onFlyoutOpen?: () => void
  children?: React.ReactNode
  flyoutAnchorRef?: React.Ref<HTMLButtonElement>
}) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      if (collapsed) {
        onFlyoutOpen?.()
      } else if (!expanded) {
        onToggle()
      }
      e.preventDefault()
    }
    if (e.key === "ArrowLeft" && expanded && !collapsed) {
      onToggle()
      e.preventDefault()
    }
  }

  return (
    <>
      <button
        ref={flyoutAnchorRef}
        type="button"
        onClick={collapsed ? onFlyoutOpen : onToggle}
        onKeyDown={handleKeyDown}
        onMouseEnter={collapsed ? onFlyoutOpen : undefined}
        onFocus={collapsed ? onFlyoutOpen : undefined}
        aria-expanded={collapsed ? undefined : expanded}
        aria-haspopup={collapsed ? "menu" : undefined}
        aria-label={label}
        className={cn(
          "group relative flex items-center gap-2.5 rounded-lg text-sm w-full motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
          collapsed ? "h-10 w-10 justify-center mx-auto" : "h-9 px-3",
          active
            ? "bg-muted text-foreground"
            : "text-foreground hover:bg-muted",
          "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        )}
      >
        <Icon className={cn("size-4 shrink-0", active ? "text-foreground" : "text-foreground")} />
        {!collapsed && (
          <>
            <span className="flex-1 text-left truncate">{label}</span>
            <ChevronRight
              className={cn(
                "size-3.5 text-muted-foreground/70 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
                expanded && "rotate-90"
              )}
            />
          </>
        )}
        {collapsed && <RailTooltip label={label} />}
      </button>
      {!collapsed && expanded && children && (
        <div
          role="group"
          className="relative ml-[1.625rem] pl-3 my-1 motion-safe:animate-[fade-in_0.18s_ease-out]"
        >
          <span
            aria-hidden
            className="absolute left-0 top-1 bottom-1 w-px bg-border"
          />
          <div className="flex flex-col gap-0.5">{children}</div>
        </div>
      )}
    </>
  )
}

export function SidebarChild({
  label,
  href,
  active,
  onClick,
}: {
  label: string
  href: string
  active?: boolean
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-8 items-center rounded-md px-3 text-sm motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
        active
          ? "bg-muted text-foreground"
          : "text-foreground hover:bg-muted/60",
        "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      )}
    >
      {label}
    </Link>
  )
}
