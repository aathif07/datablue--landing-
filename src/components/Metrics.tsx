"use client";

import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import CyberScramble from "./CyberScramble";

/* ── Animated counter ── */
function CountUp({
  target,
  suffix,
  decimals = 0,
  inView,
}: {
  target: number;
  suffix: string;
  decimals?: number;
  inView: boolean;
}) {
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) =>
    decimals > 0 ? v.toFixed(decimals) : String(Math.round(v))
  );
  const displayRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(motionVal, target, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    });
    return () => controls.stop();
  }, [inView, motionVal, target]);

  useEffect(() => {
    const unsubscribe = rounded.on("change", (v) => {
      if (displayRef.current) {
        displayRef.current.textContent = String(v);
      }
    });
    return unsubscribe;
  }, [rounded]);

  return (
    <div className="flex items-baseline gap-1">
      <span
        ref={displayRef}
        className="text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-[1] tracking-[-0.04em]"
        style={{ background: "linear-gradient(180deg, #fff 30%, rgba(37,99,235,0.6))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
      >
        0
      </span>
      <span className="text-[clamp(1.2rem,2.5vw,1.8rem)] font-semibold text-foreground/80 tracking-[-0.02em]">
        {suffix}
      </span>
    </div>
  );
}

/* ── Bar indicator ── */
function BarIndicator({ count }: { count: number }) {
  return (
    <div className="flex gap-[3px]">
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="w-[3px] h-[14px]"
          style={{
            backgroundColor: "#2563eb",
            opacity: i < count ? 0.9 : 0.15,
          }}
        />
      ))}
    </div>
  );
}

/* ── Metric data ── */
const METRICS = [
  { id: "/001/", bars: 1, value: 5, suffix: "+", decimals: 0, label: "Scraping Engines" },
  { id: "/002/", bars: 2, value: 99.9, suffix: "%", decimals: 1, label: "Uptime SLA" },
  { id: "/003/", bars: 3, value: 10, suffix: "+", decimals: 0, label: "Data APIs" },
  { id: "/004/", bars: 4, value: 48, suffix: "ms", decimals: 0, label: "Avg Response Time" },
];

/* ── Card animation variant ── */
const cardVariant = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.12,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export default function Metrics() {
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { once: true, margin: "-80px" });

  return (
    <div>
      <div className="flex flex-col">
        {/* ── Header box (edges touch layout) ── */}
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
                    className="w-[2px] h-[8px]"
                    style={{
                      backgroundColor: "#2563eb",
                      opacity: i < 3 ? 1 : 0.3,
                    }}
                  />
                ))}
              </div>
              <CyberScramble
                as="span"
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/60"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                METRICS
              </CyberScramble>
            </div>
          </div>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Platform metrics
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[380px] leading-[1.6]">
              Real performance numbers from our production infrastructure, reflecting speed, reliability, and coverage.
            </p>
          </div>
        </motion.div>

        {/* ── Metric cards (shared edges, no gaps) ── */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-4 -mt-[1px]"
        >
          {METRICS.map((m, i) => (
            <motion.div
              key={m.id}
              custom={i}
              variants={cardVariant}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
            >
              <div
                  className="p-6 md:p-8 h-full border border-foreground/15 bg-background"
                >
                  <span
                    className="text-[11px] text-foreground/65 block mb-4"
                    style={{ fontFamily: "var(--font-geist-mono)" }}
                  >
                    {m.id}
                  </span>
                  <div className="mb-6">
                    <BarIndicator count={m.bars} />
                  </div>
                  <div className="mb-3">
                    <CountUp
                      target={m.value}
                      suffix={m.suffix}
                      decimals={m.decimals}
                      inView={isInView}
                    />
                  </div>
                  <span className="text-[13px] text-foreground/80 leading-[1.5] block">
                    {m.label}
                  </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
