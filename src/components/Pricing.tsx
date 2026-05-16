"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import CyberScramble from "./CyberScramble";

const mono = { fontFamily: "var(--font-geist-mono)" };

/* ═══════════════════════════════════════════════════════════════
   Plan data — 6 tiers
   ═══════════════════════════════════════════════════════════════ */
const PLANS = [
  {
    name: "Free",
    monthly: 0,
    annual: 0,
    credits: 1_000,
    creditsLabel: "1,000",
    barPct: 3,
    specs: ["10", "1", "10/min", "—", "—", "2"],
    tags: ["scrape", "extract"],
    cta: "Start free",
    ctaType: "ghost" as const,
  },
  {
    name: "Starter",
    monthly: 29,
    annual: 24,
    credits: 5_000,
    creditsLabel: "5,000",
    barPct: 12,
    specs: ["50", "3", "30/min", "2", "5", "5"],
    tags: ["scrape", "extract", "crawl"],
    cta: "Get started",
    ctaType: "ghost" as const,
  },
  {
    name: "Pro",
    monthly: 79,
    annual: 66,
    credits: 25_000,
    creditsLabel: "25K",
    barPct: 30,
    specs: ["200", "10", "60/min", "10", "25", "15"],
    tags: ["scrape", "extract", "crawl", "search", "AI"],
    cta: "Start scraping",
    ctaType: "primary" as const,
    badge: "Recommended",
  },
  {
    name: "Growth",
    monthly: 149,
    annual: 124,
    credits: 100_000,
    creditsLabel: "100K",
    barPct: 55,
    specs: ["500", "25", "120/min", "25", "50", "25"],
    tags: ["scrape", "extract", "crawl", "search", "AI", "maps"],
    cta: "Scale up",
    ctaType: "primary" as const,
    badge: "Popular",
  },
  {
    name: "Scale",
    monthly: 399,
    annual: 332,
    credits: 500_000,
    creditsLabel: "500K",
    barPct: 85,
    specs: ["2,000", "50", "300/min", "100", "200", "50"],
    tags: ["scrape", "extract", "crawl", "search", "AI", "maps", "monitor"],
    cta: "Go scale",
    ctaType: "ghost" as const,
  },
  {
    name: "Enterprise",
    monthly: -1,
    annual: -1,
    credits: Infinity,
    creditsLabel: "∞",
    barPct: 100,
    specs: ["∞", "Custom", "Custom", "∞", "∞", "∞"],
    tags: ["all", "custom", "SLA", "dedicated"],
    cta: "Contact sales",
    ctaType: "ghost" as const,
  },
];

const SPEC_LABELS = [
  "Pages/Crawl",
  "Concurrency",
  "Rate/min",
  "Monitors",
  "Schedules",
  "API Keys",
];

