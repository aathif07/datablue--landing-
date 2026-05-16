"use client";

import { useEffect, useRef } from "react";

type CellType = "dots" | "rings" | "matrix" | "pulse" | "wave" | "orbit" | "sparkle" | "grid";

export default function CellAnim({ type = "dots" }: { type?: CellType }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const anim = useRef(0);
  const t = useRef(0);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const p = c.parentElement;
    if (!p) return;

    const resize = () => { const r = p.getBoundingClientRect(); c.width = r.width; c.height = r.height; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(p);

    const loop = () => {
      t.current += 0.016;
      ctx.clearRect(0, 0, c.width, c.height);
      switch (type) {
        case "dots": drawDots(ctx, c.width, c.height, t.current); break;
        case "rings": drawRings(ctx, c.width, c.height, t.current); break;
        case "matrix": drawMatrix(ctx, c.width, c.height, t.current); break;
        case "pulse": drawPulse(ctx, c.width, c.height, t.current); break;
        case "wave": drawWave(ctx, c.width, c.height, t.current); break;
        case "orbit": drawOrbit(ctx, c.width, c.height, t.current); break;
        case "sparkle": drawSparkle(ctx, c.width, c.height, t.current); break;
        case "grid": drawGrid(ctx, c.width, c.height, t.current); break;
      }
      anim.current = requestAnimationFrame(loop);
    };
    anim.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(anim.current); ro.disconnect(); };
  }, [type]);

  return <canvas ref={ref} className="w-full h-full block" />;
}

function getDrawColor(): string {
  const rgb = getComputedStyle(document.documentElement).getPropertyValue("--draw-color").trim() || "255,255,255";
  return `rgba(${rgb},0.9)`;
}


function drawDots(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = getDrawColor();
  for (let i = 0; i < 12; i++) {
    const x = w * 0.5 + Math.sin(t * 0.3 + i * 1.8) * w * 0.35;
    const y = h * 0.5 + Math.cos(t * 0.4 + i * 1.2) * h * 0.35;
    const r = 1.5 + Math.sin(t + i) * 0.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRings(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const cx = w / 2, cy = h / 2;
  ctx.strokeStyle = getDrawColor(); ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.4 + i * 2.1) % 6.28;
    const r = phase * Math.min(w, h) * 0.12;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawMatrix(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.font = "9px monospace"; ctx.fillStyle = getDrawColor();
  const chars = "01";
  const cols = Math.floor(w / 10);
  for (let c = 0; c < cols; c++) {
    const speed = 0.5 + (c % 3) * 0.3;
    const y = ((t * speed * 30 + c * 17) % (h + 20)) - 10;
    ctx.fillText(chars[c % 2], c * 10 + 2, y);
  }
}

function drawPulse(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const cx = w / 2, cy = h / 2;
  const s = Math.sin(t * 0.8) * 0.5 + 0.5;
  const r = 4 + s * Math.min(w, h) * 0.2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = getDrawColor(); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
  ctx.strokeStyle = getDrawColor(); ctx.lineWidth = 0.5; ctx.stroke();
}

function drawWave(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.strokeStyle = getDrawColor(); ctx.lineWidth = 1;
  for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    for (let x = 0; x < w; x += 2) {
      const y = h / 2 + Math.sin(x * 0.04 + t * 1.5 + j * 0.8) * h * 0.2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const cx = w / 2, cy = h / 2;
  ctx.fillStyle = getDrawColor();
  for (let i = 0; i < 6; i++) {
    const angle = t * 0.6 + i * (Math.PI / 3);
    const rx = Math.min(w, h) * 0.25;
    const ry = rx * 0.5;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSparkle(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = getDrawColor();
  for (let i = 0; i < 8; i++) {
    const seed = i * 7.31;
    const x = (Math.sin(seed) * 0.5 + 0.5) * w;
    const y = (Math.cos(seed * 1.3) * 0.5 + 0.5) * h;
    const flicker = Math.sin(t * 2.5 + seed * 3) * 0.5 + 0.5;
    const r = 1 + flicker;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = getDrawColor();
  const gap = 14;
  const cols = Math.floor(w / gap), rows = Math.floor(h / gap);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * gap + gap / 2, y = r * gap + gap / 2;
      const d = Math.sin(c * 0.4 + t) * Math.cos(r * 0.4 + t * 0.7);
      const s = 0.8 + d * 0.4;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, s), 0, Math.PI * 2); ctx.fill();
    }
  }
}
