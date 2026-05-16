"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/use-auth"
import { useSidebarState } from "@/lib/use-sidebar-state"
import { ToastProvider } from "@/lib/use-toast"
import { ScrapingRunProvider } from "@/lib/use-scraping-run"
import { Sidebar } from "./sidebar"
import { Topbar } from "./topbar"
import { getQuota,
  getMe, getSubscription, PROFILE_INVALIDATED_EVENT, invalidateProfile, type Me } from "@/lib/dashboard-api"

export function DashboardShell({
  children,
  initialCollapsed,
}: {
  children: React.ReactNode
  initialCollapsed: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoggedIn, mounted } = useAuth()
  const { collapsed, toggle } = useSidebarState(initialCollapsed)

  const [me, setMe] = React.useState<Me | null>(null)
  const [planName, setPlanName] = React.useState("Free")
  const [quota, setQuota] = React.useState<{used: number; included: number} | null>(null)
  React.useEffect(() => { getQuota().then((q: any) => setQuota({ used: Number(q?.used||0), included: Number(q?.included||0) })).catch(() => {}) }, [])
  React.useEffect(() => {
    const refetch = () => getQuota().then((q: any) => setQuota({ used: Number(q?.used||0), included: Number(q?.included||0) })).catch(() => {})
    window.addEventListener('datablue-history-invalidated', refetch)
    window.addEventListener('datablue-profile-invalidated', refetch)
    return () => {
      window.removeEventListener('datablue-history-invalidated', refetch)
      window.removeEventListener('datablue-profile-invalidated', refetch)
    }
  }, [])
  const __quotaReached = !!quota && quota.included > 0 && quota.used >= quota.included
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const drawerRef = React.useRef<HTMLDivElement>(null)
  const lastFocusRef = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    if (!mounted) return
    if (!isLoggedIn) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
    }
  }, [mounted, isLoggedIn, router, pathname])

  React.useEffect(() => {
    if (!isLoggedIn) return
    let cancelled = false
    getMe().then((m) => {
      if (cancelled) return
      setMe(m)
      if (m?.plan) setPlanName(m.plan)
    })
    getSubscription().then((s) => {
      if (!cancelled && s && s.planSlug && s.planSlug !== "free") setPlanName(s.planSlug)
    })
    return () => {
      cancelled = true
    }
  }, [isLoggedIn])

  React.useEffect(() => {
    if (!isLoggedIn) return
    const onHistory = () => {
      // Sidebar shows plan+credits; refresh subscription so chip updates after runs.
      import("@/lib/dashboard-api").then(({ getSubscription }) => {
        getSubscription().then((s) => { if (s && s.planSlug && s.planSlug !== "free") setPlanName(s.planSlug) })
      })
    }
    window.addEventListener("datablue-history-invalidated", onHistory)
    return () => window.removeEventListener("datablue-history-invalidated", onHistory)
  }, [isLoggedIn])

  React.useEffect(() => {
    if (!isLoggedIn) return
    const refresh = () => {
      getMe().then((m) => {
        if (m?.plan) setPlanName(m.plan)
        setMe(m)
      })
      getSubscription().then((s) => { if (s && s.planSlug && s.planSlug !== "free") setPlanName(s.planSlug) })
    }
    const onFocus = () => refresh()
    const onVisible = () => { if (document.visibilityState === "visible") refresh() }
    const onInv = () => refresh()
    window.addEventListener("focus", onFocus)
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener(PROFILE_INVALIDATED_EVENT, onInv)
    return () => {
      window.removeEventListener("focus", onFocus)
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener(PROFILE_INVALIDATED_EVENT, onInv)
    }
  }, [isLoggedIn])

  React.useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (!mobileOpen) return
    lastFocusRef.current = document.activeElement as HTMLElement | null
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const focusables = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a, button, [tabindex]:not([tabindex="-1"]), input, select, textarea'
        ) ?? []
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null)

    const initial = focusables()[0]
    initial?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        setMobileOpen(false)
        return
      }
      if (e.key !== "Tab") return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)

    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = originalOverflow
      lastFocusRef.current?.focus?.()
    }
  }, [mobileOpen])


  if (!mounted || !isLoggedIn) {
    return (
      <div role="status" aria-label="Loading dashboard" className="min-h-[100dvh] flex items-center justify-center bg-background">
        <div className="size-8 rounded-full border-2 border-border border-t-foreground animate-spin" />
      </div>
    )
  }

  return (
    <ToastProvider>
      <ScrapingRunProvider>
      <div className="min-h-[100dvh] bg-background text-foreground flex">
        <div className="hidden md:flex sticky top-0 self-start h-[100dvh]">
          <Sidebar collapsed={collapsed} onToggle={toggle} planName={planName} role={me?.role} />
        </div>

        {mobileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Primary navigation"
            className="fixed inset-0 z-50 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
            <div
              ref={drawerRef}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 top-0 h-full shadow-2xl motion-safe:animate-[fade-in_0.18s_ease-out] outline-none"
            >
              <Sidebar
                collapsed={false}
                onToggle={() => setMobileOpen(false)}
                planName={planName}
                role={me?.role}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col">
          <Topbar me={me} onOpenMobileNav={() => setMobileOpen(true)} />
          <main className="flex-1 min-w-0">
            <div className="w-full px-4 py-8 md:px-8 md:py-10">{children}</div>
          </main>
        </div>
      </div>
      </ScrapingRunProvider>
    </ToastProvider>
  )
}
