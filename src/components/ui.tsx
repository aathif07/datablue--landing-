"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

/* ────────────────────────────────────────────────────────
   ProgressBars — Small vertical indicator bars
   ──────────────────────────────────────────────────────── */

export function ProgressBars({
  total = 3,
  filled,
  color = "#ff6f00",
}: {
  total?: number;
  filled: number;
  color?: string;
}) {
  return (
    <div className="flex gap-[2px]">
      {[...Array(total)].map((_, i) => (
        <div
          key={i}
          className="w-[2px] h-[10px]"
          style={{
            backgroundColor: color,
            opacity: i < filled ? 1 : 0.25,
          }}
        />
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────
   SectionBadge — Reusable section label with indicator
   bars + uppercase monospace text.
   ──────────────────────────────────────────────────────── */

export function SectionBadge({
  text,
  level = 3,
}: {
  text: string;
  level?: number;
}) {
  const barCount = Math.max(6, Math.min(10, 6 + Math.floor(level / 2.5)));

  return (
    <div className="inline-flex rounded-md">
      <div className="flex items-center gap-3 px-5 py-2">
        <div className="flex gap-[2px]">
          {[...Array(barCount)].map((_, i) => (
            <div
              key={i}
              className="w-[2px] h-[8px]"
              style={{
                backgroundColor: "#ff6f00",
                opacity: i < level ? 0.9 : 0.2,
              }}
            />
          ))}
        </div>
        <span
          className="text-[12px] uppercase tracking-[0.18em] text-foreground/50"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────
   SectionHeader — Badge + heading + optional description,
   animated with framer-motion whileInView.
   ──────────────────────────────────────────────────────── */

export function SectionHeader({
  badge,
  badgeLevel,
  title,
  description,
}: {
  badge: string;
  badgeLevel?: number;
  title: string | ReactNode;
  description?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className="mb-16"
    >
      <div className="mb-5">
        <SectionBadge text={badge} level={badgeLevel} />
      </div>

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(2rem,5vw,3.5rem)] leading-[1.08] tracking-[-0.02em]">
          {title}
        </h2>
        {description && (
          <p className="text-[14px] text-[#888] max-w-[380px] leading-[1.6]">
            {description}
          </p>
        )}
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────────
   Button — Styled button/link with rounded corners
   and hover effects. Supports primary & secondary variants.
   ──────────────────────────────────────────────────────── */

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const base =
    "inline-flex items-center gap-2 px-7 py-3 text-[14px] font-medium transition-colors duration-200 rounded-lg";
  const variants = {
    primary:
      "bg-white/15 text-foreground hover:bg-white/25",
    secondary:
      "bg-foreground/[0.03] text-foreground/70 hover:bg-foreground/[0.08] hover:text-foreground",
  };

  const inner = (
    <span className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );

  return (
    <div className="inline-flex">
      {href ? (
        <a href={href} className="inline-flex">
          {inner}
        </a>
      ) : (
        <button type="button" className="inline-flex">
          {inner}
        </button>
      )}
    </div>
  );
}
