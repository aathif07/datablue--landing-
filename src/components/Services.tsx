"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

const AsciiBackground = dynamic(() => import("./AsciiBackground"), { ssr: false });

import CyberScramble from "./CyberScramble";

/* ── Tag pill ── */
function Tag({ label }: { label: string }) {
  return (
    <span
      className="inline-block px-3 py-1.5 text-[12px] uppercase tracking-[0.08em] text-foreground border border-white/30 rounded-md"
      style={{ fontFamily: "var(--font-geist-mono)" }}
    >
      {label}
    </span>
  );
}

/* =================================================================
   ILLUSTRATION 1: Web Scraping — Concurrency Race
   ================================================================= */
function ScrapingIllustration() {
  const engines = [
    { name: "HTTP", duration: 2.8, latency: "48ms" },
    { name: "curl", duration: 3.6, latency: "112ms" },
    { name: "Chromium", duration: 4.2, latency: "203ms" },
    { name: "Firefox", duration: 3.9, latency: "178ms" },
    { name: "Stealth", duration: 4.5, latency: "261ms" },
  ];

  return (
    <div
      className="relative h-full w-full overflow-hidden p-6 flex flex-col justify-center gap-[14px]"
      style={{
        background:
          "none",
      }}
    >
      {/* 200 OK label */}
      <div
        className="absolute right-6 top-4 text-[10px] text-foreground/60"
        style={{ fontFamily: "var(--font-geist-mono)" }}
      >
        200 OK
      </div>

      {engines.map((e, i) => (
        <div key={e.name} className="flex items-center gap-3">
          <span
            className="text-[10px] text-foreground w-[56px] text-right shrink-0"
            style={{ fontFamily: "var(--font-geist-mono)" }}
          >
            {e.name}
          </span>
          <div className="flex-1 h-[10px] rounded-full overflow-hidden bg-foreground/[0.05] relative">
            {/* Racing bar */}
            <motion.div
              className="h-full rounded-full theme-draw"
              animate={{ width: ["0%", "100%"] }}
              transition={{
                duration: e.duration,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
                delay: i * 0.15,
              }}
            />
            {/* Glowing dot at the head */}
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-[6px] h-[6px] rounded-full theme-draw"
              animate={{ left: ["0%", "100%"] }}
              transition={{
                duration: e.duration,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
                delay: i * 0.15,
              }}
            />
          </div>
          {/* Completion indicator — fades in/out at the end of each cycle */}
          <motion.span
            className="text-[9px] text-foreground/70 w-[52px] shrink-0 text-left"
            style={{ fontFamily: "var(--font-geist-mono)" }}
            animate={{
              opacity: [0, 0, 0, 0, 1, 1, 0],
            }}
            transition={{
              duration: e.duration,
              repeat: Infinity,
              repeatType: "loop",
              ease: "linear",
              delay: i * 0.15,
            }}
          >
            ✓ {e.latency}
          </motion.span>
        </div>
      ))}

      {/* Winner badge */}
      <motion.div className="absolute bottom-4 left-6 flex items-center gap-1.5">
        <motion.div
          className="w-[6px] h-[6px] rounded-full"
          style={{
            background: "var(--theme-draw)",
            boxShadow: "none",
          }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span
          className="text-[10px] text-foreground/90"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          FASTEST: HTTP — 48ms
        </span>
      </motion.div>
    </div>
  );
}

/* =================================================================
   ILLUSTRATION 2: AI Extraction — DOM-to-JSON Transformer
   ================================================================= */
function ExtractionIllustration() {
  const htmlLines = [
    '<div class="product">',
    '  <h1 class="title">',
    "    MacBook Pro 16\"",
    "  </h1>",
    '  <span class="price">',
    "    $2,499",
    "  </span>",
    '  <div class="rating">',
    "    ★★★★☆ 4.8/5",
    "  </div>",
    '  <span class="stock">',
    "    In Stock",
    "  </span>",
    "</div>",
    '<div class="product">',
    '  <h1 class="title">',
    "    iPad Air",
    "  </h1>",
    '  <span class="price">',
    "    $599",
    "  </span>",
  ];

  /* The full JSON string to type out character by character */
  const jsonRaw = `{
  "name": "MacBook Pro",
  "price": 2499,
  "rating": 4.8,
  "in_stock": true
}`;

  const typingDuration = 4; /* seconds per full cycle */
  const pauseDuration = 2; /* pause at the end before restarting */

  /* Scroll offset for the HTML column (loops continuously) */
  const htmlScrollHeight = htmlLines.length * 16; /* ~16px per line */

  /* We tokenize jsonRaw into colored spans for the typing effect */
  type JsonToken = { text: string; color: string };
  const jsonTokens: JsonToken[] = [];
  const tokenRegex = /("(?:\\.|[^"\\])*")\s*:\s*|("(?:\\.|[^"\\])*")|(\d+\.?\d*)|(\btrue\b|\bfalse\b|\bnull\b)|([{}[\],:\s]+)/g;
  let match: RegExpExecArray | null;
  let lastIndex = 0;
  const raw = jsonRaw;
  while ((match = tokenRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      jsonTokens.push({ text: raw.slice(lastIndex, match.index), color: "var(--theme-draw-40)" });
    }
    if (match[1]) {
      /* key */
      jsonTokens.push({ text: match[1], color: "var(--theme-draw)" });
      const rest = match[0].slice(match[1].length);
      if (rest) jsonTokens.push({ text: rest, color: "var(--theme-draw-40)" });
    } else if (match[2]) {
      /* string value */
      jsonTokens.push({ text: match[2], color: "var(--theme-draw)" });
    } else if (match[3]) {
      /* number */
      jsonTokens.push({ text: match[3], color: "var(--theme-draw)" });
    } else if (match[4]) {
      /* boolean / null */
      jsonTokens.push({ text: match[4], color: "var(--theme-draw)" });
    } else if (match[5]) {
      /* punctuation / whitespace */
      jsonTokens.push({ text: match[5], color: "var(--theme-draw-40)" });
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < raw.length) {
    jsonTokens.push({ text: raw.slice(lastIndex), color: "var(--theme-draw-40)" });
  }

  /* Flatten tokens into individual characters with colors */
  const chars = jsonTokens.flatMap((t) =>
    t.text.split("").map((ch) => ({ ch, color: t.color }))
  );
  const totalChars = chars.length;

  /* Use state to drive the typing loop */
  const [visibleChars, setVisibleChars] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let charIndex = 0;
    const msPerChar = (typingDuration * 1000) / totalChars;
    let pausing = false;

    const tick = () => {
      if (pausing) return;
      charIndex++;
      if (charIndex > totalChars) {
        pausing = true;
        setTimeout(() => {
          charIndex = 0;
          setVisibleChars(0);
          pausing = false;
        }, pauseDuration * 1000);
        return;
      }
      setVisibleChars(charIndex);
    };

    intervalRef.current = setInterval(tick, msPerChar);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [totalChars, typingDuration, pauseDuration]);

  return (
    <div
      className="relative h-full w-full overflow-hidden p-6 flex items-center"
      style={{
        background:
          "none",
      }}
    >
      {/* LEFT: Scrolling HTML code */}
      <div className="w-[34%] shrink-0 overflow-hidden relative" style={{ height: htmlLines.length * 14, maxHeight: 180 }}>
        <motion.div
          className="flex flex-col gap-[2px]"
          animate={{ y: [0, -htmlScrollHeight] }}
          transition={{
            duration: 12,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
          }}
        >
          {/* Duplicate lines for seamless looping */}
          {[...htmlLines, ...htmlLines].map((line, i) => (
            <div
              key={i}
              className="text-[8px] leading-[14px] text-foreground/30 whitespace-nowrap overflow-hidden"
              style={{ fontFamily: "var(--font-geist-mono)" }}
            >
              {line}
            </div>
          ))}
        </motion.div>
      </div>

      {/* CENTER: Pulsing chevron arrows */}
      <div className="w-[14%] shrink-0 flex items-center justify-center">
        <motion.span
          className="text-[20px] font-bold select-none"
          style={{
            fontFamily: "var(--font-geist-mono)",
            color: "var(--theme-draw)",
            textShadow: "none",
          }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ›››
        </motion.span>
      </div>

      {/* RIGHT: Typed JSON output */}
      <div className="w-[52%] shrink-0 overflow-hidden">
        <pre
          className="text-[9px] leading-[1.6] whitespace-pre-wrap"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          {chars.map((c, i) => (
            <span
              key={i}
              style={{
                color: c.color,
                opacity: i < visibleChars ? 1 : 0,
                transition: "opacity 0.05s",
              }}
            >
              {c.ch}
            </span>
          ))}
          {/* Blinking cursor */}
          <motion.span
            style={{ color: "var(--theme-draw)" }}
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: "mirror" }}
          >
            ▌
          </motion.span>
        </pre>
      </div>

      {/* LLM badge */}
      <div className="absolute bottom-4 right-6 flex items-center gap-1.5">
        <motion.div
          className="w-[6px] h-[6px] rounded-full"
          style={{
            background: "var(--theme-draw)",
            boxShadow: "none",
          }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span
          className="text-[10px] text-foreground/90"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          LLM EXTRACTED
        </span>
      </div>
    </div>
  );
}

/* =================================================================
   ILLUSTRATION 3: Smart Crawling — Live Graph Traversal
   ================================================================= */
function CrawlingIllustration() {
  /* depth 0 */
  const nodes = [
    { id: 0, x: 50, y: 8,  label: "/",         depth: 0 },
    /* depth 1 */
    { id: 1, x: 25, y: 30, label: "/products",  depth: 1 },
    { id: 2, x: 75, y: 30, label: "/about",     depth: 1 },
    /* depth 2 */
    { id: 3, x: 10, y: 52, label: "/p/1",       depth: 2 },
    { id: 4, x: 35, y: 52, label: "/p/2",       depth: 2 },
    { id: 5, x: 62, y: 52, label: "/team",      depth: 2 },
    { id: 6, x: 88, y: 52, label: "/blog",      depth: 2 },
    /* depth 3 */
    { id: 7, x: 18, y: 74, label: "/p/3",       depth: 3 },
    { id: 8, x: 42, y: 74, label: "/p/4",       depth: 3 },
  ];

  const edges: [number, number][] = [
    [0, 1], [0, 2],
    [1, 3], [1, 4],
    [2, 5], [2, 6],
    [3, 7], [4, 8],
  ];

  /* Helpers for depth-based styling */
  const nodeRadius = (depth: number) => [5, 3.8, 2.8, 2][depth] ?? 2;
  const nodeOpacity = (depth: number) => [1, 0.9, 0.6, 0.4][depth] ?? 0.3;
  const nodeFill = (depth: number) =>
    depth <= 1 ? "var(--theme-draw)" : `var(--theme-draw)`;
  const nodeStroke = (depth: number) =>
    depth === 0
      ? "var(--theme-draw-60)"
      : depth === 1
        ? "var(--theme-draw-60)"
        : "var(--theme-draw-40)";

  /* Stagger delay per depth level */
  const depthDelay = (depth: number) => 0.2 + depth * 0.4;

  return (
    <div
      className="relative h-full w-full overflow-hidden p-6"
      style={{
        background:
          "none",
      }}
    >
      <svg
        viewBox="0 0 100 90"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="crawlNodeGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="crawlPulseGlow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Edges with flowing pulse (animated dashoffset) */}
        {edges.map(([from, to], i) => {
          const parentDepth = nodes[from].depth;
          const delay = depthDelay(parentDepth) + (i % 2) * 0.15;
          return (
            <g key={`edge-${i}`}>
              {/* Static line that draws in */}
              <motion.line
                x1={nodes[from].x}
                y1={nodes[from].y}
                x2={nodes[to].x}
                y2={nodes[to].y}
                stroke="var(--theme-draw-40)"
                strokeWidth="0.5"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay,
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                }}
              />
              {/* Flowing pulse overlay */}
              <motion.line
                x1={nodes[from].x}
                y1={nodes[from].y}
                x2={nodes[to].x}
                y2={nodes[to].y}
                stroke="var(--theme-draw)"
                strokeWidth="0.6"
                strokeDasharray="3 6"
                initial={{ strokeDashoffset: 20, opacity: 0 }}
                whileInView={{ opacity: 0.6 }}
                viewport={{ once: true }}
                transition={{ delay: delay + 0.3, duration: 0.3 }}
                style={{ animation: `crawlPulse ${2 + i * 0.2}s linear infinite` }}
              />
            </g>
          );
        })}

        {/* Nodes — spawn with whileInView staggered by depth */}
        {nodes.map((node) => {
          const delay = depthDelay(node.depth);
          const r = nodeRadius(node.depth);
          return (
            <motion.g
              key={`node-${node.id}`}
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                delay,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              {/* Glow ring for active (depth 0-1) nodes */}
              {node.depth <= 1 && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={r + 3}
                  fill="var(--theme-draw-40)"
                  filter="url(#crawlNodeGlow)"
                  animate={{ r: [r + 2, r + 4, r + 2] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={r}
                fill={nodeFill(node.depth)}
                stroke={nodeStroke(node.depth)}
                strokeWidth="0.4"
              />
              <text
                x={node.x}
                y={node.y + r + 5}
                textAnchor="middle"
                fill="var(--theme-draw)"
                fontSize="3"
                fontFamily="var(--font-geist-mono)"
              >
                {node.label}
              </text>
            </motion.g>
          );
        })}

        {/* Crawl dot 1: / -> /products -> /p/1 -> /p/3 */}
        <motion.circle
          r="1.4"
          fill="var(--theme-draw)"
          filter="url(#crawlPulseGlow)"
          initial={{ cx: nodes[0].x, cy: nodes[0].y, opacity: 0 }}
          whileInView={{
            cx: [nodes[0].x, nodes[1].x, nodes[3].x, nodes[7].x, nodes[7].x],
            cy: [nodes[0].y, nodes[1].y, nodes[3].y, nodes[7].y, nodes[7].y],
            opacity: [0, 1, 1, 1, 0],
          }}
          viewport={{ once: true }}
          transition={{
            delay: 1.2,
            duration: 2.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1,
          }}
        />
        {/* Crawl dot 2: / -> /about -> /blog */}
        <motion.circle
          r="1.4"
          fill="var(--theme-draw)"
          filter="url(#crawlPulseGlow)"
          initial={{ cx: nodes[0].x, cy: nodes[0].y, opacity: 0 }}
          whileInView={{
            cx: [nodes[0].x, nodes[2].x, nodes[6].x, nodes[6].x],
            cy: [nodes[0].y, nodes[2].y, nodes[6].y, nodes[6].y],
            opacity: [0, 1, 1, 0],
          }}
          viewport={{ once: true }}
          transition={{
            delay: 1.5,
            duration: 2,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1.5,
          }}
        />
        {/* Crawl dot 3: / -> /products -> /p/2 -> /p/4 */}
        <motion.circle
          r="1.2"
          fill="var(--theme-draw)"
          filter="url(#crawlPulseGlow)"
          initial={{ cx: nodes[0].x, cy: nodes[0].y, opacity: 0 }}
          whileInView={{
            cx: [nodes[0].x, nodes[1].x, nodes[4].x, nodes[8].x, nodes[8].x],
            cy: [nodes[0].y, nodes[1].y, nodes[4].y, nodes[8].y, nodes[8].y],
            opacity: [0, 1, 1, 1, 0],
          }}
          viewport={{ once: true }}
          transition={{
            delay: 1.8,
            duration: 2.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1.2,
          }}
        />
      </svg>

      {/* Depth counter */}
      <motion.div
        className="absolute bottom-4 left-6 flex items-center gap-1.5"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.8, duration: 0.4 }}
      >
        <motion.div
          className="w-[6px] h-[6px] rounded-full"
          style={{
            background: "var(--theme-draw)",
            boxShadow: "none",
          }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span
          className="text-[10px] text-foreground/90"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          DEPTH: 3 — 9 PAGES
        </span>
      </motion.div>
    </div>
  );
}

