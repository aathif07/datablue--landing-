"use client"

import * as React from "react"

export const DASHBOARD_EVENT = {
  HISTORY: "datablue-history-invalidated",
  PROFILE: "datablue-profile-invalidated",
  API_KEYS: "datablue-api-keys-invalidated",
  LLM_KEYS: "datablue-llm-keys-invalidated",
  PLANS: "datablue-plans-invalidated",
  WEBHOOK: "datablue-webhook-saved",
} as const

export type DashboardEventName = typeof DASHBOARD_EVENT[keyof typeof DASHBOARD_EVENT]

export function emit(name: DashboardEventName): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(name))
}

export const invalidateHistory = () => emit(DASHBOARD_EVENT.HISTORY)
export const invalidateProfile = () => emit(DASHBOARD_EVENT.PROFILE)
export const invalidateApiKeys = () => emit(DASHBOARD_EVENT.API_KEYS)
export const invalidateLlmKeys = () => emit(DASHBOARD_EVENT.LLM_KEYS)
export const invalidatePlans = () => emit(DASHBOARD_EVENT.PLANS)
export const emitWebhookSaved = () => emit(DASHBOARD_EVENT.WEBHOOK)

// Subscribe to one or more dashboard events. Debounces bursts into a single refetch.
export function useDashboardEvent(
  events: DashboardEventName | DashboardEventName[],
  handler: () => void,
  opts?: { debounceMs?: number; alsoOnFocus?: boolean }
): void {
  const handlerRef = React.useRef(handler)
  handlerRef.current = handler
  const names = React.useMemo(
    () => (Array.isArray(events) ? events : [events]),
    [Array.isArray(events) ? events.join("|") : events]
  )
  const debounceMs = opts?.debounceMs ?? 200
  const alsoOnFocus = opts?.alsoOnFocus ?? true
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const fire = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => handlerRef.current(), debounceMs)
    }
    const onVisible = () => { if (document.visibilityState === "visible") fire() }
    names.forEach((n) => window.addEventListener(n, fire))
    if (alsoOnFocus) {
      window.addEventListener("focus", fire)
      document.addEventListener("visibilitychange", onVisible)
    }
    return () => {
      if (timer) clearTimeout(timer)
      names.forEach((n) => window.removeEventListener(n, fire))
      if (alsoOnFocus) {
        window.removeEventListener("focus", fire)
        document.removeEventListener("visibilitychange", onVisible)
      }
    }
  }, [names, debounceMs, alsoOnFocus])
}
