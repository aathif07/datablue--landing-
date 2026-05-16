"use client"

import * as React from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { FeatureHtmlJsonVisual, FeatureHtmlJsonText } from "./feature-html-json"
import { FeatureWorldMapVisual, FeatureWorldMapText } from "./feature-world-map"
import { FeatureTickerVisual, FeatureTickerText } from "./feature-ticker"
import { FeatureCreditMathVisual, FeatureCreditMathText } from "./feature-credit-math"
import { FeaturePerfBarsVisual, FeaturePerfBarsText } from "./feature-perf-bars"

const FEATURE_COMPONENTS = [
  { Visual: FeatureHtmlJsonVisual, Text: FeatureHtmlJsonText, label: "JSON Parsing" },
  { Visual: FeatureWorldMapVisual, Text: FeatureWorldMapText, label: "Global Coverage" },
  { Visual: FeatureTickerVisual, Text: FeatureTickerText, label: "Live Ticker" },
  { Visual: FeatureCreditMathVisual, Text: FeatureCreditMathText, label: "Transparent Pricing" },
  { Visual: FeaturePerfBarsVisual, Text: FeaturePerfBarsText, label: "Performance" },
]

function StickyFeatureRow({
  Visual,
  Text,
  label,
  index,
}: {
  Visual: React.ComponentType
  Text: React.ComponentType
  label: string
  index: number
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  // Very subtle depth scale for covered sections
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.98])

  return (
    <motion.div
      ref={containerRef}
      style={{
        scale,
        // Increment top offset for the visible tabs
        top: `${index * 48}px`,
        zIndex: index + 1,
      }}
      // Lighter dark background (0d0d0f) creates separation from the pure black page bg
      className="sticky w-full bg-white dark:bg-[#0d0d0f] shadow-[0_-12px_32px_rgba(0,0,0,0.03)] dark:shadow-[0_-24px_64px_rgba(0,0,0,0.8)] dark:border-t dark:border-white/[0.08]"
    >
      {/* Header Tab: Slightly elevated background in dark mode (151518) for better visibility */}
      <div className="h-12 flex items-center px-6 sm:px-12 border-b border-serp-line/30 dark:border-white/5 bg-white/90 dark:bg-[#151518]/90 backdrop-blur-md">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase flex items-center gap-6">
          <span className="text-serp-blue font-bold">0{index + 1}</span>
          <span className="text-serp-fg-3 dark:text-white/80 font-medium">{label}</span>
        </span>
      </div>

      <div className="py-12 lg:py-24 px-6 sm:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center max-w-[1280px] mx-auto">
          {/* Left: Clean, free-floating text */}
          <div className="flex flex-col">
            <Text />
          </div>

          {/* Right: Integrated visual element */}
          <div className="w-full">
            <div className="rounded-[12px] border border-serp-line dark:border-white/5 bg-white dark:bg-[#050505] shadow-sm overflow-hidden p-2 sm:p-4">
              <Visual />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function Features() {
  return (
    <section className="relative w-full pt-2 pb-24 bg-white dark:bg-serp-bg">
      <div className="mx-auto max-w-[1280px] px-7 max-[640px]:px-[18px]">
        <div className="serp-reveal reveal text-center mb-6 flex flex-col items-center gap-[18px]">
          <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
            // Core Features
          </span>
          <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-serp-fg font-normal">
            Everything you need.
            <br />
            <span className="text-serp-blue">Nothing you don't.</span>
          </h2>
          <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
            Five blocks that explain why DataBlue's Google SERP API beats the field on the things that
            actually matter to your code.
          </p>
        </div>
      </div>

      {/* Full-width sticky stack */}
      <div className="relative flex flex-col">
        {FEATURE_COMPONENTS.map((feat, i) => (
          <StickyFeatureRow 
            key={i} 
            Visual={feat.Visual} 
            Text={feat.Text}
            label={feat.label}
            index={i} 
          />
        ))}
      </div>
    </section>
  )
}
