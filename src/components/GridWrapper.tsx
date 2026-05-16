"use client";

import { ReactNode } from "react";
import dynamic from "next/dynamic";

const MagnetLines = dynamic(() => import("./MagnetLines"), { ssr: false });

/**
 * Grid layout with vertical border lines, horizontal section dividers,
 * "+" crosshair marks, and floating labels on the borders.
 */

/* ── Floating label that sits on the border line ── */
function BorderLabel({
  text,
  side,
  top,
}: {
  text: string;
  side: "left" | "right";
  top: string;
}) {
  return (
    <div
      className="absolute z-20 pointer-events-none hidden md:block"
      style={{
        top,
        [side]: side === "left" ? "-1px" : "-1px",
        transform: side === "left" ? "translateX(-100%)" : "translateX(100%)",
      }}
    >
      <div
        className="flex items-center gap-0"
        style={{
          [side === "left" ? "paddingRight" : "paddingLeft"]: "12px",
        }}
      >
        {/* Horizontal line connecting to the border */}
        <div
          style={{
            width: "20px",
            height: "1px",
            background: "hsla(var(--foreground), 0.08)",
            order: side === "left" ? 1 : 0,
          }}
        />
        <span
          className="text-[10px] text-foreground/15 tracking-[0.12em] whitespace-nowrap"
          style={{
            fontFamily: "var(--font-geist-mono)",
            order: side === "left" ? 0 : 1,
            [side === "left" ? "paddingRight" : "paddingLeft"]: "8px",
          }}
        >
          [ {text} ]
        </span>
      </div>
    </div>
  );
}

/* ── Section wrapper with horizontal divider + crosshair marks ── */
export function GridSection({
  children,
  className = "",
  id,
  noBorderTop = false,
  labelsLeft,
  labelsRight,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  noBorderTop?: boolean;
  labelsLeft?: { text: string; top: string }[];
  labelsRight?: { text: string; top: string }[];
}) {
  return (
    <section
      id={id}
      className={`relative px-0 ${className}`}
    >
      <div
        className={`relative mx-auto w-full border-l border-r border-foreground/10 ${
          noBorderTop ? "" : "border-t border-t-foreground/10"
        }`}
        style={{ maxWidth: "100%", borderRadius: noBorderTop ? "0" : "6px 6px 0 0" }}
      >
        {/* Floating labels on left border */}
        {labelsLeft?.map((l) => (
          <BorderLabel key={l.text} text={l.text} side="left" top={l.top} />
        ))}

        {/* Floating labels on right border */}
        {labelsRight?.map((l) => (
          <BorderLabel key={l.text} text={l.text} side="right" top={l.top} />
        ))}

        {children}
      </div>
    </section>
  );
}

/* ── The outer page wrapper ── */
export default function GridWrapper({ children }: { children: ReactNode }) {
  return <div className="relative flex flex-col">{children}</div>;
}

