"use client";

import { motion } from "framer-motion";
import { UserPlus, Settings, Database, LucideIcon } from "lucide-react";
import CyberScramble from "./CyberScramble";

/* ── Progress bars (3 vertical bars, filled up to `step`) ──────────── */
function ProgressBars({ step }: { step: number }) {
  return (
    <div className="flex gap-[3px]">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="w-[3px] h-[14px] rounded-[1px]"
          style={{
            backgroundColor: i <= step ? "#2563eb" : "rgba(255,255,255,0.1)",
          }}
        />
      ))}
    </div>
  );
}

/* ── Process card data ─────────────────────────────────────────────── */
const STEPS: { num: string; step: number; title: string; desc: string; icon: LucideIcon }[] = [
  {
    num: "/001/",
    step: 1,
    title: "Sign Up",
    desc: "Create an account and get instant API access with 500 free credits. No credit card required. Start scraping in under a minute.",
    icon: UserPlus,
  },
  {
    num: "/002/",
    step: 2,
    title: "Configure",
    desc: "Send scrape requests via our REST API or dashboard. Define URLs, output formats, extraction schemas, and crawl depth — we handle proxies, anti-bot, and retries.",
    icon: Settings,
  },
  {
    num: "/003/",
    step: 3,
    title: "Get Data",
    desc: "Receive clean, structured data in JSON, markdown, or HTML. Real-time SSE updates for async jobs. Webhooks for automated pipelines.",
    icon: Database,
  },
];

/* ── Tech stack labels ─────────────────────────────────────────────── */
const TECH_LABELS = ["Python", "FastAPI", "Playwright", "Redis", "Celery", "PostgreSQL"];

function TechIcon({ index }: { index: number }) {
  return (
    <div className="w-[50px] h-[50px] flex items-center justify-center bg-foreground/[0.04] rounded-md">
      <span
        className="text-[9px] uppercase tracking-[0.05em] text-foreground/60 text-center leading-tight"
        style={{ fontFamily: "var(--font-geist-mono)", opacity: 0.5 + index * 0.08 }}
      >
        {TECH_LABELS[index]}
      </span>
    </div>
  );
}

/* ── Main Component ────────────────────────────────────────────────── */
export default function Process() {
  return (
    <div>
      <div className="flex flex-col">
        {/* ── Box 1: Header (full width, edges touch layout) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="border border-foreground/15 bg-background p-10 md:p-12"
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              {/* Badge */}
              <div className="inline-flex mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex gap-[2px]">
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="w-[2px] h-[8px] bg-blue-500/80"
                        style={{ opacity: i < 3 ? 1 : 0.3 }}
                      />
                    ))}
                  </div>
                  <CyberScramble
                    as="span"
                    className="text-[12px] uppercase tracking-[0.18em] text-foreground/50"
                    style={{ fontFamily: "var(--font-geist-mono)" }}
                  >
                    Process
                  </CyberScramble>
                </div>
              </div>
              <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                How it works
              </h2>
            </div>
            <p className="text-[14px] text-[#888] max-w-[380px] leading-[1.65]">
              A simple, transparent workflow — configure your scrape, we handle
              the infrastructure, and deliver clean data back.
            </p>
          </div>
        </motion.div>

        {/* ── Box 2 & 3: Process cards in 2 columns (shared borders) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 -mt-[1px]">
          {/* Box 2: Sign Up + Tech Stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="border border-foreground/15 bg-background p-8 md:p-10 flex flex-col"
          >
            {/* Card: Sign Up */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-5">
                <span className="text-[12px] text-foreground/65" style={{ fontFamily: "var(--font-geist-mono)" }}>/001/</span>
                <ProgressBars step={1} />
              </div>
              <UserPlus className="w-5 h-5 text-[#2563eb] mb-3" />
              <h3 className="text-[18px] font-semibold tracking-[-0.01em] mb-3">Sign Up</h3>
              <p className="text-[13px] leading-[1.65] text-foreground/80">{STEPS[0].desc}</p>
            </div>

            {/* Tech stack */}
            <div className="mt-auto pt-8 border-t border-foreground/15">
              <span
                className="text-[11px] uppercase tracking-[0.16em] text-foreground/50 block mb-4"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                Our tech stack
              </span>
              <div className="flex flex-wrap gap-2">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: 0.3 + i * 0.06,
                      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                    }}
                  >
                    <TechIcon index={i} />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Box 3: Configure + Get Data */}
          <div className="flex flex-col -ml-[1px]">
            {STEPS.slice(1).map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.5,
                  delay: 0.2 + i * 0.1,
                  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                }}
                className="border border-foreground/15 bg-background p-8 md:p-10 flex-1 -mt-[1px] first:mt-0"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[12px] text-foreground/65" style={{ fontFamily: "var(--font-geist-mono)" }}>{s.num}</span>
                  <ProgressBars step={s.step} />
                </div>
                <s.icon className="w-5 h-5 text-[#2563eb] mb-3" />
                <h3 className="text-[18px] font-semibold tracking-[-0.01em] mb-3">{s.title}</h3>
                <p className="text-[13px] leading-[1.65] text-foreground/80">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
