"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

export function LandingSections() {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(5000)
  const { resolvedTheme } = useTheme()

  // Listen for height messages — always, independent of iframe readiness
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "iframe-height" && typeof e.data.height === "number") {
        setHeight(e.data.height)
      }
      if (e.data?.type === "theme-request") {
        iframeRef.current?.contentWindow?.postMessage(
          { type: "theme-change", theme: resolvedTheme },
          "*"
        )
      }
    }
    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [resolvedTheme])

  // Sync theme to iframe when theme changes
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe?.contentWindow) return
    iframe.contentWindow.postMessage(
      { type: "theme-change", theme: resolvedTheme },
      "*"
    )
  }, [resolvedTheme])

  return (
    <iframe
      ref={iframeRef}
      src="/api/landing-sections"
      title="DataBlue Features"
      scrolling="no"
      style={{
        width: "100%",
        height: `${height}px`,
        border: "none",
        display: "block",
        overflow: "hidden",
      }}
    />
  )
}
