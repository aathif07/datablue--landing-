"use client"

import * as React from "react"

const LS_KEY = "datablue.sidebar.collapsed"
const COOKIE_KEY = "datablue_sidebar_collapsed"

function writeCookie(v: boolean) {
  if (typeof document === "undefined") return
  document.cookie = `${COOKIE_KEY}=${v ? "1" : "0"}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
}

export function useSidebarState(initialCollapsed = false) {
  const [collapsed, setCollapsed] = React.useState(initialCollapsed)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_KEY)
      if (stored !== null) setCollapsed(stored === "1")
    } catch {}
    setHydrated(true)
  }, [])

  const toggle = React.useCallback(() => {
    setCollapsed((c) => {
      const next = !c
      try {
        localStorage.setItem(LS_KEY, next ? "1" : "0")
      } catch {}
      writeCookie(next)
      return next
    })
  }, [])

  const set = React.useCallback((v: boolean) => {
    setCollapsed(v)
    try {
      localStorage.setItem(LS_KEY, v ? "1" : "0")
    } catch {}
    writeCookie(v)
  }, [])

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "[") return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [toggle])

  return { collapsed, toggle, set, hydrated }
}