/* ── Illustrations array matching row order ── */
const ILLUSTRATIONS = [
  ScrapingIllustration,
  ExtractionIllustration,
  CrawlingIllustration,
];

/* ── Service data ── */
const SERVICES = [
  {
    num: "/001/",
    title: "Web Scraping",
    description:
      "Race 5 scraping engines in parallel — HTTP, curl-impersonate, stealth Chromium, Camoufox Firefox, and a proprietary stealth engine. First valid response wins.",
    tags: ["HTTP", "Chromium", "Firefox", "Stealth"],
  },
  {
    num: "/002/",
    title: "AI Extraction",
    description:
      "Define a JSON schema and let LLM-powered extraction turn any webpage into structured data. Supports nested objects, markdown output, and automatic field mapping.",
    tags: ["Schema", "JSON", "LLM", "Markdown"],
  },
  {
    num: "/003/",
    title: "Smart Crawling",
    description:
      "BFS and DFS site crawling with configurable depth, concurrency, path filters, and robots.txt compliance. Map entire sites or target specific content trees.",
    tags: ["BFS/DFS", "Depth Control", "Filters", "Sitemap"],
  },
];

/* ── Row animation variants ── */
const rowVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.15,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export default function Services() {
  return (
    <div>
      <div className="flex flex-col">
        {/* ── Section Header (edge-fitted box) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="border border-foreground/15 bg-foreground/[0.02] p-10 md:p-12"
        >
          <div className="inline-flex mb-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="w-[2px] h-[10px]"
                    style={{
                      background: "var(--theme-draw)",
                      opacity: i % 2 === 0 ? 1 : 0.4,
                    }}
                  />
                ))}
              </div>
              <CyberScramble
                as="span"
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/60"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                Services
              </CyberScramble>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground">
              What&apos;s included
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              A focused set of scraping capabilities delivered through a single
              API, built for speed, reliability, and structured data at scale.
            </p>
          </div>
        </motion.div>

        {/* ── Stacked Rows (edge-fitted, shared borders) ── */}
        <div className="relative -mt-[1px] overflow-hidden">

          {SERVICES.map((service, i) => {
            const Illustration = ILLUSTRATIONS[i];

            return (
              <motion.div
                key={service.num}
                custom={i}
                variants={rowVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                className="relative"
              >
                {/* Row content */}
                <div className="flex flex-col md:flex-row border border-foreground/15 -mt-[1px]">
                  {/* LEFT SIDE (~60%) — Info */}
                  <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col">
                    {/* Number label */}
                    <span
                      className="text-[11px] text-foreground/50 block mb-6"
                      style={{ fontFamily: "var(--font-geist-mono)" }}
                    >
                      {service.num}
                    </span>

                    {/* Title */}
                    <h3 className="text-[22px] md:text-[26px] font-semibold tracking-[-0.02em] mb-3 text-foreground">
                      {service.title}
                    </h3>

                    {/* Description */}
                    <p className="text-[13px] leading-[1.75] text-foreground/80 mb-8 max-w-[480px]">
                      {service.description}
                    </p>

                    {/* Capability tags */}
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {service.tags.map((tag) => (
                        <Tag key={tag} label={tag} />
                      ))}
                    </div>
                  </div>

                  {/* RIGHT SIDE (~40%) — Illustration */}
                  <div className="w-full md:w-1/2 border-t md:border-t-0 md:border-l border-foreground/15 relative">
                    <div className="h-[280px] md:h-[350px] relative">
                      <AsciiBackground variant="crawling" />
                      <div className="relative z-10 h-full">
                        <Illustration />
                      </div>
                    </div>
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
