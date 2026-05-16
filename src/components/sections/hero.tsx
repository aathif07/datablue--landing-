"use client"

import * as React from "react"
import { ArrowRightMd } from "react-coolicons"
import { ScrollReveal } from "@/components/scroll-reveal"
import DataBlueSearch from "@/components/DataBlueSearch"
import { MagicText } from "@/components/ui/magic-text"
import { Typewriter } from "@/components/ui/typewriter"

export function Hero() {
  return (
    <section className="relative min-h-[100
    dvh] overflow-hidden border-b-0 border-none">
      {/* Gradient overlay for readability */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-transparent to-background" />

      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 pt-20 pb-32 text-center">

        {/* Eyebrow */}
        <ScrollReveal stagger={1}>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground transition-all duration-300 hover:border-foreground/20 hover:shadow-[0_0_20px_rgba(26,60,255,0.06)]">
            <span className="size-1.5 rounded-full bg-foreground gentle-pulse" />
            NEW · Google SERP API · 1,000 free credits / month
          </p>
        </ScrollReveal>

        {/* Headline */}
        <ScrollReveal stagger={2}>
          <h1
            className="font-[family-name:var(--font-dot)] leading-[1.1] tracking-tight"
            style={{ fontSize: "clamp(26px, 5.5vw, 60px)" }}
          >
            <span className="block text-foreground">The Google SERP API</span>
            <span className="block text-[#1a3cff] dark:text-[#6a82ff]">
              <Typewriter
                text={["BUILT FOR THE AI ERA", "POWERED BY AI", "DESIGNED FOR AI"]}
                speed={60}
                deleteSpeed={40}
                waitTime={2000}
                loop={true}
                className="inline"
                cursorChar="|"
                cursorClassName="text-[#1a3cff] dark:text-[#6a82ff]"
              />
            </span>
          </h1>
        </ScrollReveal>

        {/* Subtitle with MagicText animation */}
        <ScrollReveal stagger={3}>
          <div className="mt-6 max-w-[680px] text-base leading-relaxed text-muted-foreground sm:text-lg">
            <MagicText
              text="Real-time Google search results in clean, structured JSON — ready for your agent, dashboard, or LLM pipeline. No proxies. No CAPTCHAs. No HTML parsing."
              textClassName="text-muted-foreground text-base sm:text-lg"
              className="justify-center"
            />
          </div>
        </ScrollReveal>

        {/* Search bar — using the modular component */}
        <ScrollReveal stagger={4} variant="scale" className="w-full">
          <div className="mt-12 flex justify-center w-full">
            <DataBlueSearch />
          </div>
        </ScrollReveal>

        {/* CTA buttons */}
        <ScrollReveal stagger={5}>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-3">
            <a
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.97]"
            >
              Start Free
              <ArrowRightMd className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
            <a
              href="/pricing"
              className="inline-flex items-center justify-center rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-muted hover:border-foreground/20 active:scale-[0.97]"
            >
              See Pricing
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("serp:open-compare"))}
              className="inline-flex items-center justify-center rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-muted hover:border-foreground/20 active:scale-[0.97]"
            >
              Compare vs Competitors
            </button>
          </div>
        </ScrollReveal>

        {/* Micro-proof under CTAs with MagicText */}
        <ScrollReveal stagger={6}>
          <div className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <MagicText
              text="No credit card required · 1,000 free SERP credits per month · Credits never expire"
              textClassName="text-muted-foreground"
              className="justify-center"
            />
          </div>
        </ScrollReveal>

        {/* Trust strip */}
        <ScrollReveal stagger={7}>
          <div className="mt-16 grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-6 max-w-4xl w-full">
            {[
              { value: "1.2s", label: "Avg response time" },
              { value: "99.9%", label: "Success rate" },
              { value: "1K", label: "Free credits / mo" },
              { value: "40M+", label: "SERPs / month" },
              { value: "195+", label: "Countries" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1 py-3">
                <span className="font-[family-name:var(--font-dot)] text-2xl sm:text-3xl text-foreground">{stat.value}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{stat.label}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* Partner logo ticker */}
        <ScrollReveal stagger={8}>
          <div className="mt-12 w-full max-w-4xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex animate-[scroll_20s_linear_infinite] w-max">
              {[0, 1].map((setIdx) =>
                [
                  { src: "/partners/logo2.png", alt: "appkodes" },
                  { src: "/partners/logo3.png", alt: "Valar" },
                  { src: "/partners/logo4.png", alt: "Hitasoft" },
                  { src: "/partners/logo5.png", alt: "localhost" },
                  { src: "/partners/logo6.png", alt: "TasX" },
                  { src: "/partners/logo7.png", alt: "DiGiMAXX" },
                  { src: "/partners/logo1.png", alt: "Rankmax" },
                ].map((logo, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`${setIdx}-${i}`}
                    src={logo.src}
                    alt={logo.alt}
                    className="h-4 sm:h-5 w-auto shrink-0 dark:invert mx-8 sm:mx-10"
                  />
                ))
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  )
}