"use client"

import { ScrollReveal } from "@/components/scroll-reveal"
import { cn } from "@/lib/utils"
import { ArrowRight, Braces, Zap } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

/* ------------------------------------------------------------------ */
/*  Integration logo positions — scattered floating layout             */
/* ------------------------------------------------------------------ */

const logos = [
  { src: "/partners/logo1.png", alt: "Rankmax", top: "8%", left: "18%" },
  { src: "/partners/logo2.png", alt: "AppKodes", top: "2%", left: "42%" },
  { src: "/partners/logo3.png", alt: "Valar", top: "5%", left: "64%" },
  { src: "/partners/logo4.png", alt: "Hitasoft", top: "30%", left: "5%" },
  { src: "/partners/logo5.png", alt: "Localhost", top: "28%", left: "56%" },
  { src: "/partners/logo6.png", alt: "TasX", top: "52%", left: "14%" },
  { src: "/partners/logo7.png", alt: "DiGiMAXX", top: "50%", left: "46%" },
  { src: "/logo.png", alt: "DataBlue", top: "74%", left: "26%" },
  { src: "/logo-dark.png", alt: "DataBlue", top: "72%", left: "52%" },
]

/* ------------------------------------------------------------------ */
/*  SDK card data                                                      */
/* ------------------------------------------------------------------ */

const sdkCards = [
  {
    title: "PYTHON SDK",
    description: "Typed client with 113 fields and AI readable docs.",
    bg: "bg-gradient-to-br from-orange-400 to-orange-600",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    ),
  },
  {
    title: "NODE JS SDK",
    description: "Full parity, TypeScript-first, ESM + CJS.",
    bg: "bg-gradient-to-br from-purple-400 to-purple-600",
    icon: <Braces className="h-5 w-5 text-white" strokeWidth={2.5} />,
  },
  {
    title: "REST API",
    description: "Standard HTTP endpoints, works with any language.",
    bg: "bg-gradient-to-br from-blue-400 to-blue-600",
    icon: <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />,
  },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function FramerIntegrations() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {/* ---- Top: Integration logos + copy ---- */}
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          {/* Left — floating logo badges with idle float animation */}
          <ScrollReveal variant="left">
            <div className="relative mx-auto h-[420px] w-full max-w-[480px]">
              {logos.map((logo, i) => (
                <div
                  key={i}
                  className="absolute flex items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-black/5 transition-transform duration-500 hover:scale-110 dark:bg-white dark:shadow-neutral-700/40 dark:ring-white/10"
                  style={{
                    top: logo.top,
                    left: logo.left,
                    width: 68,
                    height: 68,
                    animation: `float-idle ${5 + (i % 4)}s ease-in-out ${i * 0.35}s infinite`,
                  }}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={56}
                    height={56}
                    className="rounded-full object-cover"
                  />
                </div>
              ))}
              <style jsx>{`
                @keyframes float-idle {
                  0%, 100% { transform: translateY(0) }
                  50% { transform: translateY(-10px) }
                }
              `}</style>
            </div>
          </ScrollReveal>

          {/* Right — copy */}
          <div>
            <ScrollReveal>
              <span className="mb-4 inline-block rounded-full border border-border bg-card px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Work With Your Tools
              </span>
            </ScrollReveal>

            <ScrollReveal stagger={1}>
              <h2
                className="mb-5 font-[family-name:var(--font-dot)] uppercase leading-[1.1] text-foreground"
                style={{ fontSize: "clamp(30px, 3.6vw, 44px)", letterSpacing: "-0.025em" }}
              >
                Plug Into Your Stack,
                <br />
                Zero Hassle.
              </h2>
            </ScrollReveal>

            <ScrollReveal stagger={2}>
              <p className="mb-8 max-w-[520px] text-base leading-relaxed text-muted-foreground">
                Connect DataBlue to your existing workflow in seconds,
                from data warehouses to automation platforms, your
                pipelines stay uninterrupted.
              </p>
            </ScrollReveal>

            <ScrollReveal stagger={3}>
              <Link
                href="/docs"
                className={cn(
                  "group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3",
                  "font-medium text-sm text-background",
                  "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.97]"
                )}
              >
                Explore Features
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </ScrollReveal>
          </div>
        </div>

        {/* ---- Bottom: SDK cards ---- */}
        <div className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sdkCards.map((card, i) => (
            <ScrollReveal key={card.title} stagger={i}>
              <div
                className={cn(
                  "flex items-center gap-4 rounded-2xl border border-border/60 bg-card px-5 py-5",
                  "shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-border hover:shadow-lg"
                )}
              >
                {/* Circular icon */}
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm",
                    card.bg
                  )}
                >
                  {card.icon}
                </div>

                {/* Text */}
                <div className="min-w-0">
                  <h3 className="mb-0.5 font-[family-name:var(--font-dot)] text-[13px] tracking-normal text-foreground">
                    {card.title}
                  </h3>
                  <p className="text-[13px] leading-snug text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
