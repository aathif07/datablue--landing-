"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ReactNode } from "react";

/* ── Card visual components ── */

/* Card 1: Mini price tracker chart - horizontal lines with dots */
function VisualPriceTracker() {
  const prices = [60, 38, 52];
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <svg width="180" height="100" viewBox="0 0 180 100" fill="none">
        {/* Grid lines */}
        {[25, 50, 75].map((y) => (
          <line key={y} x1="10" y1={y} x2="170" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        ))}
        {/* Price line */}
        <polyline
          points={prices.map((p, i) => `${30 + i * 60},${p}`).join(" ")}
          stroke="rgba(37,99,235,0.3)"
          strokeWidth="1.5"
          fill="none"
        />
        {/* Dots on the line */}
        {prices.map((p, i) => (
          <circle key={i} cx={30 + i * 60} cy={p} r="3" fill="rgba(37,99,235,0.25)" stroke="rgba(37,99,235,0.4)" strokeWidth="1" />
        ))}
        {/* Price labels */}
        {prices.map((p, i) => (
          <rect key={`r${i}`} x={20 + i * 60} y={p - 16} width="22" height="8" rx="1" fill="rgba(255,255,255,0.05)" />
        ))}
      </svg>
    </div>
  );
}

/* Card 2: Pipeline diagram - 3 connected boxes */
function VisualPipeline() {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <svg width="200" height="80" viewBox="0 0 200 80" fill="none">
        {/* Boxes */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={10 + i * 70}
              y="24"
              width="40"
              height="32"
              rx="3"
              stroke="rgba(37,99,235,0.25)"
              strokeWidth="1"
              fill="rgba(37,99,235,0.06)"
            />
            {/* Inner lines */}
            <line x1={18 + i * 70} y1="34" x2={42 + i * 70} y2="34" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1={18 + i * 70} y1="40" x2={36 + i * 70} y2="40" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </g>
        ))}
        {/* Arrows between boxes */}
        {[0, 1].map((i) => (
          <g key={`a${i}`}>
            <line
              x1={50 + i * 70}
              y1="40"
              x2={80 + i * 70}
              y2="40"
              stroke="rgba(37,99,235,0.2)"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <polygon
              points={`${77 + i * 70},37 ${81 + i * 70},40 ${77 + i * 70},43`}
              fill="rgba(37,99,235,0.2)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* Card 3: Mini search results skeleton */
function VisualSearchResults() {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <div className="flex flex-col gap-3 w-[180px]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-1.5">
            {/* Title line */}
            <div
              className="h-[6px] rounded-sm"
              style={{
                width: `${70 + i * 10}%`,
                background: "rgba(37,99,235,0.18)",
              }}
            />
            {/* URL line */}
            <div
              className="h-[4px] rounded-sm"
              style={{
                width: `${40 + i * 8}%`,
                background: "rgba(255,255,255,0.06)",
              }}
            />
            {/* Description lines */}
            <div className="h-[4px] rounded-sm w-full" style={{ background: "rgba(255,255,255,0.04)" }} />
            <div className="h-[4px] rounded-sm w-[85%]" style={{ background: "rgba(255,255,255,0.03)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* Card 4: Article text skeleton */
function VisualNewsLines() {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <div className="flex gap-4 w-[200px]">
        {/* Left column */}
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-[5px] w-[60%] rounded-sm" style={{ background: "rgba(37,99,235,0.2)" }} />
          <div className="h-[4px] w-full rounded-sm" style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="h-[4px] w-[90%] rounded-sm" style={{ background: "rgba(255,255,255,0.04)" }} />
          <div className="h-[4px] w-[75%] rounded-sm" style={{ background: "rgba(255,255,255,0.04)" }} />
          <div className="mt-2 h-[5px] w-[55%] rounded-sm" style={{ background: "rgba(37,99,235,0.15)" }} />
          <div className="h-[4px] w-full rounded-sm" style={{ background: "rgba(255,255,255,0.05)" }} />
          <div className="h-[4px] w-[80%] rounded-sm" style={{ background: "rgba(255,255,255,0.04)" }} />
        </div>
        {/* Right thumbnail placeholder */}
        <div className="w-[50px] flex flex-col gap-2">
          <div className="w-full aspect-square rounded-sm" style={{ background: "rgba(37,99,235,0.08)" }} />
          <div className="w-full aspect-square rounded-sm" style={{ background: "rgba(255,255,255,0.04)" }} />
        </div>
      </div>
    </div>
  );
}

/* Card 5: Mini spreadsheet / table skeleton */
function VisualSpreadsheet() {
  const cols = 4;
  const rows = 4;
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <svg width="180" height="90" viewBox="0 0 180 90" fill="none">
        {/* Header row */}
        <rect x="10" y="10" width="160" height="14" rx="1" fill="rgba(37,99,235,0.1)" />
        {Array.from({ length: cols }).map((_, c) => (
          <rect key={`h${c}`} x={14 + c * 40} y="13" width="28" height="7" rx="1" fill="rgba(37,99,235,0.15)" />
        ))}
        {/* Data rows */}
        {Array.from({ length: rows }).map((_, r) => (
          <g key={`r${r}`}>
            <line x1="10" y1={30 + r * 16} x2="170" y2={30 + r * 16} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            {Array.from({ length: cols }).map((_, c) => (
              <rect
                key={`c${r}${c}`}
                x={14 + c * 40}
                y={33 + r * 16}
                width={20 + ((r + c) % 3) * 4}
                height="6"
                rx="1"
                fill={c === 0 ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.04)"}
              />
            ))}
          </g>
        ))}
        {/* Outer border */}
        <rect x="10" y="10" width="160" height="74" rx="2" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none" />
      </svg>
    </div>
  );
}

/* Card 6: Mini line chart with price trend */
function VisualFlightChart() {
  const points = [65, 58, 62, 45, 50, 38, 42, 30, 35];
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${12 + i * 18},${p}`).join(" ");
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-60">
      <svg width="180" height="90" viewBox="0 0 180 90" fill="none">
        {/* Horizontal grid */}
        {[20, 40, 60].map((y) => (
          <line key={y} x1="10" y1={y} x2="170" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        ))}
        {/* Area fill */}
        <path
          d={`${pathD} L${12 + (points.length - 1) * 18},80 L12,80 Z`}
          fill="rgba(37,99,235,0.08)"
        />
        {/* Trend line */}
        <path d={pathD} stroke="rgba(37,99,235,0.3)" strokeWidth="1.5" fill="none" />
        {/* Highlight the lowest point */}
        <circle cx={12 + 7 * 18} cy={30} r="3" fill="rgba(37,99,235,0.25)" stroke="rgba(37,99,235,0.45)" strokeWidth="1" />
        {/* Label at lowest */}
        <rect x={12 + 7 * 18 - 12} y={16} width="24" height="10" rx="2" fill="rgba(37,99,235,0.12)" />
      </svg>
    </div>
  );
}

/* ── Project data ── */
const PROJECTS: {
  num: string;
  tag: string;
  title: string;
  visual: () => ReactNode;
}[] = [
  { num: "/001/", tag: "Scraping", title: "E-Commerce Monitoring", visual: VisualPriceTracker },
  { num: "/002/", tag: "Extraction", title: "Real Estate Data Pipeline", visual: VisualPipeline },
  { num: "/003/", tag: "Data API", title: "Google SERP Tracker", visual: VisualSearchResults },
  { num: "/004/", tag: "Crawling", title: "News Aggregator", visual: VisualNewsLines },
  { num: "/005/", tag: "Full Stack", title: "Lead Generation Engine", visual: VisualSpreadsheet },
  { num: "/006/", tag: "Data API", title: "Flight Price Monitor", visual: VisualFlightChart },
];

/* ── Stagger container + child variants ── */
const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

export default function CaseStudies() {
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
                    className="w-[2px] h-[8px] bg-blue-500/80"
                    style={{ opacity: i < 3 ? 1 : 0.3 }}
                  />
                ))}
              </div>
              <span
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/60"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                USE CASES
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Built for real workloads
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              See how teams use DataBlue to extract, monitor, and transform
              web data at scale.
            </p>
          </div>
        </motion.div>

        {/* ── Card Grid ── */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {PROJECTS.map((project) => (
            <motion.div
              key={project.num}
              variants={cardVariant}
              className="group relative overflow-hidden bg-[#0a0a0a] hover:brightness-[1.15] hover:scale-[1.015] transition-all duration-300 ease-out"
            >
                {/* ── Image placeholder area ── */}
                <div
                  className="relative w-full aspect-[16/10] rounded-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #0a0a0a 0%, #141414 40%, #111 100%)",
                  }}
                >
                  {/* Card-specific visual */}
                  <project.visual />
                  {/* Bottom gradient fade */}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0a0a] to-transparent" />

                  {/* ── Top-left: number badge ── */}
                  <div className="absolute top-4 left-4">
                    <span
                      className="block px-3 py-1.5 text-[11px] text-foreground/80 rounded-md"
                      style={{ fontFamily: "var(--font-geist-mono)" }}
                    >
                      {project.num}
                    </span>
                  </div>

                  {/* ── Top-right: category badge ── */}
                  <div className="absolute top-4 right-4">
                    <span
                      className="block px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-foreground/60 rounded-md"
                      style={{ fontFamily: "var(--font-geist-mono)" }}
                    >
                      {project.tag}
                    </span>
                  </div>

                  {/* ── Bottom-left: title ── */}
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground/90">
                      {project.title}
                    </h3>
                  </div>

                  {/* ── Bottom-right: arrow button ── */}
                  <div className="absolute bottom-4 right-4">
                    <div className="w-8 h-8 flex items-center justify-center rounded-md group-hover:scale-105 transition-transform duration-200">
                      <ArrowUpRight className="w-3.5 h-3.5 text-foreground/65 group-hover:text-foreground/80 transition-colors duration-200" />
                    </div>
                  </div>
                </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
