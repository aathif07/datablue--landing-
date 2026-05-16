"use client"

import * as React from "react"
import { motion } from "motion/react"
import { Quote } from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"

const TESTIMONIALS = [
  {
    id: 1,
    quote: "We migrated 1,000 keywords/day from SerpAPI in an afternoon. Same JSON shape, half the cost — and the AI extraction endpoint shipped a feature for us in two days.",
    author: "Priya Raman",
    role: "Founder",
    company: "RankPilot AI",
    initials: "RP",
  },
  {
    id: 2,
    quote: "DataBlue's MCP server gave our recruiters live Google searches inside Cursor and Claude Desktop. Sales calls now start with three ranked news mentions, not cold intros.",
    author: "Jamal Brooks",
    role: "CTO",
    company: "Jobspilot",
    initials: "JB",
  },
  {
    id: 3,
    quote: "Credits that don't expire — that's the whole pitch. We do 800K SERPs in heavy months and 20K in quiet months. No waste either way.",
    author: "Chiyo Tanaka",
    role: "Head of SEO",
    company: "Chiyo Labs",
    initials: "CY",
  },
  {
    id: 4,
    quote: "DataBlue cut our scraping pipeline from 3 days of maintenance per week to basically zero. The structured JSON output is exactly what we need.",
    author: "Arjun Mehta",
    role: "Head of Data Engineering",
    company: "Lenscraft Analytics",
    initials: "AM",
  },
  {
    id: 5,
    quote: "We tried four scraping services before DataBlue. The others kept breaking on JavaScript-heavy pages. DataBlue just works.",
    author: "Priya Nair",
    role: "CTO",
    company: "Stackwise",
    initials: "PN",
  },
  {
    id: 6,
    quote: "Our competitive pricing monitor runs 24/7 across 80k product pages. DataBlue handles anti-bot in the background — we haven't had a single blocked request in six months.",
    author: "Marcus Liu",
    role: "Lead Engineer",
    company: "Pricetrack.io",
    initials: "ML",
  },
]

export function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-white py-24 md:py-32 dark:bg-background">
      <div className="relative mx-auto max-w-6xl px-6">
        {/* Header - Blue style */}
        <ScrollReveal>
          <div className="mb-4 text-center">
            <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              Trusted by builders
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal stagger={1}>
          <h2 className="mb-4 text-center font-[family-name:var(--font-dot)] text-3xl tracking-[0.04em] text-foreground md:text-4xl lg:text-5xl" style={{ textShadow: "0 0 2px currentColor" }}>
            Teams shipping with DataBlue.
          </h2>
        </ScrollReveal>

        <ScrollReveal stagger={2}>
          <p className="mx-auto mb-16 max-w-2xl text-center text-lg text-muted-foreground">
            See what teams are building with our API — from SEO tools to AI pipelines.
          </p>
        </ScrollReveal>

        {/* Testimonial Grid - White cards with blue accents */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => (
            <ScrollReveal key={testimonial.id} stagger={3 + index}>
              <motion.div
                whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(37, 99, 235, 0.15)" }}
                className="group relative h-full cursor-pointer rounded-2xl border border-blue-100 bg-white p-6 shadow-md transition-all duration-300 hover:border-blue-200 hover:shadow-xl dark:border-blue-900/30 dark:bg-blue-950/20"
              >
                {/* Top - Company Badge */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-sm font-bold text-white shadow-md">
                      {testimonial.initials}
                    </span>
                    <span className="font-bold text-foreground">
                      {testimonial.company}
                    </span>
                  </div>
                  <Quote className="h-5 w-5 text-blue-400" />
                </div>

                {/* Quote */}
                <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>

                {/* Author - Blue accent line */}
                <div className="flex items-center gap-3 border-t-2 border-blue-50 pt-4 dark:border-blue-900/30">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
                    {testimonial.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {testimonial.author}
                    </p>
                    <p className="text-xs text-blue-500 dark:text-blue-400">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}