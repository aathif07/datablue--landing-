"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { COMPARE_FEATURES, PROVIDERS, PROVIDER_PRICES } from "./_constants"

type Props = {
  open: boolean
  onClose: () => void
}

const fmt = (n: number) => n.toLocaleString()

export function CompareModal({ open, onClose }: Props) {
  const [step, setStep] = React.useState(1)
  const [features, setFeatures] = React.useState<string[]>([])
  const [volume, setVolume] = React.useState(50000)
  const [provider, setProvider] = React.useState("")

  React.useEffect(() => {
    if (open) {
      setStep(1)
      setFeatures([])
      setVolume(50000)
      setProvider("")
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  const provPrice = PROVIDER_PRICES[provider] || 250
  const dbPrice = Math.max(29, Math.round((volume / 1000) * 0.13))
  const savings = Math.max(0, provPrice - dbPrice)
  const sliderPct = Math.min(
    100,
    Math.round((Math.log10(Math.max(volume, 1000)) / Math.log10(10000000)) * 100)
  )

  const onNext = () => {
    if (step < 3) setStep(step + 1)
    else onClose()
  }
  const onBack = () => setStep(Math.max(1, step - 1))

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-5 animate-serp-fadein before:content-[''] before:absolute before:inset-0 before:bg-[rgba(10,10,10,0.5)] before:backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-[680px] bg-white dark:bg-serp-bg-2 border border-serp-line rounded-[18px] overflow-hidden shadow-[0_40px_80px_-20px_rgba(10,10,10,0.3)] animate-serp-popin">
        {/* Head */}
        <div className="px-5 py-4 flex justify-between items-center border-b border-serp-line">
          <span className="font-mono text-[10.5px] tracking-[0.18em] text-serp-fg-3 uppercase">
            Step <b className="text-serp-blue">{step}</b> of 3 · Cost calculator
          </span>
          <button
            className="w-7 h-7 rounded-full border border-serp-line flex items-center justify-center text-serp-fg-2 text-lg leading-none transition-colors hover:bg-serp-bg-3 hover:text-serp-fg"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-7">
          {step === 1 && (
            <>
              <h3 className="font-[family-name:var(--font-dot)] text-[36px] font-normal leading-none text-serp-fg mb-4.5">
                What are you scraping from Google?
              </h3>
              <div className="grid grid-cols-2 max-[640px]:grid-cols-2 gap-2">
                {COMPARE_FEATURES.map((f) => {
                  const on = features.includes(f)
                  return (
                    <label
                      key={f}
                      className={cn(
                        "flex items-center gap-2.5 px-3.5 py-3 border rounded-[9px] cursor-pointer text-[13.5px] transition-all duration-150",
                        on
                          ? "border-serp-blue bg-serp-blue-soft text-serp-fg"
                          : "border-serp-line bg-white dark:bg-serp-bg-2 text-serp-fg-2 hover:border-serp-line-2 hover:bg-[#fafafa] dark:hover:bg-serp-bg-3",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        className="w-4 h-4 accent-serp-blue"
                        onChange={() =>
                          setFeatures((prev) =>
                            prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
                          )
                        }
                      />
                      {f}
                    </label>
                  )
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="font-[family-name:var(--font-dot)] text-[36px] font-normal leading-none text-serp-fg mb-4.5">
                How many SERP requests per month?
              </h3>
              <div className="mt-3.5">
                <div className="font-[family-name:var(--font-dot)] text-[64px] text-serp-blue leading-none mb-1.5">
                  {fmt(volume)}
                </div>
                <div className="font-mono text-[10.5px] tracking-[0.16em] text-serp-fg-3 uppercase mb-4.5">
                  // requests / month
                </div>
                <input
                  type="range"
                  min={1000}
                  max={10000000}
                  step={1000}
                  value={volume}
                  onChange={(e) => setVolume(+e.target.value)}
                  className="modal-range w-full appearance-none h-1.5 rounded-full outline-none"
                  style={
                    {
                      ["--p" as string]: `${sliderPct}%`,
                      background: `linear-gradient(to right, var(--serp-blue) 0%, var(--serp-blue) ${sliderPct}%, #f4f4f4 ${sliderPct}%)`,
                    } as React.CSSProperties
                  }
                />
                <div className="flex justify-between font-mono text-[10px] text-serp-fg-4 mt-2 tracking-[0.1em]">
                  <span>1K</span>
                  <span>10K</span>
                  <span>100K</span>
                  <span>1M</span>
                  <span>10M</span>
                </div>
              </div>
            </>
          )}

          {step === 3 && !provider && (
            <>
              <h3 className="font-[family-name:var(--font-dot)] text-[36px] font-normal leading-none text-serp-fg mb-4.5">
                Current provider
              </h3>
              <div className="grid grid-cols-3 max-[640px]:grid-cols-2 gap-2">
                {PROVIDERS.map((p) => (
                  <label
                    key={p}
                    className={cn(
                      "px-3 py-3.5 text-center border rounded-[9px] text-[13px] cursor-pointer transition-all duration-150 font-mono uppercase tracking-[0.06em]",
                      provider === p
                        ? "border-serp-blue bg-serp-blue-soft text-serp-blue"
                        : "border-serp-line bg-white dark:bg-serp-bg-2 text-serp-fg-2 hover:border-serp-line-2",
                    )}
                  >
                    <input
                      type="radio"
                      name="provider"
                      value={p}
                      className="hidden"
                      onChange={() => setProvider(p)}
                    />
                    {p}
                  </label>
                ))}
              </div>
            </>
          )}

          {step === 3 && provider && (
            <>
              <h3 className="font-[family-name:var(--font-dot)] text-[36px] font-normal leading-none text-serp-fg mb-4.5">
                You'll save <span className="text-serp-blue">${savings}/mo</span> with DataBlue
              </h3>
              <div className="px-5 py-5 border border-serp-blue rounded-xl bg-gradient-to-b from-serp-blue-soft to-transparent">
                <div className="flex items-baseline gap-2.5 flex-wrap mb-3.5">
                  <div className="font-[family-name:var(--font-dot)] text-[54px] text-serp-blue leading-none">
                    ${savings}
                  </div>
                  <div className="text-[14px] text-serp-fg-2">
                    savings every month at <b>{fmt(volume)}</b> requests
                  </div>
                </div>
                <div
                  className="grid items-center py-3.5 border-t border-serp-line font-mono text-[12.5px]"
                  style={{ gridTemplateColumns: "1fr 32px 1fr" }}
                >
                  <div className="text-serp-fg-3 text-right line-through decoration-serp-fg-4">
                    {provider} · ${provPrice}/mo
                  </div>
                  <div className="text-center text-serp-fg-4">→</div>
                  <div className="text-serp-blue font-semibold text-left">
                    DataBlue · ${dbPrice}/mo
                  </div>
                </div>
                <p className="text-[13px] text-serp-fg-2 leading-[1.6] mt-1.5">
                  Plus you get LLM-ready JSON, credits that never expire, structured People Also Ask
                  data, and a 99.9% success rate on Google for{" "}
                  <b>
                    {features.length
                      ? features.slice(0, 3).join(", ") +
                        (features.length > 3 ? `, +${features.length - 3} more` : "")
                      : "all SERP features"}
                  </b>
                  .
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3.5">
                  {[
                    "· LLM-ready JSON",
                    "· Credits never expire",
                    "· Structured PAA",
                    "· 99.9% success",
                  ].map((p) => (
                    <span
                      key={p}
                      className="px-2.5 py-1.5 bg-white dark:bg-serp-bg-2 border border-serp-line rounded-full text-[11.5px] text-serp-fg-2 font-mono tracking-[0.04em]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 mt-4.5">
                <a
                  href="/signup"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4.5 py-3 rounded-lg bg-[#0a0a0a] dark:bg-white text-white dark:text-[#0a0a0a] text-[13.5px] font-medium transition-all hover:bg-[#1a1a1a] dark:hover:bg-[#f4f4f4]"
                >
                  Start Free <span>→</span>
                </a>
                <button className="flex-1 inline-flex items-center justify-center gap-2 px-4.5 py-3 rounded-lg bg-serp-bg dark:bg-serp-bg-2 border border-serp-line text-serp-fg text-[13.5px] font-medium transition-all hover:border-serp-line-2 hover:bg-serp-bg-2 dark:hover:bg-serp-bg-3">
                  Email me this breakdown
                </button>
              </div>
            </>
          )}
        </div>

        {/* Foot */}
        <div className="px-5 py-4 border-t border-serp-line flex justify-between items-center bg-[#fafafa] dark:bg-serp-bg-3">
          <div className="flex gap-1.5">
            {[1, 2, 3].map((d) => (
              <span
                key={d}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200",
                  step >= d ? "bg-serp-blue w-[18px]" : "bg-serp-line-2 w-1.5",
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {step > 1 && (
              <button
                className="inline-flex items-center gap-2 px-4.5 py-3 rounded-lg bg-serp-bg dark:bg-serp-bg-2 border border-serp-line text-serp-fg text-[13.5px] font-medium transition-all hover:border-serp-line-2 hover:bg-serp-bg-2 dark:hover:bg-serp-bg-3"
                onClick={onBack}
              >
                Back
              </button>
            )}
            <button
              className="inline-flex items-center gap-2 px-4.5 py-3 rounded-lg bg-[#0a0a0a] dark:bg-white text-white dark:text-[#0a0a0a] text-[13.5px] font-medium transition-all hover:bg-[#1a1a1a] dark:hover:bg-[#f4f4f4]"
              onClick={onNext}
            >
              {step === 3 ? (provider ? "Done" : "See my savings") : "Continue"}{" "}
              <span>→</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .modal-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #fff;
          border: 2px solid var(--serp-blue);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(26,60,255,0.3);
        }
        .modal-range::-moz-range-thumb {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #fff;
          border: 2px solid var(--serp-blue);
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}
