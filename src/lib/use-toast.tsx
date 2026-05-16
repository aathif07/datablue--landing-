"use client"

import * as React from "react"

type Toast = { id: number; title: string; description?: string; tone?: "default" | "success" | "error" }

const ctx = React.createContext<{
  push: (t: Omit<Toast, "id">) => void
  toasts: Toast[]
  dismiss: (id: number) => void
} | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([])
  const dismiss = React.useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])
  const push = React.useCallback(
    (t: Omit<Toast, "id">) => {
      const id = Date.now() + Math.random()
      setToasts((cur) => [...cur, { ...t, id }])
      setTimeout(() => dismiss(id), 3200)
    },
    [dismiss]
  )
  return (
    <ctx.Provider value={{ push, toasts, dismiss }}>
      {children}
      <ToastRegion />
    </ctx.Provider>
  )
}

export function useToast() {
  const c = React.useContext(ctx)
  if (!c) {
    return {
      push: () => {},
      toasts: [],
      dismiss: () => {}
    }
  }
  return c
}

function ToastRegion() {
  const c = React.useContext(ctx)
  if (!c) return null
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-6 right-6 z-[100] flex w-[320px] flex-col gap-2"
    >
      {c.toasts.map((t) => (
        <div
          key={t.id}
          role={t.tone === "error" ? "alert" : "status"}
          aria-live={t.tone === "error" ? "assertive" : "polite"}
          className={[
            "pointer-events-auto rounded-xl border bg-card px-4 py-3 text-sm shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] transition-all",
            t.tone === "error"
              ? "border-destructive/30 text-destructive"
              : t.tone === "success"
              ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : "border-border text-foreground",
          ].join(" ")}
        >
          {t.title}
          {t.description && <div className="mt-0.5 text-xs opacity-80">{t.description}</div>}
        </div>
      ))}
    </div>
  )
}
