"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./SearchPills.css";

interface PillItem {
  label: string;
}

interface SearchPillsProps {
  items: PillItem[];
  activeIndex?: number;
  onSelect?: (index: number) => void;
  ease?: string;
  baseColor?: string;
  pillColor?: string;
  hoveredPillTextColor?: string;
  pillTextColor?: string;
  layoutId?: string;
}

export default function SearchPills({
  items,
  activeIndex = 0,
  onSelect,
  ease = "power3.easeOut",
  baseColor = "#000000",
  pillColor = "rgba(255,255,255,0.1)",
  hoveredPillTextColor = "#000000",
  pillTextColor = "rgba(255,255,255,0.7)",
}: SearchPillsProps) {
  const [active, setActive] = useState(activeIndex);

  // Sync internal state + trigger GSAP flash animation when controlled prop changes
  const prevActiveRef = useRef(activeIndex);
  useEffect(() => {
    if (activeIndex !== prevActiveRef.current) {
      // Animate out the old pill
      const oldTl = tlRefs.current[prevActiveRef.current];
      if (oldTl) {
        activeTweenRefs.current[prevActiveRef.current]?.kill();
        activeTweenRefs.current[prevActiveRef.current] = oldTl.tweenTo(0, { duration: 0.2, ease, overwrite: "auto" });
      }
      // Flash the new pill: animate in, then back out
      const newTl = tlRefs.current[activeIndex];
      if (newTl) {
        activeTweenRefs.current[activeIndex]?.kill();
        activeTweenRefs.current[activeIndex] = newTl.tweenTo(newTl.duration(), {
          duration: 0.3,
          ease,
          overwrite: "auto",
          onComplete: () => {
            // After filling in, animate back out
            setTimeout(() => {
              activeTweenRefs.current[activeIndex]?.kill();
              activeTweenRefs.current[activeIndex] = newTl.tweenTo(0, { duration: 0.35, ease, overwrite: "auto" });
            }, 400);
          },
        });
      }
      prevActiveRef.current = activeIndex;
    }
    setActive(activeIndex);
  }, [activeIndex, ease]);

  const circleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tlRefs = useRef<gsap.core.Timeline[]>([]);
  const activeTweenRefs = useRef<gsap.core.Tween[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layout = () => {
      circleRefs.current.forEach((circle, index) => {
        if (!circle?.parentElement) return;

        const pill = circle.parentElement;
        const rect = pill.getBoundingClientRect();
        const { width: w, height: h } = rect;
        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, { xPercent: -50, scale: 0, transformOrigin: `50% ${originY}px` });

        const label = pill.querySelector(".sp-label") as HTMLElement;
        const hover = pill.querySelector(".sp-label-hover") as HTMLElement;

        if (label) gsap.set(label, { y: 0 });
        if (hover) gsap.set(hover, { y: h + 12, opacity: 0 });

        tlRefs.current[index]?.kill();
        const tl = gsap.timeline({ paused: true });

        tl.to(circle, { scale: 1.2, xPercent: -50, duration: 2, ease, overwrite: "auto" }, 0);
        if (label) tl.to(label, { y: -(h + 8), duration: 2, ease, overwrite: "auto" }, 0);
        if (hover) {
          gsap.set(hover, { y: Math.ceil(h + 100), opacity: 0 });
          tl.to(hover, { y: 0, opacity: 1, duration: 2, ease, overwrite: "auto" }, 0);
        }

        tlRefs.current[index] = tl;
      });
    };

    layout();
    window.addEventListener("resize", layout);
    if (document.fonts?.ready) document.fonts.ready.then(layout).catch(() => {});
    return () => window.removeEventListener("resize", layout);
  }, [items, ease]);

  const handleEnter = (i: number) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(tl.duration(), { duration: 0.3, ease, overwrite: "auto" });
  };

  const handleLeave = (i: number) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(0, { duration: 0.2, ease, overwrite: "auto" });
  };

  const handleClick = (i: number) => {
    setActive(i);
    onSelect?.(i);
  };

  const cssVars = {
    "--sp-base": baseColor,
    "--sp-pill": pillColor,
    "--sp-hover-text": hoveredPillTextColor,
    "--sp-pill-text": pillTextColor,
  } as React.CSSProperties;

  return (
    <div ref={containerRef} className="sp-container" style={cssVars}>
      <ul className="sp-list">
        {items.map((item, i) => (
          <li key={item.label}>
            <button
              type="button"
              className={`sp-pill${active === i ? " sp-active" : ""}`}
              onMouseEnter={() => handleEnter(i)}
              onMouseLeave={() => handleLeave(i)}
              onClick={() => handleClick(i)}
            >
              <span
                className="sp-circle"
                ref={(el) => { circleRefs.current[i] = el; }}
              />
              <span className="sp-label-stack">
                <span className="sp-label">{item.label}</span>
                <span className="sp-label-hover">{item.label}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
