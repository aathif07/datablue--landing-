"use client";

import { useEffect, useRef, useCallback } from "react";

type Variant = "scraping" | "extraction" | "crawling";

interface Props {
  variant: Variant;
  className?: string;
}

export default function AsciiBackground({ variant, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animRef = useRef(0);
  const tRef = useRef(0);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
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
      const r = parent.getBoundingClientRect();
      canvas.width = r.width;
      canvas.height = r.height;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    parent.addEventListener("mousemove", handleMouseMove);
    parent.addEventListener("mouseleave", handleMouseLeave);

    const FONT_SIZE = 11;
    const CELL_W = 8;
    const CELL_H = 14;

    const loop = () => {
      tRef.current += 0.016;
      const t = tRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const cols = Math.floor(w / CELL_W);
      const rows = Math.floor(h / CELL_H);

      ctx.clearRect(0, 0, w, h);
      ctx.font = `${FONT_SIZE}px monospace`;
      ctx.textBaseline = "top";

      switch (variant) {
        case "scraping":
          drawScraping(ctx, cols, rows, CELL_W, CELL_H, mx, my, t);
          break;
        case "extraction":
          drawExtraction(ctx, cols, rows, CELL_W, CELL_H, mx, my, t);
          break;
        case "crawling":
          drawCrawling(ctx, cols, rows, CELL_W, CELL_H, mx, my, t, w, h);
          break;
      }

      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animRef.current);
      parent.removeEventListener("mousemove", handleMouseMove);
      parent.removeEventListener("mouseleave", handleMouseLeave);
      ro.disconnect();
    };
  }, [variant, handleMouseMove, handleMouseLeave]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none z-0 ${className}`}
    />
  );
}

// ── SCRAPING: "Header Stream" — falling slashes, straighten near cursor ──
const SCRAPING_CHARS = ["/", "\\", "|", "_", "-"];

function drawScraping(
  ctx: CanvasRenderingContext2D,
  cols: number, rows: number,
  cw: number, ch: number,
  mx: number, my: number, t: number
) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;

      // Distance from mouse
      const dx = x - mx;
      const dy = y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = 80;

      // Falling animation — offset by column
      const fall = (t * 30 + c * 7 + r * 13) % (SCRAPING_CHARS.length * 10);
      const charIdx = Math.floor(fall / 10) % SCRAPING_CHARS.length;

      let char: string;
      let alpha: number;

      if (dist < radius) {
        // Near cursor: straighten to "|" and brighten
        const proximity = 1 - dist / radius;
        char = "|";
        alpha = 0.15 + proximity * 0.5;
      } else {
        char = SCRAPING_CHARS[charIdx];
        alpha = 0.15;
      }

      { const dc = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255"; ctx.fillStyle = `rgba(${dc},${alpha})`; }
      ctx.fillText(char, x, y);
    }
  }
}

// ── EXTRACTION: "Token Field" — magnetic repulsion, morph to binary ──
const EXTRACTION_CHARS = ["{", "}", "[", "]", "(", ")", "<", ">", "/", "*"];

function drawExtraction(
  ctx: CanvasRenderingContext2D,
  cols: number, rows: number,
  cw: number, ch: number,
  mx: number, my: number, t: number
) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const baseX = c * cw;
      const baseY = r * ch;

      const dx = baseX - mx;
      const dy = baseY - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = 90;

      const seed = (c * 7 + r * 13) % EXTRACTION_CHARS.length;
      let char: string;
      let alpha: number;
      let offsetX = 0;
      let offsetY = 0;

      if (dist < radius && dist > 0) {
        const proximity = 1 - dist / radius;

        if (dist < 25) {
          // Directly under cursor: morph to binary
          char = ((c + r + Math.floor(t * 3)) % 2 === 0) ? "0" : "1";
          alpha = 0.15 + proximity * 0.5;
        } else {
          // Repulsion: push away from cursor
          char = EXTRACTION_CHARS[seed];
          const pushStrength = proximity * 4;
          offsetX = (dx / dist) * pushStrength;
          offsetY = (dy / dist) * pushStrength;
          alpha = 0.15 + proximity * 0.4;
        }
      } else {
        char = EXTRACTION_CHARS[seed];
        alpha = 0.15;
      }

      { const dc = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255"; ctx.fillStyle = `rgba(${dc},${alpha})`; }
      ctx.fillText(char, baseX + offsetX, baseY + offsetY);
    }
  }
}

// ── CRAWLING: "Coordinate Matrix" — proximity connections ──
const CRAWLING_CHARS = [".", "+", "x"];

function drawCrawling(
  ctx: CanvasRenderingContext2D,
  cols: number, rows: number,
  cw: number, ch: number,
  mx: number, my: number, t: number,
  w: number, h: number
) {
  // Collect dot positions
  const dots: { x: number; y: number; dist: number; connected: boolean }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + cw / 2;
      const y = r * ch + ch / 2;
      const dx = x - mx;
      const dy = y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      dots.push({ x, y, dist, connected: false });
    }
  }

  // Find nearest 6 dots to cursor
  const radius = 100;
  const nearby = dots
    .filter(d => d.dist < radius)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 6);

  // Mark connected dots
  nearby.forEach(d => { d.connected = true; });

  // Draw connection lines
  { const dc = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255"; ctx.strokeStyle = `rgba(${dc},0.2)`; }
  ctx.lineWidth = 0.5;
  for (const dot of nearby) {
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(dot.x, dot.y);
    ctx.stroke();
  }

  // Draw dots
  for (const dot of dots) {
    let char: string;
    let alpha: number;

    if (dot.connected) {
      char = "+";
      alpha = 0.5;
    } else if (dot.dist < radius) {
      char = "x";
      alpha = 0.15 + (1 - dot.dist / radius) * 0.05;
    } else {
      char = ".";
      alpha = 0.15;
    }

    { const dc = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255"; ctx.fillStyle = `rgba(${dc},${alpha})`; }
    ctx.fillText(char, dot.x - 3, dot.y - 5);
  }
}
