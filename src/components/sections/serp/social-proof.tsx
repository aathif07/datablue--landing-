"use client"

import { motion } from "motion/react"
import { Quote } from "lucide-react"

const TESTIMONIAL_CARD_CLIP =
  "polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 28px 100%, 0 calc(100% - 28px))"

type Testimonial = {
  monogram: string
  color: string
  company: string
  quote: string
  name: string
  role: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    monogram: "RP",
    color: "#2563eb",
    company: "RankPilot AI",
    quote:
      "We migrated 1,000 keywords/day from SerpAPI in an afternoon. Same JSON shape, half the cost — and the AI extraction endpoint shipped a feature for us in two days.",
    name: "Priya Raman",
    role: "Founder, RankPilot AI",
  },
  {
    monogram: "JB",
    color: "#2563eb",
    company: "Jobspilot",
    quote:
      "DataBlue's MCP server gave our recruiters live Google searches inside Cursor and Claude Desktop. Sales calls now start with three ranked news mentions, not cold intros.",
    name: "Jamal Brooks",
    role: "CTO, Jobspilot",
  },
  {
    monogram: "CY",
    color: "#2563eb",
    company: "Chiyo Labs",
    quote:
      "Credits that don't expire — that's the whole pitch. We do 800K SERPs in heavy months and 20K in quiet months. No waste either way.",
    name: "Chiyo Tanaka",
    role: "Head of SEO, Chiyo Labs",
  },
]

export function SocialProof() {
  return (
    <section className="mx-auto max-w-6xl px-7 py-16 md:py-24">
      {/* Header */}
      <div className="serp-reveal reveal flex flex-col items-center gap-4 text-center mb-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          Trusted by builders
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-3xl leading-[1.08] tracking-tight text-foreground md:text-4xl lg:text-5xl">
          Teams shipping with <span className="text-blue-600">DataBlue</span>.
        </h2>
      </div>

      {/* Testimonial Cards - Clean white, no borders */}
      <div className="serp-reveal-stagger reveal-stagger mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((t) => (
          <motion.article
            key={t.monogram}
            whileHover={{ y: -3 }}
            className="group relative flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.18)] transition-all duration-300 hover:border-foreground/12 hover:shadow-[0_24px_48px_-32px_rgba(15,23,42,0.22)]"
            style={{ clipPath: TESTIMONIAL_CARD_CLIP }}
          >
            <div
              aria-hidden="true"
              className="absolute right-0 top-0 h-7 w-7 border-l border-b border-border/80 bg-muted/40"
            />
            <div className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold"
                    style={{
                      color: t.color,
                      backgroundColor: `${t.color}12`,
                    }}
                  >
                    {t.monogram}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-semibold tracking-tight text-foreground">
                      {t.company}
                    </span>
                    <span className="text-sm text-muted-foreground">Verified customer</span>
                  </div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors duration-300 group-hover:text-foreground">
                  <Quote className="h-4 w-4" />
                </div>
              </div>

              <p className="mt-8 text-[16px] leading-8 text-foreground/78">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="mt-auto pt-8">
                <div className="h-px w-full bg-border" />
                <div className="mt-5 flex items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium"
                      style={{ backgroundColor: `${t.color}10`, color: t.color }}
                    >
                      {t.monogram}
                    </div>
                    <div>
                      <p className="text-base font-semibold tracking-tight text-foreground">
                        {t.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t.role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
