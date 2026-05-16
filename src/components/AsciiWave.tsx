"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * Interactive ASCII art wave that responds to cursor position.
 * Renders a grid of characters that ripple smoothly around the mouse.
 */

const CHARS = " .·:;+=xX$#@";
const FONT_SIZE = 10;
const LINE_HEIGHT = 12;
const CHAR_WIDTH = 6.5;

export default function AsciiWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -1000, y: -1000 };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const { width, height } = parent.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    const animate = () => {
      timeRef.current += 0.012;
      const t = timeRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      const cols = Math.floor(w / CHAR_WIDTH);
      const rows = Math.floor(h / LINE_HEIGHT);

      ctx.clearRect(0, 0, w, h);
      ctx.font = `${FONT_SIZE}px monospace`;
      ctx.textBaseline = "top";

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * CHAR_WIDTH;
          const y = row * LINE_HEIGHT;

          // Base wave — gentle ambient motion
          const wave1 = Math.sin(col * 0.08 + t * 0.8) * 0.3;
          const wave2 = Math.cos(row * 0.12 + t * 0.6) * 0.25;
          const wave3 = Math.sin((col + row) * 0.05 + t * 1.1) * 0.2;
          let intensity = (wave1 + wave2 + wave3 + 0.75) * 0.4;

          // Mouse interaction — smooth radial ripple
          const dx = x - mx;
          const dy = y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const mouseRadius = 120;

          if (dist < mouseRadius) {
            const proximity = 1 - dist / mouseRadius;
            const ripple = Math.sin(dist * 0.06 - t * 3) * 0.5 + 0.5;
            intensity += proximity * proximity * ripple * 0.8;
          }

          // Clamp and map to character
          intensity = Math.max(0, Math.min(1, intensity));
          const charIndex = Math.floor(intensity * (CHARS.length - 1));
          const char = CHARS[charIndex];

          const dc = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255";
          ctx.fillStyle = `rgba(${dc},${0.3 + intensity * 0.7})`;
          ctx.fillText(char, x, y);
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      ro.disconnect();
    };
  }, [handleMouseMove, handleMouseLeave]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-crosshair"
      style={{ display: "block" }}
    />
  );
}
