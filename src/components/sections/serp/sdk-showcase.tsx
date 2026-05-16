"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { SDK_CODE, SDK_INSTALL, SDK_LANGS } from "./_constants"

export function SdkShowcase() {
  const [lang, setLang] = React.useState("python")
  const [copyOk, setCopyOk] = React.useState(false)
  const [copyCodeOk, setCopyCodeOk] = React.useState(false)

  const onCopyInstall = () => {
    navigator.clipboard?.writeText(SDK_INSTALL[lang]).catch(() => {})
    setCopyOk(true)
    setTimeout(() => setCopyOk(false), 1400)
  }

  const onCopyCode = () => {
    // Strip HTML tags for clean copying
    const rawCode = SDK_CODE[lang]
      .replace(/<[^>]*>?/gm, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
    
    navigator.clipboard?.writeText(rawCode).catch(() => {})
    setCopyCodeOk(true)
    setTimeout(() => setCopyCodeOk(false), 1400)
  }

  return (
    <section className="relative w-full pt-4 pb-20 bg-white dark:bg-serp-bg">
      <div className="mx-auto max-w-[1280px] px-7 max-[640px]:px-[18px]">
        <div className="reveal text-center mb-[18px] flex flex-col items-center gap-[18px]">
          <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-1 rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
            // SDKs
          </span>
          <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-serp-fg font-normal">
            Production-ready Google SERP API <span className="text-serp-blue">SDKs</span>
            <br />
            for every language.
          </h2>
          <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
            Developers don't buy on marketing copy — they buy on whether they can ship in 60 seconds.
            Pick a language and copy.
          </p>
        </div>

        <div className="mt-9 border border-serp-line rounded-[14px] bg-white dark:bg-serp-bg-2 overflow-hidden shadow-sm">
          {/* Tabs */}
          <div className="flex border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 max-[640px]:overflow-x-auto max-[640px]:flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SDK_LANGS.map((l) => (
              <button
                key={l.id}
                className={cn(
                  "px-5 py-3.5 font-mono text-[12px] tracking-[0.06em] border-r border-serp-line transition-all duration-200 relative cursor-pointer flex-shrink-0 max-[640px]:px-4 max-[640px]:text-[11.5px]",
                  lang === l.id
                    ? "text-serp-fg bg-white dark:bg-serp-bg-2 after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-px after:h-0.5 after:bg-serp-blue"
                    : "text-serp-fg-3 hover:text-serp-fg",
                )}
                onClick={() => setLang(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-[1.4fr_1fr] grid-cols-1">
            {/* Left: Code Block with Stable Height */}
            <div className="relative h-[460px] bg-[#0b0b0e] overflow-hidden group">
              {/* Copy Code Button */}
              <button
                onClick={onCopyCode}
                className={cn(
                  "absolute top-4 right-4 z-10 font-mono text-[10px] px-2.5 py-1.5 border rounded-md tracking-[0.05em] uppercase transition-all duration-200 backdrop-blur-md flex items-center gap-2",
                  copyCodeOk
                    ? "text-[#86efac] border-[#86efac]/40 bg-[#86efac]/10"
                    : "text-white/70 border-white/20 hover:text-white hover:border-white/40 bg-white/5",
                )}
              >
                {copyCodeOk ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>copied</span>
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span>copy</span>
                  </>
                )}
              </button>

              <pre
                key={lang}
                className="sdk-code animate-serp-fadein px-5 py-6 text-[#e8e8e2] font-mono text-[13px] leading-[1.7] whitespace-pre overflow-auto h-full m-0 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.1)_transparent]"
                dangerouslySetInnerHTML={{ __html: SDK_CODE[lang] }}
              />
            </div>

            {/* Right: Features & Install */}
            <div className="sdk-side p-6 bg-white dark:bg-serp-bg-2 flex flex-col gap-3 lg:border-l border-serp-line max-lg:border-t">
              <h4 className="font-mono text-[10.5px] tracking-[0.18em] text-serp-fg-3 uppercase font-medium mb-1">
                // Every SDK includes
              </h4>
              <div className="flex flex-col gap-1">
                <SdkFeature
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />
                    </svg>
                  }
                  title="TypeScript / typed defs"
                  desc="Auto-completion in your IDE the moment you install."
                />
                <SdkFeature
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />
                    </svg>
                  }
                  title="Auto-retry · backoff"
                  desc="Network blips and CAPTCHAs are handled silently for free."
                />
                <SdkFeature
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  }
                  title="Built-in rate limiting"
                  desc="Sane defaults. Override per-call when you need to push harder."
                />
                <SdkFeature
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <path d="M9 9h6v6H9z" />
                    </svg>
                  }
                  title="Async + batch helpers"
                  desc="Track thousands of keywords in parallel with one call."
                />
              </div>

              {/* Install Command */}
              <div className="mt-auto pt-6 border-t border-serp-line">
                <div className="px-4 py-3 bg-[#0b0b0e] text-[#e8e8e2] rounded-lg font-mono text-[12px] flex items-center justify-between gap-4">
                  <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap before:content-['$_'] before:text-white/40">
                    {SDK_INSTALL[lang]}
                  </span>
                  <button
                    className={cn(
                      "font-mono text-[10px] px-2 py-1.5 border rounded-md tracking-[0.14em] uppercase transition-all duration-200",
                      copyOk
                        ? "text-[#86efac] border-[#86efac]/40 bg-[#86efac]/5"
                        : "text-white/70 border-white/15 hover:text-white hover:border-white/30 bg-white/5",
                    )}
                    onClick={onCopyInstall}
                  >
                    {copyOk ? "✓ copied" : "copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SDK code panel: runtime syntax classes + scrollbar */}
      <style>{`
        .sdk-code .k { color: #a78bfa; }
        .sdk-code .s { color: #86efac; }
        .sdk-code .c { color: rgba(255,255,255,0.36); font-style: italic; }
        .sdk-code .b { color: #7dd3fc; }
        .sdk-code .n { color: #fbbf24; }
        .sdk-code .punct { color: rgba(255,255,255,0.55); }
        .sdk-code::-webkit-scrollbar { width: 8px; height: 8px; }
        .sdk-code::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 999px; }
        .sdk-code::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </section>
  )
}

function SdkFeature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <div className="flex gap-3 items-start py-3 border-b border-serp-line last:border-b-0">
      <div className="w-8 h-8 border border-serp-line rounded-md flex-shrink-0 flex items-center justify-center text-serp-blue">
        {icon}
      </div>
      <div>
        <div className="text-[13.5px] font-medium text-serp-fg leading-[1.3]">{title}</div>
        <div className="text-[12.5px] text-serp-fg-3 mt-0.5 leading-[1.5]">{desc}</div>
      </div>
    </div>
  )
}
