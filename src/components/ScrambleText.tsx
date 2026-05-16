"use client";

import { useEffect, useRef, useCallback, useState } from "react";

const SCRAMBLE_CHARS = ".:";

interface Props {
  children: string;
  className?: string;
  radius?: number;
  duration?: number;
  speed?: number;
}

export default function ScrambleText({
  children,
  className = "",
  radius = 60,
  duration = 1.2,
  speed = 500,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<HTMLSpanElement[]>([]);
  const originalsRef = useRef<string[]>([]);
  const timersRef = useRef<Map<number, NodeJS.Timeout>>(new Map());

  const chars = children.split("");

  const handleMove = useCallback(
    (e: React.MouseEvent) => {
      const spans = charsRef.current;
      if (!spans.length) return;

      spans.forEach((span, i) => {
        if (!span) return;
        const rect = span.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < radius) {
          // Scramble this character
          const intensity = 1 - dist / radius;
          const scrambleCount = Math.floor(intensity * 4) + 1;

          // Clear any existing resolve timer
          const existing = timersRef.current.get(i);
          if (existing) clearTimeout(existing);

          // Scramble immediately
          span.textContent =
            SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          span.style.opacity = `${0.4 + intensity * 0.6}`;
          span.style.color = "#60a5fa";

          // Set up cascading scrambles then resolve
          let count = 0;
          const scrambleInterval = setInterval(() => {
            count++;
            if (count < scrambleCount) {
              span.textContent =
                SCRAMBLE_CHARS[
                  Math.floor(Math.random() * SCRAMBLE_CHARS.length)
                ];
            } else {
              clearInterval(scrambleInterval);
              // Resolve back to original after duration
              const resolveTimer = setTimeout(() => {
                span.textContent = originalsRef.current[i];
                span.style.opacity = "1";
                span.style.color = "";
                timersRef.current.delete(i);
              }, duration * 1000 * (1 - dist / radius));
              timersRef.current.set(i, resolveTimer);
            }
          }, speed);
        }
      });
    },
    [radius, speed]
  );

  const handleLeave = useCallback(() => {
    // Resolve all characters
    charsRef.current.forEach((span, i) => {
      if (!span) return;
      const existing = timersRef.current.get(i);
      if (existing) clearTimeout(existing);

      setTimeout(() => {
        span.textContent = originalsRef.current[i];
        span.style.opacity = "1";
        span.style.color = "";
      }, Math.random() * 200);
    });
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    originalsRef.current = chars;
  }, [children]);

  return (
    <div
      ref={containerRef}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ cursor: "default" }}
    >
      {chars.map((char, i) => (
        <span
          key={i}
          ref={(el) => {
            if (el) charsRef.current[i] = el;
          }}
          style={{
            display: char === " " ? "inline" : "inline-block",
            transition: "opacity 0.15s ease",
            willChange: "contents",
          }}
        >
          {char}
        </span>
      ))}
    </div>
  );
}