/* ── Slider helpers ── */
function sliderToCredits(val: number): number {
  if (val <= 0) return 0;
  const minLog = Math.log10(200);
  const maxLog = Math.log10(800_000);
  return Math.round(Math.pow(10, minLog + (val / 100) * (maxLog - minLog)));
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1_000)}K`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/* ═══════════════════════════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════════════════════════ */
export default function Pricing() {
  const [annual, setAnnual] = useState(false);
  const [sliderVal, setSliderVal] = useState(0);
  const sliderCredits = useMemo(() => sliderToCredits(sliderVal), [sliderVal]);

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
                Pricing
              </CyberScramble>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Simple, credit-based pricing
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              Every operation costs credits from a unified pool.
              Scrape&nbsp;=&nbsp;1, Extract&nbsp;=&nbsp;5,
              Maps&nbsp;=&nbsp;3. No hidden fees.
            </p>
          </div>
        </motion.div>

        {/* ── Controls bar — toggle + slider ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="border border-foreground/15 -mt-[1px] bg-background px-6 md:px-10 py-5 flex flex-col md:flex-row md:items-center gap-5 md:gap-8"
        >
          {/* Billing toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex items-center bg-foreground/[0.02] border border-foreground/15 rounded-full p-[3px]">
              {(["Monthly", "Annual"] as const).map((label, i) => {
                const isActive = (i === 1) === annual;
                return (
                  <button
                    key={label}
                    onClick={() => setAnnual(i === 1)}
                    className="relative z-10 px-4 py-1.5 text-[11px] tracking-[0.06em] cursor-pointer rounded-full transition-colors"
                    style={{
                      ...mono,
                      color: isActive ? "var(--theme-draw)" : "var(--theme-draw-40)",
                    }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="billing-pill"
                        className="absolute inset-0 rounded-full bg-foreground/[0.08]"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {annual && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[10px] tracking-[0.08em] text-[#2563eb]"
                style={mono}
              >
                2 MONTHS FREE
              </motion.span>
            )}
          </div>

          {/* Separator */}
          <div className="hidden md:block w-[1px] h-[24px] bg-foreground/[0.08]" />

          {/* Usage slider */}
          <div className="flex-1 flex items-center gap-4">
            <span
              className="text-[10px] text-foreground/65 tracking-[0.1em] uppercase whitespace-nowrap"
              style={mono}
            >
              Credits/mo
            </span>

            <div className="relative flex-1 flex items-center h-[20px]">
              <div className="absolute left-0 right-0 h-[2px] bg-foreground/[0.06] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#2563eb]"
                  animate={{ width: `${sliderVal}%` }}
                  transition={{ duration: 0.05 }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-[10px] h-[10px] rounded-full bg-[#2563eb] pointer-events-none"
                style={{ left: `calc(${sliderVal}% - 5px)` }}
              />
            </div>

            <span
              className="text-[12px] text-foreground/80 tabular-nums min-w-[52px] text-right"
              style={mono}
            >
              {sliderVal === 0 ? "—" : fmtNum(sliderCredits)}
            </span>
          </div>
        </motion.div>

        {/* ── Pricing grid — 3 cols × 2 rows ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 -mt-[1px]">
          {PLANS.map((plan, i) => {
            const price =
              plan.monthly === -1
                ? null
                : annual
                  ? plan.annual
                  : plan.monthly;
            const hasBadge = "badge" in plan && plan.badge;

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1] as [
                    number,
                    number,
                    number,
                    number,
                  ],
                }}
                className="relative"
              >
                <div
                  className="h-full flex flex-col p-6 md:p-8 border border-foreground/15 bg-background"
                  style={{ margin: "-0.5px" }}
                >
                  {/* Badge */}
                  {hasBadge && (
                    <div className="mb-4">
                      <span
                        className="inline-block px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-blue-400 bg-blue-500/10 rounded-md"
                        style={mono}
                      >
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  {/* Plan name */}
                  <h3 className="text-[18px] font-semibold tracking-[-0.01em] mb-2">
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-5">
                    {price !== null ? (
                      <>
                        <span
                          className="text-[36px] font-semibold tracking-[-0.04em] leading-none"
                          style={mono}
                        >
                          ${price}
                        </span>
                        <span className="text-[13px] text-foreground/50">
                          /month
                        </span>
                      </>
                    ) : (
                      <span className="text-[22px] font-semibold tracking-[-0.02em] text-foreground/70">
                        Custom
                      </span>
                    )}
                  </div>

                  {/* Credit bar */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="text-[10px] text-foreground/50 uppercase tracking-[0.1em]"
                        style={mono}
                      >
                        Credits/mo
                      </span>
                      <span
                        className="text-[11px] text-foreground/80 tabular-nums"
                        style={mono}
                      >
                        {plan.creditsLabel}
                      </span>
                    </div>
                    <div className="h-[3px] bg-foreground/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-[#2563eb]"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${plan.barPct}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1,
                          delay: 0.3 + i * 0.08,
                          ease: [0.22, 1, 0.36, 1] as [
                            number,
                            number,
                            number,
                            number,
                          ],
                        }}
                      />
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="w-full h-[1px] bg-foreground/[0.06] mb-5" />

                  {/* Specs table */}
                  <div className="mb-5">
                    {SPEC_LABELS.map((label, si) => (
                      <div
                        key={label}
                        className="flex items-center justify-between py-[5px]"
                      >
                        <span
                          className="text-[11px] text-foreground/50"
                          style={mono}
                        >
                          {label}
                        </span>
                        <span
                          className="text-[11px] text-foreground/60 tabular-nums"
                          style={mono}
                        >
                          {plan.specs[si]}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Feature tags */}
                  <div className="flex flex-wrap gap-1.5 mb-6 mt-auto">
                    {plan.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-block px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-foreground/50 border border-foreground/15 rounded-md"
                        style={mono}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* CTA */}
                  <a
                    href={plan.name === "Enterprise" ? "#contact" : "https://app.datablue.dev/login"}
                    className={`w-full py-3 text-[13px] font-medium tracking-[-0.01em] transition-colors cursor-pointer rounded-lg text-center block ${
                      plan.ctaType === "primary"
                        ? "text-background bg-foreground hover:opacity-90"
                        : "text-foreground/80 hover:text-foreground hover:bg-foreground/[0.08] bg-[rgba(255,255,255,0.04)]"
                    }`}
                  >
                    {plan.cta}
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
