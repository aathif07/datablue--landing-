"use client"

import * as React from "react"
import createGlobe from "cobe"

/**
 * Globe — auto-rotating 3D globe rendered to a <canvas> via `cobe`.
 * Aceternity-style config, theme-aware.
 */
export function Globe() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const phiRef = React.useRef(0)
  const [isDark, setIsDark] = React.useState(false)

  React.useEffect(() => {
    if (typeof document === "undefined") return
    const html = document.documentElement
    const sync = () => setIsDark(html.classList.contains("dark"))
    sync()
    const obs = new MutationObserver(sync)
    obs.observe(html, { attributes: true, attributeFilter: ["class"] })
    return () => obs.disconnect()
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const SIZE = 360 // CSS px
    canvas.style.width = `${SIZE}px`
    canvas.style.height = `${SIZE}px`
    canvas.width = SIZE * 2
    canvas.height = SIZE * 2

    const markers: { location: [number, number]; size: number }[] = [
      { location: [40.7128, -74.006], size: 0.06 }, // New York
      { location: [51.5074, -0.1278], size: 0.06 }, // London
      { location: [52.52, 13.405], size: 0.05 }, // Berlin
      { location: [9.9252, 78.1198], size: 0.08 }, // Madurai
      { location: [35.6762, 139.6503], size: 0.06 }, // Tokyo
      { location: [-23.5505, -46.6333], size: 0.05 }, // São Paulo
      { location: [-33.8688, 151.2093], size: 0.05 }, // Sydney
      { location: [37.7749, -122.4194], size: 0.05 }, // San Francisco
      { location: [48.8566, 2.3522], size: 0.05 }, // Paris
      { location: [1.3521, 103.8198], size: 0.05 }, // Singapore
      { location: [-26.2041, 28.0473], size: 0.04 }, // Johannesburg
      { location: [55.7558, 37.6173], size: 0.04 }, // Moscow
      { location: [19.4326, -99.1332], size: 0.04 }, // Mexico City
      { location: [25.2048, 55.2708], size: 0.04 }, // Dubai
    ]

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: SIZE * 2,
      height: SIZE * 2,
      phi: 0,
      theta: 0.3,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: isDark ? [0.55, 0.6, 0.75] : [0.3, 0.3, 0.3],
      markerColor: [0.1, 0.55, 1],
      glowColor: isDark ? [0.5, 0.6, 0.95] : [1, 1, 1],
      markers,
      onRender: (state) => {
        state.phi = phiRef.current
        phiRef.current += 0.005
      },
    })

    canvas.style.opacity = "0"
    canvas.style.transition = "opacity 700ms ease"
    requestAnimationFrame(() => {
      canvas.style.opacity = "1"
    })

    return () => {
      globe.destroy()
    }
  }, [isDark])

  return (
    <div className="globe-stage">
      <canvas ref={canvasRef} className="globe-canvas" />
    </div>
  )
}
