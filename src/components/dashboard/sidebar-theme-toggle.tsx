"use client"

import * as React from "react"
import { Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"
import { useThemeTransition } from "@/lib/use-theme-transition"
import { cn } from "@/lib/utils"

export function SidebarThemeToggle({ collapsed }: { collapsed: boolean }) {
  const { resolvedTheme } = useTheme()
  const { setTheme } = useTheme()
  const { toggleTheme } = useThemeTransition()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === "dark"

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light" : "Switch to dark"}
        title={isDark ? "Switch to light" : "Switch to dark"}
        className="flex size-10 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted motion-safe:transition-all motion-safe:duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="flex w-full items-center gap-1 rounded-full border border-border bg-card p-1"
    >
      <button
        type="button"
        role="radio"
        aria-checked={!isDark}
        onClick={() => setTheme("light")}
        className={cn(
          "flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          !isDark ? "bg-foreground text-background" : "text-foreground"
        )}
      >
        <Sun className="size-3.5" />
        Light
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isDark}
        onClick={() => setTheme("dark")}
        className={cn(
          "flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isDark ? "bg-foreground text-background" : "text-foreground"
        )}
      >
        <Moon className="size-3.5" />
        Dark
      </button>
    </div>
  )
}
