"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import CyberScramble from "./CyberScramble";

const mono = { fontFamily: "var(--font-geist-mono)" };

/* ── Review data ── */
const REVIEWS = [
  {
    rating: "4.9",
    quote:
      "We replaced three different scraping tools with DataBlue. The 5-tier pipeline handles everything from simple pages to Cloudflare-protected sites without any configuration.",
    name: "Alex Chen",
    role: "CTO, DataFlow",
  },
  {
    rating: "5.0",
    quote:
      "The AI extraction is a game-changer. We define a schema once and get structured JSON from thousands of product pages. Saved us months of parser development.",
    name: "Sarah Kim",
    role: "Head of Data",
  },
  {
    rating: "5.0",
    quote:
      "Self-hosting DataBlue gave us full control over our scraping infrastructure. The Docker setup took 10 minutes and handles our 50K daily scrapes without issues.",
    name: "Marcus Weber",
    role: "Lead Engineer",
  },
  {
    rating: "5.0",
    quote:
      "The Google data APIs are incredibly well-structured. SERP tracking, Maps data, Flights pricing — all through one unified API with clean JSON responses.",
    name: "Priya Sharma",
    role: "Product Manager",
  },
];

const AVATAR_COLORS = ["#3b82f6", "#f97316", "#22c55e", "#a855f7"];

/* ── Card animation ── */
const cardVariant = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.1,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export default function Reviews() {
  return (
    <div>
      <div className="flex flex-col">
        {/* ── Header box ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="border border-foreground/15 bg-background p-10 md:p-12"
        >
          <div className="inline-flex mb-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="w-[2px] h-[8px] bg-blue-500/80"
                    style={{ opacity: i % 2 === 0 ? 1 : 0.35 }}
                  />
                ))}
              </div>
              <CyberScramble
                as="span"
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/50"
                style={mono}
              >
                Reviews
              </CyberScramble>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              What developers say
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              Real feedback from teams using DataBlue in production, reflecting
              reliability, speed, and developer experience.
            </p>
          </div>
        </motion.div>

        {/* ── Review cards — 4 columns (shared borders) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 -mt-[1px]">
          {REVIEWS.map((review, i) => (
            <motion.div
              key={review.name}
              custom={i}
              variants={cardVariant}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
            >
              <div className="h-full border border-foreground/15 bg-background p-6 md:p-8 flex flex-col" style={{ margin: "-0.5px" }}>
                {/* Rating */}
                <div className="flex items-center gap-2 mb-5">
                  <span
                    className="text-[20px] font-semibold tracking-[-0.02em]"
                    style={mono}
                  >
                    {review.rating}
                  </span>
                  <Star className="w-[13px] h-[13px] fill-amber-500 text-amber-500" />
                </div>

                {/* Quote */}
                <p className="text-[13px] leading-[1.7] text-foreground/80 mb-6 flex-1">
                  &ldquo;{review.quote}&rdquo;
                </p>

                {/* Author */}
                <div className="border-t border-foreground/15 pt-4">
                  <span className="text-[13px] font-medium block mb-0.5">
                    {review.name}
                  </span>
                  <span
                    className="text-[11px] text-foreground/65"
                    style={mono}
                  >
                    {review.role}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Summary bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="border border-foreground/15 -mt-[1px] bg-background p-8 md:p-10"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Left: big rating */}
            <div className="flex items-center gap-6">
              <span
                className="text-[clamp(3rem,6vw,4.5rem)] font-bold leading-[1] tracking-[-0.05em]"
              >
                4.9<span className="text-foreground/20">/5</span>
              </span>

              <div className="flex flex-col gap-1.5">
                <div className="flex gap-[3px]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-[14px] h-[14px] fill-amber-500 text-amber-500"
                    />
                  ))}
                </div>
                <span className="text-[13px] text-foreground/80">
                  100+ clients
                </span>
              </div>
            </div>

            {/* Center: avatars */}
            <div className="flex items-center gap-4">
              <div className="flex items-center">
                {AVATAR_COLORS.map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-black flex items-center justify-center"
                    style={{
                      backgroundColor: color,
                      marginLeft: i === 0 ? 0 : -8,
                      zIndex: 4 - i,
                    }}
                  >
                    <span className="text-[10px] font-semibold text-foreground/90">
                      {REVIEWS[i].name.charAt(0)}
                    </span>
                  </div>
                ))}
              </div>
              <span className="text-[12px] text-foreground/65" style={mono}>
                Trusted by 500+ developers
              </span>
            </div>

            {/* Right: tagline */}
            <span
              className="text-[11px] uppercase tracking-[0.15em] text-foreground/50"
              style={mono}
            >
              They hit their targets &mdash; you&apos;re next.
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
