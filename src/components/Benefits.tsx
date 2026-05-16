"use client";

import { motion } from "framer-motion";

/* ── Card 1: Mini dashboard with status rows ── */
function FlexibleScalableVisual() {
  const rows = [
    { label: "Starter", color: "#22c55e" },
    { label: "Growth", color: "#3b82f6" },
    { label: "Enterprise", color: "#f97316" },
  ];

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between px-3 py-2 bg-foreground/[0.03] border border-foreground/15 rounded-md"
        >
          <span
            className="text-[11px] text-foreground/60 tracking-wide"
            style={{ fontFamily: "var(--font-geist-mono)" }}
          >
            {row.label}
          </span>
          <div className="flex items-center gap-2">
            <div
              className="w-[6px] h-[6px] rounded-full"
              style={{ backgroundColor: row.color, boxShadow: `0 0 6px ${row.color}60` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Card 2: Animated dot-column bar chart ── */
function DotChartVisual() {
  const columns = [3, 5, 4, 7, 6, 5, 8, 4, 6, 3, 7, 5];

  return (
    <div className="flex items-end justify-center gap-[6px] px-4 py-3 h-full">
      {columns.map((height, colIdx) => (
        <div key={colIdx} className="flex flex-col-reverse gap-[4px]">
          {[...Array(height)].map((_, dotIdx) => (
            <motion.div
              key={dotIdx}
              className="w-[4px] h-[4px] rounded-full bg-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.15, 0.7, 0.15] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: colIdx * 0.12 + dotIdx * 0.05,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ── Card 3: Circular progress indicators ── */
function CircularProgressVisual() {
  const metrics = [
    { label: "Performance", value: 98, color: "#22c55e" },
    { label: "Reliability", value: 99, color: "#3b82f6" },
    { label: "Uptime", value: 100, color: "#f97316" },
  ];

  const radius = 28;
  const stroke = 3;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex items-center justify-center gap-5 px-4 py-3">
      {metrics.map((m) => {
        const offset = circumference - (m.value / 100) * circumference;
        return (
          <div key={m.label} className="flex flex-col items-center gap-1.5">
            <div className="relative w-[64px] h-[64px]">
              <svg
                width="64"
                height="64"
                viewBox="0 0 64 64"
                className="transform -rotate-90"
              >
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={stroke}
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke={m.color}
                  strokeWidth={stroke}
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${m.color}40)` }}
                />
              </svg>
              <span
                className="absolute inset-0 flex items-center justify-center text-[13px] font-semibold text-foreground/90"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                {m.value}
              </span>
            </div>
            <span
              className="text-[9px] uppercase tracking-[0.1em] text-foreground/50"
              style={{ fontFamily: "var(--font-geist-mono)" }}
            >
              {m.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ── Card 4: Blurred image placeholder with gradient ── */
function CollaborationVisual() {
  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Blurred placeholder blocks simulating an image */}
      <div className="absolute inset-0 flex gap-2 p-4">
        <div className="flex-1 bg-foreground/[0.04] rounded-sm blur-[2px]" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex-1 bg-foreground/[0.06] rounded-sm blur-[2px]" />
          <div className="flex-[0.6] bg-foreground/[0.03] rounded-sm blur-[2px]" />
        </div>
        <div className="flex-[0.7] bg-foreground/[0.05] rounded-sm blur-[2px]" />
      </div>
      {/* Gradient fade overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 20%, rgba(10,10,10,0.6) 60%, rgba(10,10,10,0.95) 100%)",
        }}
      />
      {/* Subtle inner elements */}
      <div className="absolute inset-0 flex items-end p-4">
        <div className="flex gap-3 items-center">
          <div className="w-6 h-6 rounded-full bg-foreground/[0.08] border border-foreground/15" />
          <div className="flex flex-col gap-1">
            <div className="w-16 h-[4px] bg-foreground/[0.1] rounded-full" />
            <div className="w-10 h-[3px] bg-foreground/[0.05] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Benefit card data ── */
const benefits = [
  {
    title: "Flexible & scalable",
    description:
      "Credit-based pricing that scales with you. Pay for what you use — pause, upgrade, or cancel anytime.",
    visual: FlexibleScalableVisual,
  },
  {
    title: "Self-learning anti-bot",
    description:
      "Strategy cache remembers which engine works per domain. Hard sites get stealth scripts, homepage warm-up, and challenge loops automatically.",
    visual: DotChartVisual,
  },
  {
    title: "Technical excellence",
    description:
      "Async job processing with Celery workers, Redis caching, and PostgreSQL persistence. Built for production scale.",
    visual: CircularProgressVisual,
  },
  {
    title: "Open source",
    description:
      "Fully open-source codebase. Self-host on your infrastructure or use our managed cloud. No vendor lock-in.",
    visual: CollaborationVisual,
  },
];

/* ── Main section ── */
export default function Benefits() {
  return (
    <div className="py-28 md:py-36">
      <div className="max-w-[1100px] mx-auto">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <div className="inline-flex mb-5 rounded-md">
            <div className="flex items-center gap-3 px-5 py-2">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="w-[2px] h-[8px]"
                    style={{
                      backgroundColor: "#2563eb",
                      opacity: i < 3 ? 1 : 0.3,
                    }}
                  />
                ))}
              </div>
              <span
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/60"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                {"\u27E8"} BENEFITS {"\u27E9"}
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Why choose DataBlue
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              A battle-tested scraping platform built for developers who need
              reliable data extraction without the infrastructure headache.
            </p>
          </div>
        </motion.div>

        {/* ── 2x2 Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-t border-l border-foreground/15 rounded-lg overflow-hidden">
          {benefits.map((benefit, i) => {
            const Visual = benefit.visual;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                }}
              >
                <div className="border-r border-b border-foreground/15 bg-[#0a0a0a] hover:bg-foreground/[0.03] transition-colors duration-300 rounded-lg">
                    {/* Visual area */}
                    <div className="h-[160px] border-b border-foreground/15 bg-[#080808] rounded-t-lg">
                      <Visual />
                    </div>

                    {/* Text area */}
                    <div className="p-7">
                      <h3 className="text-[16px] font-semibold mb-2.5 tracking-[-0.01em]">
                        {benefit.title}
                      </h3>
                      <p className="text-[13px] leading-[1.65] text-foreground/80">
                        {benefit.description}
                      </p>
                    </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
