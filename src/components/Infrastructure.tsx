"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useInView } from "framer-motion";
import CyberScramble from "./CyberScramble";

const mono = { fontFamily: "var(--font-geist-mono)" };

/* ── Global hub coordinates (normalized 0-1) ── */
const HUBS = [
  { id: "NYC", label: "USA", x: 0.24, y: 0.35, msg: "200 OK" },
  { id: "LON", label: "GBR", x: 0.47, y: 0.28, msg: "BYPASS SUCCESS" },
  { id: "TKY", label: "JPN", x: 0.82, y: 0.35, msg: "IP: RESIDENTIAL" },
  { id: "SGP", label: "SGP", x: 0.76, y: 0.56, msg: "STEALTH MODE" },
  { id: "SAO", label: "BRA", x: 0.30, y: 0.65, msg: "CACHE HIT" },
  { id: "SYD", label: "AUS", x: 0.86, y: 0.72, msg: "200 OK" },
  { id: "FRA", label: "DEU", x: 0.50, y: 0.30, msg: "PROXY ROTATED" },
];

const CENTER = { x: 0.50, y: 0.42 }; // Central hub (Europe)

/* ── Dot matrix world map (simplified continent outlines) ── */
function DotMatrixMap({ width, height }: { width: number; height: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const packetsRef = useRef<{ x: number; y: number; tx: number; ty: number; progress: number; hubIdx: number; opacity: number }[]>([]);
  const tooltipsRef = useRef<{ x: number; y: number; text: string; life: number }[]>([]);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width * 2;
    canvas.height = height * 2;
    ctx.scale(2, 2);

    // Simplified continent mask — dots that roughly form land masses
    const dotSpacing = 12;
    const dots: { x: number; y: number }[] = [];

    // Generate grid of dots
    for (let x = 0; x < width; x += dotSpacing) {
      for (let y = 0; y < height; y += dotSpacing) {
        const nx = x / width;
        const ny = y / height;

        // Rough continent boundaries
        const isLand =
          // North America
          (nx > 0.08 && nx < 0.30 && ny > 0.18 && ny < 0.52) ||
          // South America
          (nx > 0.20 && nx < 0.38 && ny > 0.52 && ny < 0.85) ||
          // Europe
          (nx > 0.42 && nx < 0.58 && ny > 0.18 && ny < 0.42) ||
          // Africa
          (nx > 0.42 && nx < 0.60 && ny > 0.38 && ny < 0.75) ||
          // Asia
          (nx > 0.55 && nx < 0.90 && ny > 0.15 && ny < 0.55) ||
          // Australia
          (nx > 0.78 && nx < 0.92 && ny > 0.62 && ny < 0.78) ||
          // India
          (nx > 0.65 && nx < 0.75 && ny > 0.40 && ny < 0.58);

        if (isLand) {
          // Add some randomness to make it look organic
          if (Math.random() > 0.15) {
            dots.push({ x, y });
          }
        }
      }
    }

    let frame = 0;
    let lastPacketTime = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;

      // Draw dot matrix
      dots.forEach(dot => {
        const pulse = Math.sin(frame * 0.02 + dot.x * 0.01 + dot.y * 0.01) * 0.15 + 0.2;
        ctx.fillStyle = `rgba(59, 130, 246, ${pulse})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw hub nodes
      HUBS.forEach((hub, i) => {
        const hx = hub.x * width;
        const hy = hub.y * height;
        const pulse = Math.sin(frame * 0.05 + i) * 0.3 + 0.7;

        // Outer glow
        ctx.fillStyle = `rgba(59, 130, 246, ${pulse * 0.15})`;
        ctx.beginPath();
        ctx.arc(hx, hy, 8, 0, Math.PI * 2);
        ctx.fill();

        // Inner dot
        ctx.fillStyle = `rgba(59, 130, 246, ${pulse})`;
        ctx.beginPath();
        ctx.arc(hx, hy, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Center hub (larger)
      const cx = CENTER.x * width;
      const cy = CENTER.y * height;
      const cp = Math.sin(frame * 0.06) * 0.2 + 0.8;
      ctx.fillStyle = `rgba(59, 130, 246, ${cp * 0.1})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(59, 130, 246, ${cp})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();

      // Spawn new packets
      if (frame - lastPacketTime > 40) {
        const hubIdx = Math.floor(Math.random() * HUBS.length);
        const hub = HUBS[hubIdx];
        packetsRef.current.push({
          x: cx, y: cy,
          tx: hub.x * width, ty: hub.y * height,
          progress: 0,
          hubIdx,
          opacity: 1,
        });
        lastPacketTime = frame;
      }

      // Animate packets
      packetsRef.current = packetsRef.current.filter(p => {
        p.progress += 0.018;
        if (p.progress >= 1) {
          // Spawn tooltip
          tooltipsRef.current.push({
            x: p.tx,
            y: p.ty - 16,
            text: `[${HUBS[p.hubIdx].label}] ${HUBS[p.hubIdx].msg}`,
            life: 60,
          });
          return false;
        }

        const px = p.x + (p.tx - p.x) * p.progress;
        const py = p.y + (p.ty - p.y) * p.progress;

        // Trail
        const trailLen = 5;
        for (let t = 0; t < trailLen; t++) {
          const tp = Math.max(0, p.progress - t * 0.008);
          const tx = p.x + (p.tx - p.x) * tp;
          const ty = p.y + (p.ty - p.y) * tp;
          ctx.fillStyle = `rgba(59, 130, 246, ${0.8 - t * 0.15})`;
          ctx.beginPath();
          ctx.arc(tx, ty, 2 - t * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Packet head (bright glow)
        ctx.fillStyle = "rgba(59, 130, 246, 0.9)";
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();

        return true;
      });

      // Animate tooltips
      ctx.font = "10px monospace";
      tooltipsRef.current = tooltipsRef.current.filter(t => {
        t.life--;
        const alpha = Math.min(1, t.life / 20);
        ctx.fillStyle = `rgba(59, 130, 246, ${alpha * 0.9})`;
        ctx.fillText(t.text, t.x - ctx.measureText(t.text).width / 2, t.y);
        return t.life > 0;
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animRef.current);
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="block"
    />
  );
}

/* ── Heartbeat EKG line ── */
function HeartbeatLine() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 280;
    const h = 60;
    canvas.width = w * 2;
    canvas.height = h * 2;
    ctx.scale(2, 2);

    let offset = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(34, 197, 94, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();

      for (let x = 0; x < w; x++) {
        const t = (x + offset) * 0.05;
        const cycle = t % (Math.PI * 2);
        let y = h / 2;

        if (cycle > 2.8 && cycle < 3.2) y = h / 2 - 18;
        else if (cycle > 3.2 && cycle < 3.5) y = h / 2 + 12;
        else if (cycle > 3.5 && cycle < 3.8) y = h / 2 - 8;
        else y = h / 2 + Math.sin(t * 0.3) * 1;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      offset += 1.5;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return <canvas ref={canvasRef} style={{ width: 280, height: 60 }} className="block" />;
}

/* ── Floating IP hex codes ── */
function FloatingIPs() {
  const ips = [
    "192.168.42.1", "10.0.73.255", "172.16.84.3",
    "203.0.113.42", "198.51.100.7", "100.64.0.99",
    "192.0.2.144", "172.28.0.15", "10.255.1.88",
  ];

  return (
    <div className="relative h-[80px] overflow-hidden">
      {ips.map((ip, i) => (
        <motion.div
          key={ip}
          className="absolute text-[10px] text-[#3B82F6]/30"
          style={{
            ...mono,
            left: `${(i % 3) * 35 + 5}%`,
            top: `${Math.floor(i / 3) * 30 + 5}%`,
          }}
          animate={{
            y: [0, -6, 0, 4, 0],
            opacity: [0.2, 0.4, 0.3, 0.5, 0.2],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {ip}
        </motion.div>
      ))}
    </div>
  );
}

/* ── Radar sweep ── */
function RadarSweep() {
  return (
    <div className="relative w-[80px] h-[80px] mx-auto">
      <svg viewBox="0 0 80 80" className="w-full h-full">
        {/* Rings */}
        {[15, 25, 35].map(r => (
          <circle key={r} cx="40" cy="40" r={r} fill="none" stroke="rgba(59,130,246,0.1)" strokeWidth="0.5" />
        ))}
        {/* Cross */}
        <line x1="40" y1="5" x2="40" y2="75" stroke="rgba(59,130,246,0.06)" strokeWidth="0.5" />
        <line x1="5" y1="40" x2="75" y2="40" stroke="rgba(59,130,246,0.06)" strokeWidth="0.5" />
        {/* Center dot */}
        <circle cx="40" cy="40" r="2" fill="rgba(59,130,246,0.6)" />
      </svg>
      {/* Sweep line */}
      <motion.div
        className="absolute top-0 left-0 w-full h-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      >
        <div
          className="absolute top-1/2 left-1/2 w-[36px] h-[1px] origin-left"
          style={{
            background: "linear-gradient(90deg, rgba(59,130,246,0.6), transparent)",
          }}
        />
      </motion.div>
    </div>
  );
}

/* ── Flickering latency value ── */
function FlickerLatency() {
  const [val, setVal] = useState(248);
  useEffect(() => {
    const interval = setInterval(() => {
      setVal(246 + Math.floor(Math.random() * 8));
    }, 800);
    return () => clearInterval(interval);
  }, []);
  return <span>{val}ms</span>;
}

/* ── Main component ── */
export default function Infrastructure() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <div ref={sectionRef}>
      <div className="flex flex-col">
        {/* Header box */}
        <div className="border border-foreground/15 bg-background p-10 md:p-12">
          <div className="inline-flex mb-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="w-[2px] h-[8px]" style={{ backgroundColor: "#3B82F6", opacity: i < 4 ? 1 : 0.3 }} />
                ))}
              </div>
              <CyberScramble as="span" className="text-[12px] uppercase tracking-[0.18em] text-foreground/50" style={mono}>
                Infrastructure
              </CyberScramble>
            </div>
          </div>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Global nerve system
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[380px] leading-[1.6]">
              50M+ residential proxies across 195 countries. Live routing, zero-subnetwork overlap, 99.98% uptime.
            </p>
          </div>
        </div>

        {/* Map area */}
        <div className="border border-foreground/15 -mt-[1px] bg-background relative overflow-hidden" style={{ height: 380 }}>
          {isInView && <DotMatrixMap width={1400} height={380} />}
        </div>

        {/* Bento metrics — 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 -mt-[1px]">
          {/* Uptime card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="border border-foreground/15 bg-background p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-foreground/50" style={mono}>Live Uptime</span>
              <div className="flex items-center gap-1.5">
                <motion.div
                  className="w-[6px] h-[6px] rounded-full bg-green-500"
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-[9px] text-green-500/70" style={mono}>OPERATIONAL</span>
              </div>
            </div>
            <HeartbeatLine />
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-[32px] font-semibold tracking-[-0.03em]" style={{ background: "linear-gradient(180deg, #fff 30%, rgba(34,197,94,0.6))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                99.98
              </span>
              <span className="text-[16px] text-foreground/65 font-semibold">%</span>
            </div>
            <span className="text-[11px] text-foreground/50 block mt-1" style={mono}>30-day rolling average</span>
          </motion.div>

          {/* IP Pool card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="border border-foreground/15 -ml-[1px] bg-background p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-foreground/50" style={mono}>IP Pool</span>
              <span className="text-[9px] text-[#3B82F6]/60" style={mono}>195 COUNTRIES</span>
            </div>
            <FloatingIPs />
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-[32px] font-semibold tracking-[-0.03em]" style={{ background: "linear-gradient(180deg, #fff 30%, rgba(59,130,246,0.6))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                50M+
              </span>
            </div>
            <span className="text-[11px] text-foreground/50 block mt-1" style={mono}>Residential IPs · Zero subnet overlap</span>
          </motion.div>

          {/* Latency card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="border border-foreground/15 -ml-[1px] bg-background p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-foreground/50" style={mono}>Global Latency</span>
              <span className="text-[9px] text-[#3B82F6]/60" style={mono}>REAL-TIME</span>
            </div>
            <RadarSweep />
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-[32px] font-semibold tracking-[-0.03em]" style={mono}>
                <span style={{ background: "linear-gradient(180deg, #fff 30%, rgba(59,130,246,0.6))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  &lt; <FlickerLatency />
                </span>
              </span>
            </div>
            <span className="text-[11px] text-foreground/50 block mt-1" style={mono}>Avg global response time</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
