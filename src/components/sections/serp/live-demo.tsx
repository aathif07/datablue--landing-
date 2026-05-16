"use client"

import * as React from "react"
import { Play, Loader2, Zap, Activity, Bot, KeyRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { SAMPLES, EXAMPLES, colorizeJSON } from "./_constants"

const ENDPOINTS = ["/v1/serp", "/v1/maps", "/v1/images", "/v1/news"]

export function LiveDemo() {
  const [demoQuery, setDemoQuery] = React.useState("best running shoes 2026")
  const [activeExample, setActiveExample] = React.useState("best running shoes 2026")
  const [demoEndpoint, setDemoEndpoint] = React.useState("/v1/serp")
  const [streamedHtml, setStreamedHtml] = React.useState("")
  const [streaming, setStreaming] = React.useState(false)
  const [responseTime, setResponseTime] = React.useState("1.21s")
  const [copyOk, setCopyOk] = React.useState(false)

  const resBodyRef = React.useRef<HTMLDivElement>(null)
  const sectionRef = React.useRef<HTMLElement>(null)
  const streamingRef = React.useRef(false)
  const startedRef = React.useRef(false)

  const stream = React.useCallback(async (q: string) => {
    if (streamingRef.current) return
    streamingRef.current = true
    setStreaming(true)
    const known = SAMPLES[q]
    const r = known
      ? known
      : {
        ...SAMPLES["best running shoes 2026"],
        json: { ...(SAMPLES["best running shoes 2026"].json as Record<string, unknown>), query: q },
      }
    setResponseTime(r.rt)
    const full = colorizeJSON(r.json)
    const chunks = full.match(/(<[^>]+>|[\s\S])/g) || []

    setStreamedHtml('<span class="com">// connecting to api.datablue.com…</span>')
    await new Promise((res) => setTimeout(res, 260))
    setStreamedHtml('<span class="com">// streaming structured JSON…</span>\n')
    await new Promise((res) => setTimeout(res, 180))
    setStreamedHtml("")

    const total = chunks.length
    const dur = 1100
    const start = performance.now()
    let i = 0

    return new Promise<void>((resolve) => {
      function tick(now: number) {
        if (i >= total) {
          setStreamedHtml((prev) => prev + '<span class="stream-cursor"></span>')
          streamingRef.current = false
          setStreaming(false)
          resolve()
          return
        }
        const targetI = Math.min(total, Math.floor(((now - start) / dur) * total))
        if (targetI > i) {
          const frag = chunks.slice(i, targetI).join("")
          setStreamedHtml((prev) => prev + frag)
          if (resBodyRef.current) {
            resBodyRef.current.scrollTop = resBodyRef.current.scrollHeight
          }
          i = targetI
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
  }, [])

  React.useEffect(() => {
    function onRunQuery(e: Event) {
      const detail = (e as CustomEvent<{ query?: string }>).detail
      const q = detail?.query?.trim()
      if (!q) return
      setActiveExample(q)
      setDemoQuery(q)
      startedRef.current = true
      stream(q)
    }
    window.addEventListener("serp:run-query", onRunQuery as EventListener)
    return () => window.removeEventListener("serp:run-query", onRunQuery as EventListener)
  }, [stream])

  React.useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (!("IntersectionObserver" in window)) {
      stream("best running shoes 2026")
      startedRef.current = true
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !startedRef.current) {
            startedRef.current = true
            stream("best running shoes 2026")
            io.disconnect()
          }
        })
      },
      { threshold: 0.15 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [stream])

  const onRun = () => stream(demoQuery)
  const onPickExample = (q: string) => {
    setActiveExample(q)
    setDemoQuery(q)
    stream(q)
  }
  const onCopyResponse = () => {
    const text = resBodyRef.current?.innerText || ""
    navigator.clipboard?.writeText(text).catch(() => { })
    setCopyOk(true)
    setTimeout(() => setCopyOk(false), 1400)
  }

  const inputCls =
    "px-3 py-2.5 border border-serp-line rounded-lg bg-white dark:bg-serp-bg-3 text-[13px] font-mono text-serp-fg outline-none transition-[border-color,box-shadow] duration-200 focus:border-serp-blue focus:shadow-[0_0_0_3px_rgba(26,60,255,0.12)]"
  const labelCls =
    "font-mono text-[10px] tracking-[0.18em] uppercase text-serp-fg-3"

  return (
    <section
      className="mx-auto max-w-[1280px] px-7 pt-12 pb-9 max-[640px]:px-[18px]"
      id="demo"
      ref={sectionRef}
    >
      <div className="reveal text-center mb-[18px] flex flex-col items-center gap-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-1 rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          // Live Sandbox
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-serp-fg font-normal max-[640px]:text-[clamp(36px,10vw,56px)]">
          Try the Google SERP&nbsp;API
          <br />
          right now. <span className="text-serp-blue">No signup.</span>
        </h2>
        <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
          Pick a sample query, hit Run, and watch the structured JSON stream back. The exact response
          your code would receive.
        </p>
      </div>

      <div className="reveal mt-9 border border-serp-line rounded-[14px] bg-white dark:bg-serp-bg-2 overflow-hidden shadow-[0_1px_0_rgba(10,10,10,0.02),0_24px_60px_-28px_rgba(10,10,10,0.18)]">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-3.5 border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 flex-wrap max-[640px]:gap-1">
          <div role="tablist" aria-label="API endpoint" className="contents">
            {ENDPOINTS.map((ep, idx) => (
              <button
                key={ep}
                role="tab"
                aria-selected={demoEndpoint === ep}
                tabIndex={demoEndpoint === ep ? 0 : -1}
                className={cn(
                  "px-3 py-1.5 text-[12.5px] border rounded-[7px] font-mono font-medium transition-all duration-200",
                  demoEndpoint === ep
                    ? "bg-white dark:bg-serp-bg-2 border-serp-line text-serp-fg shadow-[0_1px_0_rgba(10,10,10,0.04)]"
                    : "border-transparent text-serp-fg-2 dark:text-serp-fg-3 hover:bg-white dark:hover:bg-serp-bg-2 hover:border-serp-line hover:text-serp-fg",
                )}
                onClick={() => setDemoEndpoint(ep)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
                  e.preventDefault()
                  const dir = e.key === "ArrowRight" ? 1 : -1
                  const next = (idx + dir + ENDPOINTS.length) % ENDPOINTS.length
                  setDemoEndpoint(ENDPOINTS[next])
                  const target = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                    'button[role="tab"]'
                  )
                  target?.[next]?.focus()
                }}
              >
                {ep}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-2.5 font-mono text-[11px] text-serp-fg-3 max-[640px]:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full shadow-[0_0_0_3px_rgba(16,185,129,0.18)]",
                  streaming
                    ? "bg-amber-400 animate-serp-running"
                    : "bg-serp-green animate-serp-live"
                )}
              />
              {streaming ? (
                <span className="text-amber-400 animate-serp-pulse">
                  {demoEndpoint} · RUNNING
                </span>
              ) : (
                <span>API STATUS · OPERATIONAL</span>
              )}
            </span>
          </div>
        </div>

        {/* Body — request + response.
            Fixed lg height = natural height of the Request column with all 4 example
            rows visible. Response column matches it and scrolls its res-body internally. */}
        <div className="grid lg:grid-cols-[1fr_1.2fr] grid-cols-1 lg:h-[510px]">
          {/* Request */}
          <div className="lg:border-r lg:border-b-0 border-b border-serp-line flex flex-col bg-serp-bg dark:bg-serp-bg-2 min-w-0">
            <div className="px-4.5 py-3.5 flex items-center justify-between border-b border-serp-line dark:bg-serp-bg-3">
              <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-serp-fg-3">
                // Request
              </span>
              <button
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12px] font-medium font-sans border transition-all duration-200",
                  streaming
                    ? "bg-serp-blue text-white border-serp-blue"
                    : "bg-[#0a0a0a] text-white border-transparent hover:bg-[#1a1a1a] dark:bg-serp-blue-soft dark:text-serp-blue dark:border-serp-blue dark:hover:bg-serp-blue dark:hover:text-white",
                )}
                onClick={onRun}
              >
                {streaming ? (
                  <Loader2 size={13} className="animate-serp-spin" />
                ) : (
                  <Play size={12} fill="currentColor" />
                )}
                {streaming ? "Running…" : "Run query"}
              </button>
            </div>
            <div className="px-4.5 py-4 flex flex-col gap-2.5">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Query</label>
                <input
                  className={inputCls}
                  value={demoQuery}
                  onChange={(e) => setDemoQuery(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Engine</label>
                  <select className={inputCls} defaultValue="google">
                    <option>google</option>
                    <option>google_maps</option>
                    <option>google_images</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Device</label>
                  <select className={inputCls} defaultValue="desktop">
                    <option>desktop</option>
                    <option>mobile</option>
                    <option>tablet</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Location</label>
                  <input className={inputCls} defaultValue="United States" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Domain</label>
                  <select className={inputCls} defaultValue="google.com">
                    <option>google.com</option>
                    <option>google.co.in</option>
                    <option>google.de</option>
                    <option>google.co.jp</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-4.5 pb-4 flex flex-col gap-1.5">
              <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-serp-fg-3 mb-1">
                Pre-loaded examples
              </div>
              <div className="flex flex-col gap-1">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.q}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 border rounded-lg text-[12.5px] text-left transition-all duration-150 font-sans w-full",
                      activeExample === e.q
                        ? "border-serp-blue bg-serp-blue-soft text-serp-fg"
                        : "border-serp-line bg-white dark:bg-serp-bg-2 text-serp-fg-2 hover:border-serp-blue hover:bg-serp-blue-soft hover:text-serp-fg",
                    )}
                    onClick={() => onPickExample(e.q)}
                  >
                    <span>{e.q}</span>
                    <span className="font-mono text-[9.5px] text-serp-fg-4 tracking-[0.14em] uppercase">
                      {e.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Response */}
          <div className="demo-res flex flex-col bg-[#0b0b0e] text-[#e8e8e2] relative min-h-0 overflow-hidden lg:min-h-0 max-lg:min-h-[480px]">
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/[.07]">
              <div className="flex gap-1.5">
                <span className="w-[7px] h-[7px] rounded-full bg-white/10" />
                <span className="w-[7px] h-[7px] rounded-full bg-white/10" />
                <span className="w-[7px] h-[7px] rounded-full bg-white/10" />
              </div>
              <span className="font-mono text-[11px] text-white/55 tracking-[0.08em]">
                response.json
              </span>
              <button
                className={cn(
                  "font-mono text-[10.5px] px-2 py-1 border rounded-md tracking-[0.14em] uppercase transition-all duration-200",
                  copyOk
                    ? "text-[#86efac] border-[#86efac]/40"
                    : "text-white/55 border-white/10 hover:text-white hover:border-white/30",
                )}
                onClick={onCopyResponse}
              >
                {copyOk ? "✓ copied" : "copy"}
              </button>
            </div>
            <div
              className="res-body flex-1 px-5 py-4 font-mono text-[12.5px] leading-[1.65] overflow-auto whitespace-pre relative"
              style={{ tabSize: 2 }}
              ref={resBodyRef}
              role="status"
              aria-live="polite"
              aria-busy={streaming}
              aria-label="API response"
              dangerouslySetInnerHTML={{ __html: streamedHtml }}
            />
            <div className="flex items-center gap-4.5 px-4.5 py-2.5 border-t border-white/[.07] font-mono text-[11px] text-white/55 tracking-[0.05em] flex-wrap max-[640px]:gap-2.5 max-[640px]:text-[10px]">
              <span className="flex items-center gap-1.5">
                <Zap size={12} strokeWidth={1.8} className="opacity-80" /> Response:{" "}
                <strong className="text-[#86efac] font-medium">{responseTime}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Activity size={12} strokeWidth={1.8} className="opacity-80" /> Status:{" "}
                <strong className="text-[#86efac] font-medium">200 OK</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Bot size={12} strokeWidth={1.8} className="opacity-80" /> Tokens vs raw HTML:{" "}
                <strong className="font-medium" style={{ color: "#86efac" }}>
                  −82%
                </strong>
              </span>
              <span className="flex items-center gap-1.5">
                <KeyRound size={12} strokeWidth={1.8} className="opacity-80" /> Credits used:{" "}
                <strong className="text-white font-medium">1</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Runtime-injected JSON syntax classes (added by colorizeJSON) +
          stream cursor. Scoped to .res-body so it never leaks. */}
      <style>{`
        .res-body .key { color: #7dd3fc; }
        .res-body .str { color: #a5f3a1; }
        .res-body .num { color: #fbbf24; }
        .res-body .com { color: rgba(255,255,255,0.36); font-style: italic; }
        .res-body .punct { color: rgba(255,255,255,0.45); }
        .res-body .stream-cursor {
          display: inline-block;
          width: 7px;
          height: 14px;
          background: #86efac;
          vertical-align: -2px;
          animation: serp-blink 1s steps(2) infinite;
          margin-left: 1px;
        }
        @keyframes serp-running {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes serp-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .animate-serp-running {
          animation: serp-running 0.8s ease-in-out infinite;
        }
        .animate-serp-pulse {
          animation: serp-pulse 0.8s ease-in-out infinite;
        }
        .res-body::-webkit-scrollbar { width: 8px; height: 8px; }
        .res-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 999px; }
        .res-body::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </section>
  )
}
