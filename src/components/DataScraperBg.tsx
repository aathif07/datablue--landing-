"use client"

import { useEffect, useRef } from "react"

export function DataScraperBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isHoveredRef = useRef(false)
  const mousePosRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId: number

    const resize = () => {
      const parent = canvas.parentElement
      if (parent) {
        canvas.width = parent.clientWidth
        canvas.height = parent.clientHeight
      }
    }
    resize()
    window.addEventListener("resize", resize)

    const dataLines = [
      'curl -s "https://api.example.com"',
      'fetch("/api/data")',
      'scrapy crawl -o out.json',
      '// Extracting records...',
      'cheerio.load(html)',
      'page.goto(url)',
      'SELECT * FROM db',
      'JSON.parse(resp)',
      '// 234 records found',
      'axios.get(url)',
      '// 200 OK | 234ms',
      'puppeteer.launch()',
      'bs4.find_all()',
      '// Scraping page 45',
      'elem.textContent',
      '// Found 892 items',
      'driver.find_elem()',
      'headers.get("X-Key")',
      '// Rate limited: 100/min',
    ]

    type Particle = {
      x: number
      y: number
      vx: number
      vy: number
      text: string
      opacity: number
      life: number
      maxLife: number
    }

    const particles: Particle[] = []

    const loop = () => {
      // Fill with white background
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const isHovered = isHoveredRef.current
      const mousePos = mousePosRef.current

      if (!isHovered) {
        particles.length = 0
        animationId = requestAnimationFrame(loop)
        return
      }

      // Spawn particles around mouse
      if (Math.random() < 0.4) {
        const angle = Math.random() * Math.PI * 2
        const radius = 40 + Math.random() * 100
        particles.push({
          x: mousePos.x + Math.cos(angle) * radius,
          y: mousePos.y + Math.sin(angle) * radius,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.4 - Math.random() * 0.6,
          text: dataLines[Math.floor(Math.random() * dataLines.length)],
          opacity: 0,
          life: 0,
          maxLife: 50 + Math.random() * 30,
        })
      }

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.life++

        if (p.life < 8) {
          p.opacity = Math.min(p.opacity + 0.1, 0.85)
        } else {
          const fadeStart = p.maxLife - 12
          if (p.life > fadeStart) {
            p.opacity = Math.max(0, 0.85 * (1 - (p.life - fadeStart) / 12))
          }
        }

        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
          continue
        }

        // White code block
        const textWidth = ctx.measureText(p.text).width + 16
        const blockHeight = 22
        const blockY = p.y - 14

        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`
        ctx.shadowColor = "rgba(0, 0, 0, 0.15)"
        ctx.shadowBlur = 10
        ctx.shadowOffsetY = 3

        ctx.beginPath()
        ctx.roundRect(p.x, blockY, textWidth, blockHeight, 5)
        ctx.fill()

        ctx.shadowColor = "transparent"
        ctx.shadowBlur = 0

        ctx.font = "500 11px 'SF Mono', 'Monaco', 'Inconsolata', monospace"
        ctx.fillStyle = "#1a1a1a"
        ctx.globalAlpha = p.opacity
        ctx.fillText(p.text, p.x + 8, p.y)
      }

      animationId = requestAnimationFrame(loop)
    }

    loop()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener("resize", resize)
    }
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      mousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{ zIndex: 0 }}
      onMouseEnter={() => { isHoveredRef.current = true }}
      onMouseLeave={() => { isHoveredRef.current = false }}
      onMouseMove={handleMouseMove}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  )
}