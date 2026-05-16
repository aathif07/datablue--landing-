"use client"

import * as React from "react"
import { FAQ } from "./_constants"
import { cn } from "@/lib/utils"
import DotPattern from "@/components/ui/dot-pattern-1"
import { MagicText } from "@/components/ui/magic-text"

export function SerpFaq() {
  const [openIdx, setOpenIdx] = React.useState<number>(0)

  return (
    <section className="mx-auto max-w-[1680px] px-6 py-12 max-[640px]:px-[18px]" id="faq">
      <div className="serp-reveal reveal flex flex-col items-center gap-[18px] text-center mb-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          // FAQ
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none font-normal text-foreground">
          Frequently asked <span className="text-serp-blue">questions</span>.
        </h2>
        <MagicText 
          text="Ten developer-focused questions that handle the most common objections."
          className="justify-center"
          textClassName="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]"
        />
      </div>

      <div className="relative mt-9 border border-serp-line rounded-2xl bg-white dark:bg-serp-bg-2 overflow-hidden">
        <DotPattern width={5} height={5} />
        {FAQ.map(([q, a], i) => {
          const isOpen = openIdx === i
          const isLast = i === FAQ.length - 1
          return (
            <div
              key={q}
              className={cn(
                "transition-colors duration-200 hover:bg-[#fafafa] dark:hover:bg-serp-bg-3",
                !isLast && "border-b border-serp-line"
              )}
            >
              <button
                className="w-full px-[22px] py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-foreground transition-colors duration-200 active:transform-none"
                onClick={() => setOpenIdx(isOpen ? -1 : i)}
                aria-expanded={isOpen}
              >
                <span>{q}</span>
                <span
                  className={cn(
                    "w-6 h-6 rounded-full border border-serp-line flex items-center justify-center flex-shrink-0 transition-[transform,background-color,border-color,color] duration-[300ms] ease-[cubic-bezier(.16,1,.3,1)] transform-gpu",
                    isOpen
                      ? "rotate-[135deg] bg-serp-blue border-serp-blue text-white"
                      : "text-serp-fg-2"
                  )}
                >
                  <div className="relative w-2.5 h-2.5">
                    <div className="absolute inset-0 m-auto w-full h-[1.5px] bg-current rounded-full" />
                    <div className="absolute inset-0 m-auto h-full w-[1.5px] bg-current rounded-full" />
                  </div>
                </span>
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[350ms] ease-[cubic-bezier(.16,1,.3,1)]",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-6 pb-[22px] text-sm text-serp-fg-2 leading-[1.7] max-w-[780px]">
                    {a}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
