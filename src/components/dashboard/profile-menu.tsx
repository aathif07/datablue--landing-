"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Compass, CreditCard, UserPlus, LogOut } from "lucide-react"
import { signOut } from "@/lib/use-auth"
import type { Me } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

function Avatar({ name, size = 32 }: { name?: string; size?: number }) {
  const initial = (name ?? "").trim().charAt(0).toUpperCase() || "U"
  return (
    <span
      aria-hidden
      className="flex items-center justify-center rounded-full bg-foreground text-background font-[family-name:var(--font-dot)]"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {initial}
    </span>
  )
}

export function ProfileMenu({ me }: { me: Me | null }) {
  const [open, setOpen] = React.useState(false)
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        !btnRef.current?.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  React.useEffect(() => {
    setOpen(false)
  }, [pathname])

  function handleLogout() {
    signOut()
    router.push("/")
  }

  function onMenuKey(e: React.KeyboardEvent) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>("[data-menu-item]") ?? []
    )
    const idx = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown") {
      items[Math.min(items.length - 1, idx + 1)]?.focus()
      e.preventDefault()
    }
    if (e.key === "ArrowUp") {
      items[Math.max(0, idx - 1)]?.focus()
      e.preventDefault()
    }
    if (e.key === "Home") {
      items[0]?.focus()
      e.preventDefault()
    }
    if (e.key === "End") {
      items[items.length - 1]?.focus()
      e.preventDefault()
    }
  }

  const name = me?.name ?? "—"
  const email = me?.email ?? "…"

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:transition-all motion-safe:duration-200"
      >
        <Avatar name={name} size={32} />
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Profile"
          onKeyDown={onMenuKey}
          className="absolute right-0 top-full mt-2 w-[280px] rounded-2xl border border-border bg-card shadow-[0_12px_48px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.4)] p-2 z-50 motion-safe:animate-[fade-in_0.18s_ease-out]"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar name={name} size={36} />
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-foreground">
                Profile settings
              </p>
              <Link
                href="/settings"
                data-menu-item
                role="menuitem"
                className="block text-sm font-medium text-foreground hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded"
              >
                View profile
              </Link>
              <p className="text-xs text-foreground truncate">{email}</p>
            </div>
          </div>

          <div className="my-1 border-t border-border" />

          <MenuRow icon={Compass} label="Explore APIs" href="/scraper-pool" />
          <MenuRow icon={CreditCard} label="Manage plan" href="/billing" />
          <MenuRow icon={UserPlus} label="Invite teammates" href="/settings?tab=team" />

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            onClick={handleLogout}
            data-menu-item
            role="menuitem"
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive",
              "hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors"
            )}
          >
            <LogOut className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}

function MenuRow({
  icon: Icon,
  label,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
}) {
  return (
    <Link
      href={href}
      data-menu-item
      role="menuitem"
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors"
    >
      <Icon className="size-4" />
      {label}
    </Link>
  )
}
