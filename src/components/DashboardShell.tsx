"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key, Copy, Check, Trash2, Plus, Eye, EyeOff, AlertCircle,
  ChevronRight, ArrowUpRight, Globe, FileJson, GitBranch,
  Search, Clock, Activity, Settings, Terminal, Layers,
  BarChart3, Code2, Sparkles, Monitor, ExternalLink, Shield,
  Sun, Moon, LogOut, User, Mail, Webhook, CreditCard, Star, ArrowRight, ArrowLeft, ChevronDown, ChevronUp, Minimize2, Maximize2,
  ShoppingCart, MapPin, Newspaper, Briefcase, Image, Plane, TrendingUp, Package, Loader2, AtSign, MessageSquare, MessageCircle,
  Play, Tv, Film, Send, Hash, Download,
} from "lucide-react";
import dynamic from "next/dynamic";
import GridWrapper, { GridSection } from "@/components/GridWrapper";
import * as api from "@/lib/api";

import DataBlueSearch from "@/components/DataBlueSearch";
import type { ScrapeMode } from "@/components/DataBlueSearch";
import type { ScrapeConfig } from "@/components/DataBlueSearch";

const CyberScramble = dynamic(() => import("@/components/CyberScramble"), { ssr: false });
const ThemeToggle = dynamic(() => import("@/components/ui/toggle-theme"), { ssr: false });
const AsciiWave = dynamic(() => import("@/components/AsciiWave"), { ssr: false });
const CellAnim = dynamic(() => import("@/components/CellAnim"), { ssr: false });

const mono = { fontFamily: "var(--font-geist-mono)" };
const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

/* ── Wavy Interactive Chart ── */
function Sparkline({ data, labels }: { data: number[]; labels?: string[] }) {
  const h = 150, pad = { t: 15, b: 20, l: 0, r: 0 };
  const [hover, setHover] = useState<number | null>(null);
  const [containerW, setContainerW] = useState(800);
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setContainerW(el.clientWidth || 800);
    update();
    const obs = new ResizeObserver(() => update());
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const w = containerW;

  const max = data.length >= 2 ? Math.max(...data, 1) : 1;
  const chartW = w - pad.l - pad.r;
  const chartH = h - pad.t - pad.b;
  const step = data.length >= 2 ? chartW / (data.length - 1) : 0;
  const pts = data.length >= 2 ? data.map((v, i) => ({
    x: pad.l + i * step,
    y: pad.t + chartH - (v / max) * chartH * 0.85,
    val: v,
  })) : [];

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg || pts.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    let closest = 0;
    let minDist = Infinity;
    pts.forEach((p, i) => {
      const d = Math.abs(p.x - mx);
      if (d < minDist) { minDist = d; closest = i; }
    });
    setHover(closest);
  }, [pts, w]);

  if (data.length < 2) return <div className="w-full h-full flex items-center justify-center"><span className="text-[11px] text-foreground/80">No data yet</span></div>;

  // Smooth cubic bezier curve through points
  function smoothPath(points: typeof pts): string {
    if (points.length < 2) return "";
    let d = `M${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const tension = 0.3;
      const cp1x = p1.x + (p2.x - p0.x) * tension;
      const cp1y = p1.y + (p2.y - p0.y) * tension;
      const cp2x = p2.x - (p3.x - p1.x) * tension;
      const cp2y = p2.y - (p3.y - p1.y) * tension;
      d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
    }
    return d;
  }

  const curvePath = smoothPath(pts);
  const areaPath = `${curvePath} L${pts[pts.length - 1].x},${h} L${pts[0].x},${h} Z`;

  const hoverPt = hover !== null ? pts[hover] : null;

  return (
    <div ref={wrapRef} className="relative w-full h-full">
    {hoverPt && hover !== null && (
      <div className="absolute z-10 pointer-events-none" style={{ left: `${(hoverPt.x / w) * 100}%`, top: `${(hoverPt.y / h) * 100}%`, transform: "translate(-50%, -130%)" }}>
        <div className="bg-background border border-foreground/15 px-3 py-1 text-center shadow-sm">
          <span className="text-[12px] font-semibold text-foreground">{hoverPt.val}</span>
        </div>
      </div>
    )}
    <svg
      ref={svgRef}
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-full cursor-crosshair"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="wave-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0000FF" stopOpacity="0.2" />
          <stop offset="60%" stopColor="#0000FF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#0000FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wave-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#0000FF" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.6" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map(pct => (
        <line key={pct} x1={pad.l} x2={w - pad.r} y1={pad.t + chartH * (1 - pct)} y2={pad.t + chartH * (1 - pct)} stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.3" />
      ))}

      {/* Filled area */}
      <path d={areaPath} fill="url(#wave-fill)">
        <animate attributeName="opacity" values="0;1" dur="1s" fill="freeze" />
      </path>

      {/* Glow line (behind) */}
      <path d={curvePath} fill="none" stroke="#0000FF" strokeWidth="6" strokeLinecap="round" opacity="0.15" filter="url(#glow)">
        <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="1.5s" fill="freeze" />
        <animate attributeName="stroke-dasharray" from="0 2000" to="2000 0" dur="1.5s" fill="freeze" />
      </path>

      {/* Main curve */}
      <path d={curvePath} fill="none" stroke="url(#wave-stroke)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="1.2s" fill="freeze" />
        <animate attributeName="stroke-dasharray" from="0 2000" to="2000 0" dur="1.2s" fill="freeze" />
      </path>

      {/* Data points */}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={hover === i ? 5 : 2} fill={hover === i ? "#0000FF" : "var(--background)"} stroke="#0000FF" strokeWidth={hover === i ? 2 : 1.5} opacity={hover === i ? 1 : 0.6} className="transition-all duration-150" />
      ))}

      {/* Hover crosshair only — tooltip is HTML overlay */}
      {hoverPt && hover !== null && (
        <line x1={hoverPt.x} x2={hoverPt.x} y1={pad.t} y2={h - pad.b} stroke="#0000FF" strokeWidth="1" opacity="0.3" strokeDasharray="3 3" />
      )}

      {/* Animated pulse on last point */}
      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill="#0000FF">
        <animate attributeName="r" values="3;7;3" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill="#0000FF" />
    </svg>
    </div>
  );
}

/* ── Helpers ── */
function useCopy() {
  const [c, setC] = useState<string | null>(null);
  const copy = useCallback((t: string, id: string) => { navigator.clipboard.writeText(t); setC(id); setTimeout(() => setC(null), 1500); }, []);
  return { copied: c, copy };
}

function StatusDot({ s }: { s: string }) {
  return <div className={`w-1.5 h-1.5 rounded-full ${s === "completed" ? "bg-foreground" : s === "running" || s === "pending" ? "bg-foreground animate-pulse" : s === "failed" ? "bg-red-400" : "bg-foreground/20"}`} />;
}

function cleanType(type: string): string {
  // "data:google:search" → "g:search", "data:google:maps" → "g:maps"
  if (type.startsWith("data:google:")) {
    return type.replace("data:google:", "g:");
  }
  if (type.startsWith("data:")) {
    return type.replace("data:", "");
  }
  return type;
}

function getJobUrl(config: Record<string, unknown>): string {
  if (typeof config?.url === "string") return config.url;
  if (typeof config?.query === "string") return config.query;
  if (Array.isArray(config?.urls)) {
    if (config.urls.length === 1) return String(config.urls[0]);
    return `${config.urls.length} URLs`;
  }
  // data API queries store differently
  if (typeof config?.keyword === "string") return config.keyword;
  if (typeof config?.location === "string") return config.location;
  return "—";
}

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

const ENDPOINT_MAP: Record<ScrapeMode, string> = {
  Scrape: "/api/v1/scrape",
  Search: "/api/v1/search",
  Crawl: "/api/v1/crawl",
  Map: "/api/v1/map",
};

function getToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)wh_token=([^;]*)/);
  return match ? match[1] : null;
}

/* ═══════════════════════════════════════════════════════════════
   API Keys Panel
   ═══════════════════════════════════════════════════════════════ */

type PlaygroundEndpoint = "scrape" | "crawl" | "search" | "map";
type PlaygroundLang = "curl" | "python" | "javascript";

function generateCode(endpoint: PlaygroundEndpoint, lang: PlaygroundLang, key: string, opts: Record<string, unknown>): string {
  const base = "https://api.datablue.dev/v1";
  const body: Record<string, unknown> = {};

  if (endpoint === "scrape") {
    body.url = opts.url || "https://example.com";
    const fmts = (["markdown", "html", "raw_html", "links", "screenshot", "headings", "images", "structured_data"] as const).filter(f => opts[f]);
    if (fmts.length) body.formats = fmts; else body.formats = ["markdown"];
    if (opts.only_main_content) body.only_main_content = true;
    if (opts.mobile) body.mobile = true;
    if (opts.timeout && opts.timeout !== 30000) body.timeout = opts.timeout;
    if (opts.wait_for) body.wait_for = opts.wait_for;
    if (opts.css_selector) body.css_selector = opts.css_selector;
    if (opts.use_proxy) body.use_proxy = true;
  } else if (endpoint === "crawl") {
    body.url = opts.url || "https://example.com";
    if (opts.max_pages) body.max_pages = opts.max_pages;
    if (opts.max_depth) body.max_depth = opts.max_depth;
    if (opts.concurrency) body.concurrency = opts.concurrency;
    if (opts.crawl_strategy && opts.crawl_strategy !== "bfs") body.crawl_strategy = opts.crawl_strategy;
    if (opts.allow_external) body.allow_external_links = true;
    const fmts = (["markdown", "html", "links", "screenshot"] as const).filter(f => opts[f]);
    body.scrape_options = { formats: fmts.length ? fmts : ["markdown"] };
    if (opts.only_main_content) (body.scrape_options as Record<string, unknown>).only_main_content = true;
  } else if (endpoint === "search") {
    body.query = opts.query || "best web scraping tools";
    if (opts.num_results) body.num_results = opts.num_results;
    if (opts.engine && opts.engine !== "google") body.engine = opts.engine;
    const fmts = (["markdown", "html", "links", "screenshot"] as const).filter(f => opts[f]);
    if (fmts.length) body.formats = fmts; else body.formats = ["markdown"];
    if (opts.only_main_content) body.only_main_content = true;
  } else if (endpoint === "map") {
    body.url = opts.url || "https://example.com";
    if (opts.limit) body.limit = opts.limit;
    if (opts.include_subdomains !== undefined && !opts.include_subdomains) body.include_subdomains = false;
    if (opts.use_sitemap !== undefined && !opts.use_sitemap) body.use_sitemap = false;
    if (opts.search_filter) body.search = opts.search_filter;
  }

  const json = JSON.stringify(body, null, 2);

  if (lang === "curl") {
    return `curl -X POST ${base}/${endpoint} \\
  -H "Authorization: Bearer ${key}" \\
  -H "Content-Type: application/json" \\
  -d '${json}'`;
  } else if (lang === "python") {
    return `import requests

res = requests.post(
    "${base}/${endpoint}",
    headers={"Authorization": "Bearer ${key}"},
    json=${json}
)
print(res.json())`;
  } else {
    return `const res = await fetch("${base}/${endpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ${key}",
    "Content-Type": "application/json"
  },
  body: JSON.stringify(${json})
});
console.log(await res.json());`;
  }
}

function ApiKeysPanel({
  keys, onKeysChange, onGenKey, genning, newName, setNewName, freshKey, setFreshKey, error, setError,
}: {
  keys: api.ApiKey[];
  onKeysChange: (keys: api.ApiKey[]) => void;
  onGenKey: () => void;
  genning: boolean;
  newName: string;
  setNewName: (v: string) => void;
  freshKey: string | null;
  setFreshKey: (v: string | null) => void;
  error: string;
  setError: (v: string) => void;
}) {
  const { copied, copy } = useCopy();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [pgEndpoint, setPgEndpoint] = useState<PlaygroundEndpoint>("scrape");
  const [pgLang, setPgLang] = useState<PlaygroundLang>("curl");
  const [pgOpts, setPgOpts] = useState<Record<string, unknown>>({ url: "https://example.com", markdown: true, query: "best web scraping tools", max_pages: 100, max_depth: 3, concurrency: 3, num_results: 10, engine: "google", limit: 100, include_subdomains: true, use_sitemap: true, timeout: 30000, crawl_strategy: "bfs" });

  const setOpt = (k: string, v: unknown) => setPgOpts(p => ({ ...p, [k]: v }));
  const toggleOpt = (k: string) => setPgOpts(p => ({ ...p, [k]: !p[k] }));

  const delKey = useCallback(async (id: string) => {
    try { await api.deleteApiKey(id); onKeysChange(keys.filter(k => k.id !== id)); setConfirmDelete(null); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "Failed to delete key"); }
  }, [keys, onKeysChange, setError]);

  const snippetKey = keys[0]?.key_prefix ? keys[0].key_prefix + "••••••" : freshKey || "wh_your_api_key";
  const code = generateCode(pgEndpoint, pgLang, snippetKey, pgOpts);
  const m = { margin: "-0.5px" } as const;

  return (
    <div className="flex-1 flex flex-col">
      {/* Header + Generate + Keys */}
      <div className="border border-foreground/15" style={m}>
        <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">API Keys</span>
          <span className="text-[9px] text-foreground/70">{keys.filter(k => k.is_active).length} active · {keys.length} total</span>
        </div>
        <div className="flex gap-2 px-5 py-3 border-b border-foreground/10">
          <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Key name (e.g. Production Server)"
            onKeyDown={e => e.key === "Enter" && onGenKey()}
            className="flex-1 px-3 py-2 text-[11px] text-foreground placeholder-foreground/40 bg-transparent border border-foreground/15 outline-none focus:border-foreground/25 transition-colors" />
          <button onClick={onGenKey} disabled={genning || !newName.trim() || keys.length >= 1}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-30">
            <Plus className="w-3 h-3" />{genning ? "..." : "Generate"}
          </button>
        </div>
        <AnimatePresence>
          {freshKey && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-2.5 bg-foreground/[0.04] border-b border-foreground/10">
                <Key className="w-3 h-3 text-foreground shrink-0" />
                <code className="flex-1 text-[10px] text-foreground/80 truncate">{freshKey}</code>
                <button onClick={() => { copy(freshKey, "fresh"); setTimeout(() => setFreshKey(null), 1500); }} className="text-[9px] text-foreground cursor-pointer">
                  {copied === "fresh" ? "Copied!" : "Copy & dismiss"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {keys.length === 0 ? (
          <div className="px-5 py-5 text-center text-[11px] text-foreground/40">No API keys yet. Generate one above.</div>
        ) : (
          <>
            <div className="flex items-center gap-4 px-5 py-2 border-b border-foreground/10 bg-white/[0.01]">
              <span className="text-[9px] text-foreground/70 w-[120px] shrink-0 uppercase">Name</span>
              <span className="text-[9px] text-foreground/70 w-[150px] shrink-0 uppercase">Key</span>
              <span className="text-[9px] text-foreground/70 flex-1 uppercase">Created</span>
              <span className="text-[9px] text-foreground/70 w-[50px] uppercase">Status</span>
              <span className="text-[9px] text-foreground/70 w-[40px] text-right uppercase">Del</span>
            </div>
            {keys.map(k => (
              <div key={k.id} className="flex items-center gap-4 px-5 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.01] transition-colors">
                <div className="w-[120px] shrink-0 flex items-center gap-2"><Key className="w-3 h-3 text-foreground/40 shrink-0" /><span className="text-[11px] font-medium truncate">{k.name || "Unnamed"}</span></div>
                <code className="text-[10px] text-foreground/70 w-[150px] shrink-0 truncate">{k.key_prefix}••••</code>
                <span className="text-[10px] text-foreground/70 flex-1">{k.created_at ? new Date(k.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</span>
                <span className={`text-[8px] uppercase px-1.5 py-0.5 w-[50px] text-center ${k.is_active ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10"}`}>{k.is_active ? "Active" : "Off"}</span>
                <button onClick={() => setConfirmDelete(k.id)} className="w-[40px] flex justify-end text-foreground/30 hover:text-red-400 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
              </div>
            ))}
          </>
        )}
      </div>

      {/* API Playground */}
      <div className="border border-foreground/15 flex-1 flex flex-col" style={m}>
        {/* Header with language + endpoint */}
        <div className="px-6 py-4 border-b border-foreground/15 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[12px] uppercase tracking-[0.16em] text-foreground/80 font-medium">Playground</span>
            <div className="flex bg-foreground/[0.04] rounded-md p-0.5">
              {(["scrape", "crawl", "search", "map"] as const).map(ep => (
                <button key={ep} onClick={() => setPgEndpoint(ep)}
                  className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.08em] cursor-pointer transition-all rounded-md ${pgEndpoint === ep ? "bg-foreground text-background shadow-sm" : "text-foreground/70 hover:text-foreground/70"}`}>{ep}</button>
              ))}
            </div>
          </div>
          <div className="flex bg-foreground/[0.04] rounded-md p-0.5">
            {(["curl", "python", "javascript"] as const).map(l => (
              <button key={l} onClick={() => setPgLang(l)}
                className={`px-3 py-1.5 text-[10px] cursor-pointer transition-all rounded-md ${pgLang === l ? "bg-foreground/10 text-foreground" : "text-foreground/40 hover:text-foreground/80"}`}>{l === "javascript" ? "JS" : l}</button>
            ))}
          </div>
        </div>

        {/* Options + Code */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
          {/* Options panel */}
          <div className="border-r border-foreground/15 px-6 py-5 space-y-5 overflow-y-auto">

            {/* URL / Query */}
            <div>
              <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-2">{pgEndpoint === "search" ? "Search Query" : "Target URL"}</label>
              <input value={pgEndpoint === "search" ? ((pgOpts.query as string) || "") : ((pgOpts.url as string) || "")}
                onChange={e => pgEndpoint === "search" ? setOpt("query", e.target.value) : setOpt("url", e.target.value)}
                placeholder={pgEndpoint === "search" ? "e.g. best web scraping tools 2026" : "https://example.com"}
                className="w-full px-4 py-3 text-[13px] text-foreground font-mono bg-foreground/[0.03] border border-foreground/15 rounded-md outline-none focus:border-foreground/40 transition-colors placeholder-foreground/25" />
            </div>

            {/* Formats */}
            {pgEndpoint !== "map" && (
              <div>
                <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-3">{pgEndpoint === "crawl" ? "Output Formats (per page)" : "Output Formats"}</label>
                <div className="grid grid-cols-4 gap-2">
                  {(pgEndpoint === "scrape" ? ["markdown", "html", "raw_html", "links", "screenshot", "headings", "images", "structured_data"] : ["markdown", "html", "links", "screenshot"]).map(f => (
                    <button key={f} onClick={() => toggleOpt(f)}
                      className={`py-2.5 px-3 text-[11px] rounded-md cursor-pointer transition-all text-center ${pgOpts[f] ? "bg-foreground/10 text-foreground border border-foreground/30" : "bg-foreground/[0.03] border border-foreground/10 text-foreground/70 hover:text-foreground/70 hover:border-foreground/20"}`}>
                      {f.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Scrape options */}
            {pgEndpoint === "scrape" && (<>
              <div>
                <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-3">Settings</label>
                <div className="space-y-3">
                  {[
                    { key: "only_main_content", label: "Main content only", desc: "Extract primary content, skip nav/footer" },
                    { key: "mobile", label: "Mobile viewport", desc: "Emulate mobile device" },
                    { key: "use_proxy", label: "Use proxy", desc: "Route through residential proxy" },
                  ].map(t => (
                    <div key={t.key} className="flex items-center justify-between py-1">
                      <div><span className="text-[12px] text-foreground/70 block">{t.label}</span><span className="text-[10px] text-foreground/30">{t.desc}</span></div>
                      <button onClick={() => toggleOpt(t.key)} className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${pgOpts[t.key] ? "bg-foreground" : "bg-foreground/15"}`}>
                        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform shadow-sm ${pgOpts[t.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-3">Timing</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-foreground/80 block mb-1.5">Timeout</span>
                    <div className="flex items-center gap-2 px-3 py-2.5 bg-foreground/[0.03] border border-foreground/10 rounded-md">
                      <input type="text" value={(pgOpts.timeout as number) || 30000} onChange={e => setOpt("timeout", Number(e.target.value) || 0)}
                        className="flex-1 text-[13px] font-mono text-foreground bg-transparent outline-none w-full" />
                      <span className="text-[10px] text-foreground/30">ms</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] text-foreground/80 block mb-1.5">Wait after load</span>
                    <div className="flex items-center gap-2 px-3 py-2.5 bg-foreground/[0.03] border border-foreground/10 rounded-md">
                      <input type="text" value={(pgOpts.wait_for as number) || 0} onChange={e => setOpt("wait_for", Number(e.target.value) || 0)}
                        className="flex-1 text-[13px] font-mono text-foreground bg-transparent outline-none w-full" />
                      <span className="text-[10px] text-foreground/30">ms</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <span className="text-[11px] text-foreground/80 block mb-1.5">CSS Selector</span>
                <input value={(pgOpts.css_selector as string) || ""} onChange={e => setOpt("css_selector", e.target.value)} placeholder=".article, #content, main"
                  className="w-full px-3 py-2.5 text-[12px] font-mono text-foreground bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/30 transition-colors placeholder-foreground/40" />
              </div>
            </>)}

            {/* Crawl options */}
            {pgEndpoint === "crawl" && (<>
              <div>
                <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-3">Crawl Settings</label>
                <div className="grid grid-cols-3 gap-3">
                  {[{ key: "max_pages", label: "Max Pages", val: 100 }, { key: "max_depth", label: "Max Depth", val: 3 }, { key: "concurrency", label: "Concurrency", val: 3 }].map(n => (
                    <div key={n.key}>
                      <span className="text-[11px] text-foreground/80 block mb-1.5">{n.label}</span>
                      <input type="text" value={(pgOpts[n.key] as number) || n.val} onChange={e => setOpt(n.key, Number(e.target.value) || 0)}
                        className="w-full px-3 py-2.5 text-[13px] font-mono text-foreground bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/25" />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-[11px] text-foreground/80 block mb-2">Strategy</span>
                <div className="flex bg-foreground/[0.04] rounded-md p-0.5">
                  {["bfs", "dfs", "bff"].map(s => (<button key={s} onClick={() => setOpt("crawl_strategy", s)} className={`flex-1 py-2 text-[11px] uppercase tracking-[0.06em] cursor-pointer rounded-md transition-all ${pgOpts.crawl_strategy === s ? "bg-foreground/10 text-foreground" : "text-foreground/40 hover:text-foreground/80"}`}>{s === "bfs" ? "Breadth First" : s === "dfs" ? "Depth First" : "Best First"}</button>))}
                </div>
              </div>
              <div className="space-y-3">
                {[{ key: "allow_external", label: "Allow external links", desc: "Follow links to other domains" }, { key: "only_main_content", label: "Main content only", desc: "Extract primary content per page" }].map(t => (
                  <div key={t.key} className="flex items-center justify-between py-1">
                    <div><span className="text-[12px] text-foreground/70">{t.label}</span><span className="text-[10px] text-foreground/70 block">{t.desc}</span></div>
                    <button onClick={() => toggleOpt(t.key)} className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${pgOpts[t.key] ? "bg-foreground" : "bg-foreground/15"}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform shadow-sm ${pgOpts[t.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </>)}

            {/* Search options */}
            {pgEndpoint === "search" && (<>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[11px] text-foreground/80 block mb-1.5">Number of results</span>
                  <input type="text" value={(pgOpts.num_results as number) || 10} onChange={e => setOpt("num_results", Number(e.target.value) || 0)}
                    className="w-full px-3 py-2.5 text-[13px] font-mono text-foreground bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none" />
                </div>
                <div>
                  <span className="text-[11px] text-foreground/80 block mb-1.5">Search Engine</span>
                  <div className="flex bg-foreground/[0.04] rounded-md p-0.5">
                    {["google", "duckduckgo", "brave"].map(e => (<button key={e} onClick={() => setOpt("engine", e)} className={`flex-1 py-2 text-[10px] cursor-pointer rounded-md transition-all ${pgOpts.engine === e ? "bg-foreground/10 text-foreground" : "text-foreground/40"}`}>{e === "duckduckgo" ? "DDG" : e}</button>))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between py-1">
                <div><span className="text-[12px] text-foreground/70">Main content only</span><span className="text-[10px] text-foreground/30 block">Strip navigation, ads, footers</span></div>
                <button onClick={() => toggleOpt("only_main_content")} className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${pgOpts.only_main_content ? "bg-foreground" : "bg-foreground/15"}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform shadow-sm ${pgOpts.only_main_content ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
            </>)}

            {/* Map options */}
            {pgEndpoint === "map" && (<>
              <div>
                <span className="text-[11px] text-foreground/80 block mb-1.5">Max URLs to discover</span>
                <input type="text" value={(pgOpts.limit as number) || 100} onChange={e => setOpt("limit", Number(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 text-[13px] font-mono text-foreground bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none" />
              </div>
              <div className="space-y-3">
                {[{ key: "include_subdomains", label: "Include subdomains", desc: "Discover URLs on *.example.com", def: true }, { key: "use_sitemap", label: "Use sitemap", desc: "Parse sitemap.xml for URL discovery", def: true }].map(t => (
                  <div key={t.key} className="flex items-center justify-between py-1">
                    <div><span className="text-[12px] text-foreground/70">{t.label}</span><span className="text-[10px] text-foreground/70 block">{t.desc}</span></div>
                    <button onClick={() => setOpt(t.key, pgOpts[t.key] === false)} className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${pgOpts[t.key] !== false ? "bg-foreground" : "bg-foreground/15"}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform shadow-sm ${pgOpts[t.key] !== false ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <span className="text-[11px] text-foreground/80 block mb-1.5">Filter by keyword</span>
                <input value={(pgOpts.search_filter as string) || ""} onChange={e => setOpt("search_filter", e.target.value)} placeholder="e.g. blog, docs, pricing"
                  className="w-full px-3 py-2.5 text-[12px] text-foreground bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none placeholder-foreground/40" />
              </div>
            </>)}
          </div>

          {/* Code panel */}
          <div className="flex flex-col bg-foreground/[0.03]">
            <div className="px-6 py-3 border-b border-foreground/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1"><div className="w-2 h-2 rounded-full bg-foreground/20" /><div className="w-2 h-2 rounded-full bg-foreground/20" /><div className="w-2 h-2 rounded-full bg-foreground/20" /></div>
                <span className="text-[10px] text-foreground/70 ml-2">{pgLang === "curl" ? "terminal" : pgLang === "python" ? "main.py" : "index.js"}</span>
              </div>
              <button onClick={() => copy(code, "pg")} className="flex items-center gap-1.5 px-3 py-1 text-[10px] text-foreground/40 hover:text-foreground/80 cursor-pointer bg-foreground/[0.04] rounded-md transition-colors">
                {copied === "pg" ? <><Check className="w-3 h-3 text-foreground" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
              </button>
            </div>
            <pre className="px-6 py-5 text-[11px] leading-[1.9] text-foreground/80 overflow-auto flex-1 whitespace-pre-wrap break-all font-mono">{code}</pre>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-foreground/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-foreground/30 uppercase tracking-[0.1em]">Endpoint:</span>
            <span className="text-[10px] text-foreground/70 font-mono">POST /v1/{pgEndpoint}</span>
          </div>
          <span className="text-[9px] text-foreground/30">docs.datablue.dev →</span>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setConfirmDelete(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="border border-foreground/15 bg-background p-6 max-w-[400px] w-full mx-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2 mb-4"><AlertCircle className="w-5 h-5 text-red-400" /><span className="text-[14px] font-semibold">Delete API Key</span></div>
              <p className="text-[12px] text-foreground/70 mb-6">This will permanently delete <strong>{keys.find(k => k.id === confirmDelete)?.name || "Unnamed"}</strong>. Applications using this key will lose access.</p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-[11px] border border-foreground/15 cursor-pointer">Cancel</button>
                <button onClick={() => delKey(confirmDelete)} className="px-4 py-2 text-[11px] text-white bg-red-500 hover:bg-red-600 cursor-pointer">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Billing Panel — with Razorpay checkout + plan detail view
   ═══════════════════════════════════════════════════════════════ */

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, h: (r: { error?: { description?: string; reason?: string } }) => void) => void }; } }
const RZP_URL = "https://checkout.razorpay.com/v1/checkout.js";
let _rzpLoaded = false; let _rzpLoading: Promise<void> | null = null;
function loadRzp(): Promise<void> {
  if (_rzpLoaded) return Promise.resolve();
  if (_rzpLoading) return _rzpLoading;
  _rzpLoading = new Promise<void>((res, rej) => {
    if (typeof document === "undefined") { rej(new Error("no document")); return; }
    const ex = document.querySelector(`script[src="${RZP_URL}"]`);
    if (ex) { _rzpLoaded = true; res(); return; }
    const s = document.createElement("script"); s.src = RZP_URL; s.async = true;
    s.onload = () => { _rzpLoaded = true; res(); };
    s.onerror = () => { _rzpLoading = null; rej(new Error("Failed to load Razorpay")); };
    document.body.appendChild(s);
  });
  return _rzpLoading;
}

interface BPlan { id: string; name: string; display_name: string; description: string | null; credits_monthly: number; max_pages_per_crawl: number; concurrency_limit: number; rate_limit_per_min: number; monitors_limit: number; schedules_limit: number; api_keys_limit: number; price_monthly: number | null; price_yearly: number | null; currency: string; trial_days: number; feature_flags: Record<string, boolean>; sort_order: number; }
interface BSub { plan_id: string; plan_name: string; plan_display_name?: string; status: string; billing_cycle: string; cancel_at_period_end: boolean; current_period_end: string | null; amount: number | null; currency: string; }
interface BPay { id: string; amount: number; currency: string; status: string; payment_method: string | null; razorpay_payment_id: string | null; created_at: string; }

function fmtCredits(n: number): string { if (n === -1) return "\u221e"; if (n >= 1_000_000) return `${(n/1_000_000).toFixed(n%1_000_000?1:0)}M`; if (n >= 1_000) return `${(n/1_000).toFixed(n%1_000?1:0)}K`; return n.toLocaleString(); }
function fmtPrice(a: number | null | undefined, c: string): string { if (a === null || a === undefined) return "Free"; if (a === 0) return "Free"; const v = a / 100; return c === "INR" ? "\u20B9" + v : "$" + v; }
function PayBadge({ s }: { s: string }) { const c = s === "captured" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/5" : s === "failed" ? "text-red-400 border-red-500/30 bg-red-500/5" : "text-amber-400 border-amber-500/30 bg-amber-500/5"; return <span className={`text-[9px] px-1.5 py-0.5 border ${c}`}>{s}</span>; }

function BillingPanel({
  quota, stats, planName, creditsUsed, creditsLimit, isUnlimited, creditsPct, userPlan, userName, userEmail, onPlanChange,
}: {
  quota: api.UsageQuota | null;
  stats: api.UsageStats | null;
  planName: string;
  creditsUsed: number;
  creditsLimit: number;
  isUnlimited: boolean;
  creditsPct: number;
  userPlan: string;
  userName: string;
  userEmail: string;
  onPlanChange?: () => void;
}) {
  const ops = quota?.operations || {};
  const period = quota?.period || new Date().toISOString().slice(0, 7);
  const totalPages = quota?.total_pages_scraped ?? 0;
  const totalBytes = quota?.total_bytes_processed ?? 0;
  const totalJobs = stats?.total_jobs ?? 0;
  const successRate = stats?.success_rate;

  const [plans, setPlans] = useState<BPlan[]>([]);
  const [subscription, setSub] = useState<BSub | null>(null);
  const [payments, setPayments] = useState<BPay[]>([]);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<BPlan | null>(null);
  const [billingLoading, setBillingLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(null);
  const showToast = useCallback((msg: string, type: "ok" | "err" = "ok") => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000); }, []);

  useEffect(() => {
    let m = true;
    (async () => {
      try {
        const [pl, su, pa] = await Promise.all([api.getAvailablePlans().catch(() => []), api.getSubscription().catch(() => null), api.getPayments(1, 20).catch(() => null)]);
        if (!m) return;
        if (Array.isArray(pl)) setPlans(pl as BPlan[]);
        if (su?.plan_name) { setSub(su as BSub); if (su.billing_cycle) setBillingCycle(su.billing_cycle as "monthly"|"yearly"); }
        if (pa?.payments) setPayments(pa.payments as BPay[]); else if (Array.isArray(pa)) setPayments(pa as BPay[]);
      } catch {}
      if (m) setBillingLoading(false);
    })();
    return () => { m = false; };
  }, []);

  const handleSubscribe = useCallback(async (plan: BPlan) => {
    if (plan.name === "free") { showToast("You are already on the Free plan", "err"); return; }
    setSubscribing(plan.id);
    try {
      const res = await api.createSubscription({ plan_id: plan.id, billing_cycle: billingCycle });
      if (res.razorpay_subscription_id && res.razorpay_key_id) {
        await loadRzp();
        if (!window.Razorpay) { showToast("Razorpay SDK not available", "err"); setSubscribing(null); return; }
        const rzp = new window.Razorpay({ key: res.razorpay_key_id, subscription_id: res.razorpay_subscription_id, name: "DataBlue", description: `${plan.display_name} Plan - ${billingCycle}`, theme: { color: "#000000", backdrop_color: "rgba(10,11,13,0.85)" }, modal: { confirm_close: true, ondismiss: () => setSubscribing(null) }, prefill: { name: userName, email: userEmail }, handler: async () => { showToast("Payment successful! Activating your plan..."); const pollSub = async (attempts: number) => { for (let i = 0; i < attempts; i++) { try { const s = await api.getSubscription(); if (s?.plan_name && s?.status === "active") { setSub(s as BSub); showToast("Plan activated!"); onPlanChange?.(); return; } } catch {} if (i < attempts - 1) await new Promise(r => setTimeout(r, 3000)); } const s = await api.getSubscription().catch(() => null); if (s?.plan_name) setSub(s as BSub); }; pollSub(8); api.getPayments(1,20).then(p => { if (p?.payments) setPayments(p.payments as BPay[]); }).catch(() => {}); setSubscribing(null); setSelectedPlan(null); } });
        rzp.on("payment.failed", (r: { error?: { description?: string; reason?: string } }) => { showToast(r?.error?.description || "Payment failed", "err"); setSubscribing(null); });
        rzp.open();
      } else { showToast("Plan updated!"); setSubscribing(null); }
    } catch (err: unknown) { const e = err as { detail?: string; message?: string }; showToast(e?.detail || e?.message || "Failed to subscribe", "err"); setSubscribing(null); }
  }, [billingCycle, userName, userEmail, showToast, onPlanChange]);

  const handleCancel = useCallback(async () => {
    setCancelling(true);
    try { await api.cancelSubscription(); showToast("Subscription cancelled. Active until end of billing period."); onPlanChange?.(); setCancelDialog(false); const s = await api.getSubscription().catch(() => null); if (s?.plan_name) setSub(s as BSub); else setSub(null); } catch (err: unknown) { const e = err as { detail?: string; message?: string }; showToast(e?.detail || e?.message || "Failed to cancel", "err"); } finally { setCancelling(false); }
  }, [showToast]);

  function fmtBytes(b: number) { if (b === 0) return "0 B"; const k = 1024, s = ["B", "KB", "MB", "GB"]; const i = Math.floor(Math.log(b) / Math.log(k)); return `${(b / Math.pow(k, i)).toFixed(1)} ${s[i]}`; }
  function fmtDate(d: string | null): string { if (!d) return "\u2014"; return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
  function fmtAmt(amount: number | null, currency: string): string { if (amount === null) return "\u2014"; const v = amount / 100; return currency === "INR" ? `\u20B9${v.toLocaleString()}` : `$${v.toLocaleString()}`; }

  const hasSub = subscription && subscription.status !== "cancelled";
  const sortedPlans = [...plans].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const featureLabel = (k: string) => ({ scrape: "Web Scraping", crawl: "Site Crawling", search: "Web Search", map: "URL Mapping", extract: "LLM Extraction", monitor: "URL Monitoring", webhook: "Webhooks", proxy: "Proxy Routing", export: "Data Export", llm_keys: "Custom LLM Keys", schedule: "Scheduled Jobs", data_google: "Google Data APIs", data_amazon: "Amazon Data API", scrapper_pool: "Scraper Pool" }[k] || k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()));

  /* ── Plan Detail View ── */
  if (selectedPlan) {
    const sp = selectedPlan;
    const isCurrent = planName.toLowerCase() === sp.display_name.toLowerCase() || userPlan.toLowerCase() === sp.name.toLowerCase();
    const price = billingCycle === "yearly" ? sp.price_yearly : sp.price_monthly;
    const flags = sp.feature_flags || {};
    const enabled = Object.entries(flags).filter(([,v]) => v).map(([k]) => k);
    const disabled = Object.entries(flags).filter(([,v]) => !v).map(([k]) => k);
    return (
      <>
        <AnimatePresence>{toast && (<motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`fixed top-6 right-6 z-[100] px-5 py-3 border text-[11px] font-medium ${toast.type === "err" ? "border-red-500/30 bg-red-500/10 text-red-400" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>{toast.msg}</motion.div>)}</AnimatePresence>

        <div className="border border-foreground/15 relative overflow-hidden" style={{ margin: "-0.5px" }}>
          <div className="absolute inset-0 opacity-40"><AsciiWave /></div>
          <div className="relative z-10 px-8 py-8">
            <button onClick={() => setSelectedPlan(null)} className="flex items-center gap-1.5 text-[11px] text-foreground/60 hover:text-foreground transition-colors mb-4 cursor-pointer"><ArrowLeft className="w-3.5 h-3.5" /> Back to Billing</button>
            <div className="flex items-center gap-3 mb-2"><div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div><CyberScramble as="span" className="text-[12px] uppercase tracking-[0.18em] text-foreground/80">{sp.display_name} Plan</CyberScramble></div>
            <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.03em] mb-1">{sp.display_name}</h1>
            {sp.description && <p className="text-[13px] text-foreground/80 max-w-[500px] leading-[1.6]">{sp.description}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr]">
          <div className="border border-foreground/15 p-6" style={{ margin: "-0.5px" }}>
            <span className="text-[10px] text-foreground/70 uppercase tracking-[0.1em] block mb-4">Pricing</span>
            <div className="flex items-baseline gap-2 mb-3"><span className="text-[36px] font-semibold tracking-[-0.04em]">{fmtPrice(price, sp.currency)}</span>{price != null && price > 0 && <span className="text-[13px] text-foreground/50">/{billingCycle === "yearly" ? "year" : "month"}</span>}</div>
            <div className="flex border border-foreground/15 w-fit mb-5">
              <button onClick={() => setBillingCycle("monthly")} className={`px-4 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-all ${billingCycle === "monthly" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"}`}>Monthly</button>
              <button onClick={() => setBillingCycle("yearly")} className={`px-4 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-all border-l border-foreground/15 ${billingCycle === "yearly" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"}`}>Yearly <span className="text-emerald-400 ml-1">-20%</span></button>
            </div>
            {isCurrent ? (
              <div className="flex items-center gap-3"><span className="text-[10px] px-3 py-1 text-foreground bg-foreground/10 border border-foreground/20 uppercase tracking-[0.08em]">Current Plan</span>{hasSub && !subscription?.cancel_at_period_end && <button onClick={() => setCancelDialog(true)} className="text-[10px] text-red-400/70 hover:text-red-400 transition-colors cursor-pointer">Cancel</button>}</div>
            ) : sp.name === "free" ? <span className="text-[10px] text-foreground/40">Default plan</span> : (
              <button onClick={() => handleSubscribe(sp)} disabled={!!subscribing} className="px-5 py-2 text-[11px] uppercase tracking-[0.08em] bg-foreground text-background hover:opacity-90 transition-all cursor-pointer disabled:opacity-40 flex items-center gap-2">{subscribing === sp.id ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing...</> : <>Subscribe <ArrowRight className="w-3.5 h-3.5" /></>}</button>
            )}
            {sp.trial_days > 0 && !isCurrent && <span className="text-[10px] text-emerald-400 mt-2 block">{sp.trial_days}-day free trial included</span>}
          </div>
          <div className="border border-foreground/15 p-6" style={{ margin: "-0.5px" }}>
            <span className="text-[10px] text-foreground/70 uppercase tracking-[0.1em] block mb-4">Limits</span>
            <div className="grid grid-cols-2 gap-3">
              {[{ l: "Credits / Month", v: fmtCredits(sp.credits_monthly) }, { l: "Pages / Crawl", v: sp.max_pages_per_crawl === -1 ? "Unlimited" : sp.max_pages_per_crawl.toLocaleString() }, { l: "Concurrency", v: sp.concurrency_limit === -1 ? "Unlimited" : String(sp.concurrency_limit) }, { l: "Monitors", v: sp.monitors_limit === -1 ? "Unlimited" : sp.monitors_limit === 0 ? "\u2014" : String(sp.monitors_limit) }, { l: "Schedules", v: sp.schedules_limit === -1 ? "Unlimited" : sp.schedules_limit === 0 ? "\u2014" : String(sp.schedules_limit) }, { l: "API Keys", v: sp.api_keys_limit === -1 ? "Unlimited" : String(sp.api_keys_limit) }, { l: "Trial", v: sp.trial_days > 0 ? `${sp.trial_days} days` : "\u2014" }].map(({ l, v }) => (
                <div key={l} className="border border-foreground/15 p-3"><span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">{l}</span><span className="text-[14px] font-semibold">{v}</span></div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-foreground/15" style={{ margin: "-0.5px" }}>
          <div className="px-5 py-3 border-b border-foreground/15"><span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Features</span></div>
          <div className="grid grid-cols-1 md:grid-cols-2">
            {enabled.map((k, i) => (<motion.div key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.03]"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /><span className="text-[12px] text-foreground/90">{featureLabel(k)}</span></motion.div>))}
            {disabled.map((k, i) => (<motion.div key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (enabled.length + i) * 0.03 }} className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.03]"><AlertCircle className="w-3.5 h-3.5 text-foreground/20 shrink-0" /><span className="text-[12px] text-foreground/30">{featureLabel(k)}</span></motion.div>))}
          </div>
        </div>

        <AnimatePresence>{cancelDialog && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !cancelling && setCancelDialog(false)}><motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="border border-foreground/15 bg-background p-6 max-w-[420px] w-full mx-4 relative overflow-hidden" onClick={e => e.stopPropagation()}><div className="absolute top-0 left-0 right-0 h-[2px] bg-red-500" /><div className="flex items-center gap-2 mb-4"><AlertCircle className="w-5 h-5 text-red-400" /><span className="text-[14px] font-semibold">Cancel Subscription?</span></div><p className="text-[12px] text-foreground/70 mb-6 leading-[1.6]">Your subscription will remain active until the end of your current billing period{subscription?.current_period_end ? ` (${fmtDate(subscription.current_period_end)})` : ""}. After that, you will be downgraded to the Free plan.</p><div className="flex gap-3 justify-end"><button onClick={() => setCancelDialog(false)} disabled={cancelling} className="px-4 py-2 text-[11px] border border-foreground/15 text-foreground/70 hover:text-foreground transition-colors cursor-pointer">Keep Plan</button><button onClick={handleCancel} disabled={cancelling} className="px-4 py-2 text-[11px] text-red-400 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50">{cancelling ? <><Loader2 className="h-3 w-3 animate-spin" /> Cancelling...</> : "Yes, Cancel"}</button></div></motion.div></motion.div>)}</AnimatePresence>
      </>
    );
  }

  return (
    <>
      {/* ── Header ── */}
      <div className="border border-foreground/15 relative overflow-hidden" style={{ margin: "-0.5px" }}>
        <div className="absolute inset-0 opacity-40"><AsciiWave /></div>
        <div className="relative z-10 px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div>
            <CyberScramble as="span" className="text-[12px] uppercase tracking-[0.18em] text-foreground/80">Billing & Usage</CyberScramble>
          </div>
          <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.03em] mb-1">Plan & Usage</h1>
          <p className="text-[13px] text-foreground/80 max-w-[500px] leading-[1.6]">Monitor your credit usage, manage your subscription, and track operations.</p>
        </div>
      </div>

      {/* ── Current Plan + Credits ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr]">
        {/* Current plan */}
        <div className="border border-foreground/15 p-6" style={{ margin: "-0.5px" }}>
          <span className="text-[10px] text-foreground/70 uppercase tracking-[0.1em] block mb-4">Current Plan</span>
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-[28px] font-semibold tracking-[-0.03em]">{planName}</span>
            <span className="text-[10px] px-2 py-0.5 text-foreground bg-foreground/10 border border-foreground/20">ACTIVE</span>
          </div>
          <div className="flex items-center gap-6 mb-5">
            <div>
              <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">Period</span>
              <span className="text-[13px] font-medium">{period}</span>
            </div>
            <div className="w-[1px] h-8 bg-white/[0.06]" />
            <div>
              <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">Total Jobs</span>
              <span className="text-[13px] font-medium">{totalJobs.toLocaleString()}</span>
            </div>
            <div className="w-[1px] h-8 bg-white/[0.06]" />
            <div>
              <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">Success</span>
              <span className="text-[13px] font-medium">{successRate != null ? `${successRate.toFixed(1)}%` : "—"}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => { const firstPaid = sortedPlans.find(p => p.name !== "free" && !([planName.toLowerCase(), userPlan.toLowerCase()].includes(p.name.toLowerCase()) || [planName.toLowerCase(), userPlan.toLowerCase()].includes(p.display_name.toLowerCase()))); if (firstPaid) setSelectedPlan(firstPaid); }} className="inline-flex items-center gap-1.5 text-[11px] text-foreground hover:text-foreground/70 transition-colors cursor-pointer"><Layers className="w-3.5 h-3.5" /> Upgrade Plan →</button>
            {hasSub && !subscription?.cancel_at_period_end && <button onClick={() => setCancelDialog(true)} className="text-[10px] text-red-400/60 hover:text-red-400 transition-colors cursor-pointer">Cancel</button>}
          </div>
        </div>

        {/* Credits gauge */}
        <div className="border border-foreground/15 p-6" style={{ margin: "-0.5px" }}>
          <span className="text-[10px] text-foreground/70 uppercase tracking-[0.1em] block mb-4">Credits — {period}</span>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[32px] font-semibold tracking-[-0.04em]">
              {creditsUsed.toLocaleString()}
            </span>
            {!isUnlimited && (
              <span className="text-[13px] text-foreground/70">/ {creditsLimit.toLocaleString()}</span>
            )}
          </div>
          {!isUnlimited && (
            <div className="h-[6px] bg-foreground/[0.04] rounded-full overflow-hidden mb-3">
              <motion.div
                className="h-full rounded-full"
                style={{ background: creditsPct > 80 ? "#ef4444" : creditsPct > 50 ? "#f59e0b" : "#0000FF" }}
                initial={{ width: 0 }}
                animate={{ width: `${creditsPct}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-foreground/15 p-3">
              <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">Pages Scraped</span>
              <span className="text-[14px] font-semibold">{totalPages.toLocaleString()}</span>
            </div>
            <div className="border border-foreground/15 p-3">
              <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em] block mb-1">Data Processed</span>
              <span className="text-[14px] font-semibold">{fmtBytes(totalBytes)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Operations breakdown ── */}
      <div className="border border-foreground/15" style={{ margin: "-0.5px" }}>
        <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Operations — {period}</span>
        </div>

        {/* Header */}
        <div className="flex items-center gap-4 px-5 py-2 border-b border-foreground/15 bg-white/[0.01]">
          <span className="text-[9px] text-foreground/80 w-[100px] uppercase">Operation</span>
          <span className="text-[9px] text-foreground/80 w-[80px] text-right uppercase">Used</span>
          <span className="text-[9px] text-foreground/80 w-[80px] text-right uppercase">Limit</span>
          <span className="text-[9px] text-foreground/80 w-[80px] text-right uppercase">Remaining</span>
          <span className="text-[9px] text-foreground/80 flex-1 uppercase">Usage</span>
        </div>

        {Object.entries(ops).length === 0 && (
          <div className="px-5 py-10 text-center">
            <span className="text-[11px] text-foreground/70">No usage data yet</span>
          </div>
        )}

        {Object.entries(ops).map(([op, data], i) => {
          const pct = data.unlimited ? 0 : (data.limit > 0 ? Math.min(100, (data.used / data.limit) * 100) : 0);
          return (
            <motion.div key={op} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 px-5 py-3 border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
              <span className="text-[11px] font-medium w-[100px] capitalize">{op.replace(/_/g, " ")}</span>
              <span className="text-[11px] text-foreground/80 w-[80px] text-right tabular-nums">{data.used.toLocaleString()}</span>
              <span className="text-[11px] text-foreground/70 w-[80px] text-right tabular-nums">{data.unlimited ? "∞" : data.limit.toLocaleString()}</span>
              <span className="text-[11px] text-foreground/70 w-[80px] text-right tabular-nums">{data.unlimited ? "∞" : data.remaining.toLocaleString()}</span>
              <div className="flex-1">
                {data.unlimited ? (
                  <span className="text-[9px] text-foreground/60">UNLIMITED</span>
                ) : (
                  <div className="h-[4px] bg-foreground/[0.04] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: pct > 80 ? "#ef4444" : pct > 50 ? "#f59e0b" : "#0000FF" }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Plan comparison ── */}
      <div className="border border-foreground/15" style={{ margin: "-0.5px" }}>
        <div className="px-5 py-3 border-b border-foreground/15">
          <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Available Plans</span>
          <div className="flex border border-foreground/15">
            <button onClick={() => setBillingCycle("monthly")} className={`px-3 py-1 text-[9px] uppercase tracking-[0.12em] transition-all ${billingCycle === "monthly" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"}`}>Monthly</button>
            <button onClick={() => setBillingCycle("yearly")} className={`px-3 py-1 text-[9px] uppercase tracking-[0.12em] transition-all border-l border-foreground/15 ${billingCycle === "yearly" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"}`}>Yearly <span className="text-emerald-400 ml-1">-20%</span></button>
          </div>
        </div>
        {billingLoading ? <div className="px-5 py-10 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto text-foreground/40" /></div> : (
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-${Math.min(sortedPlans.length || 6, 6)}`}>
          {sortedPlans.map((plan) => {
            const isCurrent = planName.toLowerCase() === plan.display_name.toLowerCase() || planName.toLowerCase() === plan.name.toLowerCase() || userPlan.toLowerCase() === plan.name.toLowerCase();
            const price = billingCycle === "yearly" ? plan.price_yearly : plan.price_monthly;
            return (
              <div key={plan.id}
                className={`border border-foreground/15 p-5 flex flex-col items-center gap-2 transition-colors ${isCurrent ? "bg-foreground/[0.04] border-foreground/20" : "hover:bg-white/[0.01]"}`}
                style={{ margin: "-0.5px" }}
              >
                <span className="text-[12px] font-medium">{plan.display_name}</span>
                <span className="text-[20px] font-semibold tracking-[-0.03em]">{fmtPrice(price, plan.currency)}</span>
                <span className="text-[9px] text-foreground/70">{fmtCredits(plan.credits_monthly)} credits/mo</span>
                {isCurrent ? (
                  <span className="text-[9px] px-2 py-0.5 text-foreground bg-foreground/10 border border-foreground/20 mt-1">CURRENT</span>
                ) : (
                  <button onClick={() => setSelectedPlan(plan)} className="text-[9px] text-foreground/80 hover:text-foreground mt-1 cursor-pointer border border-foreground/10 px-3 py-1 hover:bg-foreground/5 transition-all flex items-center gap-1">
                    View Plan <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        )}
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Scraper Pool Panel — 9 Data APIs
   ═══════════════════════════════════════════════════════════════ */

const POOL_APIS = [
  /* ── Google: active first, then coming soon ── */
  { id: "google-search", platform: "google", name: "Google Search", endpoint: "/api/v1/data/google/search", icon: Search, color: "#4285F4", desc: "SERP, snippets, PAA, knowledge panels", credits: 1, status: "active" as const, fields: [{ key: "query", label: "Search Query", placeholder: "best laptops 2026", required: true }, { key: "num_results", label: "Results", placeholder: "10", type: "number" }, { key: "language", label: "Language", placeholder: "en" }, { key: "country", label: "Country", placeholder: "us" }] },
  { id: "google-maps", platform: "google", name: "Google Maps", endpoint: "/api/v1/data/google/maps", icon: MapPin, color: "#EA4335", desc: "Places, reviews, ratings, contact info", credits: 3, status: "active" as const, fields: [{ key: "query", label: "Search Query", placeholder: "restaurants in bangalore", required: true }, { key: "num_results", label: "Results", placeholder: "20", type: "number" }, { key: "language", label: "Language", placeholder: "en" }] },
  { id: "google-news", platform: "google", name: "Google News", endpoint: "/api/v1/data/google/news", icon: Newspaper, color: "#4285F4", desc: "Articles with source, date, snippets", credits: 1, status: "active" as const, fields: [{ key: "query", label: "News Query", placeholder: "artificial intelligence", required: true }, { key: "num_results", label: "Results", placeholder: "10", type: "number" }, { key: "language", label: "Language", placeholder: "en" }] },
  { id: "google-finance", platform: "google", name: "Google Finance", endpoint: "/api/v1/data/google/finance", icon: TrendingUp, color: "#34A853", desc: "Stock quotes, market overview, trends", credits: 1, status: "active" as const, fields: [{ key: "query", label: "Ticker (empty=market overview)", placeholder: "AAPL" }] },
  { id: "google-shopping", platform: "google", name: "Google Shopping", endpoint: "/api/v1/data/google/shopping", icon: ShoppingCart, color: "#34A853", desc: "Products with prices, ratings, merchants", credits: 2, status: "coming_soon" as const, fields: [{ key: "query", label: "Product Query", placeholder: "wireless headphones", required: true }, { key: "sort_by", label: "Sort", placeholder: "relevance" }, { key: "country", label: "Country", placeholder: "us" }] },
  { id: "google-jobs", platform: "google", name: "Google Jobs", endpoint: "/api/v1/data/google/jobs", icon: Briefcase, color: "#FBBC04", desc: "Listings with company, location, salary", credits: 2, status: "coming_soon" as const, fields: [{ key: "query", label: "Job Title", placeholder: "software engineer", required: true }, { key: "location", label: "Location", placeholder: "San Francisco" }, { key: "num_results", label: "Results", placeholder: "10", type: "number" }] },
  { id: "google-images", platform: "google", name: "Google Images", endpoint: "/api/v1/data/google/images", icon: Image, color: "#EA4335", desc: "Image search with thumbnails, dimensions", credits: 1, status: "coming_soon" as const, fields: [{ key: "query", label: "Image Query", placeholder: "sunset photography", required: true }, { key: "num_results", label: "Results", placeholder: "25", type: "number" }] },
  { id: "google-flights", platform: "google", name: "Google Flights", endpoint: "/api/v1/data/google/flights", icon: Plane, color: "#4285F4", desc: "Flight prices, airlines, routes, durations", credits: 2, status: "coming_soon" as const, fields: [{ key: "origin", label: "Origin (IATA)", placeholder: "SFO", required: true }, { key: "destination", label: "Destination (IATA)", placeholder: "LHR", required: true }, { key: "departure_date", label: "Departure", placeholder: "2026-04-15", required: true }, { key: "return_date", label: "Return", placeholder: "2026-04-22" }, { key: "adults", label: "Adults", placeholder: "1", type: "number" }] },
  /* ── YouTube: all active ── */
  { id: "youtube-channel", platform: "youtube", name: "YouTube Channel", endpoint: "/api/v1/data/youtube/channel", icon: Tv, color: "#FF0000", desc: "Channel profile, subscribers, description", credits: 1, status: "active" as const, fields: [{ key: "identifier", label: "Channel (@handle or ID)", placeholder: "@mkbhd", required: true }] },
  { id: "youtube-videos", platform: "youtube", name: "YouTube Videos", endpoint: "/api/v1/data/youtube/videos", icon: Film, color: "#FF0000", desc: "Channel's recent videos with view counts", credits: 2, status: "active" as const, fields: [{ key: "identifier", label: "Channel (@handle or ID)", placeholder: "@mkbhd", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }] },
  { id: "youtube-search", platform: "youtube", name: "YouTube Search", endpoint: "/api/v1/data/youtube/search", icon: Search, color: "#FF0000", desc: "Search videos by keyword with metrics", credits: 2, status: "active" as const, fields: [{ key: "query", label: "Search Query", placeholder: "machine learning tutorial", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }] },
  { id: "youtube-video", platform: "youtube", name: "YouTube Video", endpoint: "/api/v1/data/youtube/video", icon: Play, color: "#FF0000", desc: "Single video — views, likes, comments, keywords", credits: 1, status: "active" as const, fields: [{ key: "video_id", label: "Video ID", placeholder: "dQw4w9WgXcQ", required: true }] },
  { id: "youtube-comments", platform: "youtube", name: "YouTube Comments", endpoint: "/api/v1/data/youtube/comments", icon: MessageCircle, color: "#FF0000", desc: "Video comments with likes, replies, pinned", credits: 2, status: "active" as const, fields: [{ key: "video_id", label: "Video ID", placeholder: "dQw4w9WgXcQ", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }] },
  /* ── Twitter: all active ── */
  { id: "twitter-profile", platform: "twitter", name: "Twitter Profile", endpoint: "/api/v1/data/twitter/profile", icon: AtSign, color: "#000000", desc: "User profile, followers, bio, verified status", credits: 1, status: "active" as const, fields: [{ key: "username", label: "Username (without @)", placeholder: "elonmusk", required: true }] },
  { id: "twitter-tweets", platform: "twitter", name: "Twitter Tweets", endpoint: "/api/v1/data/twitter/tweets", icon: MessageCircle, color: "#000000", desc: "User timeline — recent tweets with full metrics", credits: 2, status: "active" as const, fields: [{ key: "username", label: "Username (without @)", placeholder: "elonmusk", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }] },
  { id: "twitter-tweet", platform: "twitter", name: "Twitter Tweet", endpoint: "/api/v1/data/twitter/tweet", icon: MessageSquare, color: "#000000", desc: "Single tweet with likes, retweets, media", credits: 1, status: "active" as const, fields: [{ key: "tweet_id", label: "Tweet ID", placeholder: "1585841080431321088", required: true }] },
  { id: "twitter-search", platform: "twitter", name: "Twitter Search", endpoint: "/api/v1/data/twitter/search", icon: Search, color: "#000000", desc: "Search tweets by keyword with full metrics", credits: 2, status: "active" as const, fields: [{ key: "query", label: "Search Query", placeholder: "bitcoin", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }, { key: "enrich", label: "Enrich (full metrics)", placeholder: "true" }] },
  /* ── Reddit: all active ── */
  { id: "reddit-subreddit", platform: "reddit", name: "Reddit Subreddit", endpoint: "/api/v1/data/reddit/subreddit", icon: Globe, color: "#FF4500", desc: "Subreddit info, subscribers, description", credits: 1, status: "active" as const, fields: [{ key: "name", label: "Subreddit Name", placeholder: "python", required: true }] },
  { id: "reddit-posts", platform: "reddit", name: "Reddit Posts", endpoint: "/api/v1/data/reddit/posts", icon: Layers, color: "#FF4500", desc: "Subreddit posts with scores, comments", credits: 2, status: "active" as const, fields: [{ key: "subreddit", label: "Subreddit", placeholder: "technology", required: true }, { key: "sort", label: "Sort (hot/new/top/rising)", placeholder: "hot" }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }, { key: "time_filter", label: "Time (hour/day/week/month/year/all)", placeholder: "day" }] },
  { id: "reddit-search", platform: "reddit", name: "Reddit Search", endpoint: "/api/v1/data/reddit/search", icon: Search, color: "#FF4500", desc: "Search posts across all subreddits", credits: 2, status: "active" as const, fields: [{ key: "query", label: "Search Query", placeholder: "machine learning", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }, { key: "sort", label: "Sort (relevance/hot/top/new)", placeholder: "relevance" }, { key: "subreddit", label: "Restrict to Subreddit", placeholder: "" }] },
  { id: "reddit-user", platform: "reddit", name: "Reddit User", endpoint: "/api/v1/data/reddit/user", icon: User, color: "#FF4500", desc: "User profile, karma, account age", credits: 1, status: "active" as const, fields: [{ key: "username", label: "Username", placeholder: "spez", required: true }] },
  /* ── Instagram: all active ── */
  { id: "instagram-profile", platform: "instagram", name: "Instagram Profile", endpoint: "/api/v1/data/instagram/profile", icon: AtSign, color: "#E4405F", desc: "Full profile — followers, bio, verified, category", credits: 1, status: "active" as const, fields: [{ key: "username", label: "Username (without @)", placeholder: "natgeo", required: true }] },
  { id: "instagram-posts", platform: "instagram", name: "Instagram Posts", endpoint: "/api/v1/data/instagram/posts", icon: Layers, color: "#E4405F", desc: "Recent posts with likes, comments, views", credits: 3, status: "active" as const, fields: [{ key: "username", label: "Username (without @)", placeholder: "natgeo", required: true }, { key: "limit", label: "Limit (max 100)", placeholder: "12", type: "number" }] },
  { id: "instagram-post", platform: "instagram", name: "Instagram Post", endpoint: "/api/v1/data/instagram/post", icon: Image, color: "#E4405F", desc: "Single post — likes, comments, views, tagged users", credits: 2, status: "active" as const, fields: [{ key: "shortcode", label: "Post Shortcode", placeholder: "DWllQsJCPX_", required: true }] },
  { id: "instagram-comments", platform: "instagram", name: "Instagram Comments", endpoint: "/api/v1/data/instagram/comments", icon: MessageCircle, color: "#E4405F", desc: "Post comments with likes and timestamps", credits: 2, status: "active" as const, fields: [{ key: "shortcode", label: "Post Shortcode", placeholder: "DWllQsJCPX_", required: true }, { key: "limit", label: "Limit (max 100)", placeholder: "20", type: "number" }] },
  /* ── Telegram: all active ── */
  { id: "telegram-channel", platform: "telegram", name: "Telegram Channel", endpoint: "/api/v1/data/telegram/channel", icon: Send, color: "#26A5E4", desc: "Channel profile, subscribers, verified status", credits: 1, status: "active" as const, fields: [{ key: "username", label: "Channel Username", placeholder: "durov", required: true }] },
  { id: "telegram-messages", platform: "telegram", name: "Telegram Messages", endpoint: "/api/v1/data/telegram/messages", icon: MessageCircle, color: "#26A5E4", desc: "Recent messages with views, reactions, media", credits: 2, status: "active" as const, fields: [{ key: "username", label: "Channel Username", placeholder: "durov", required: true }, { key: "limit", label: "Limit", placeholder: "20", type: "number" }] },
  { id: "telegram-message", platform: "telegram", name: "Telegram Message", endpoint: "/api/v1/data/telegram/message", icon: Hash, color: "#26A5E4", desc: "Single message with reactions, forwards, media", credits: 1, status: "active" as const, fields: [{ key: "username", label: "Channel Username", placeholder: "durov", required: true }, { key: "message_id", label: "Message ID", placeholder: "457", type: "number", required: true }] },
  /* ── Amazon: coming soon ── */
  { id: "amazon-products", platform: "amazon", name: "Amazon Products", endpoint: "/api/v1/data/amazon/products", icon: Package, color: "#FF9900", desc: "Product search with prices, ratings, Prime", credits: 2, status: "coming_soon" as const, fields: [{ key: "query", label: "Product Query", placeholder: "mechanical keyboard", required: true }, { key: "domain", label: "Domain", placeholder: "amazon.com" }, { key: "pages", label: "Pages", placeholder: "1", type: "number" }] },
];

const PLATFORMS = [
  { id: "all", label: "All" },
  { id: "google", label: "Google" },
  { id: "youtube", label: "YouTube" },
  { id: "twitter", label: "Twitter" },
  { id: "reddit", label: "Reddit" },
  { id: "instagram", label: "Instagram" },
  { id: "telegram", label: "Telegram" },
  { id: "amazon", label: "Amazon" },
];

const COMING_SOON: Array<{ name: string; desc: string; platform: string }> = [
  { name: "Instagram", desc: "Posts, reels, stories", platform: "Meta" },
  { name: "Facebook", desc: "Pages, groups", platform: "Meta" },
  { name: "LinkedIn", desc: "Profiles, jobs", platform: "Meta" },
  { name: "TikTok", desc: "Videos, trends", platform: "Meta" },
];

function ScraperPoolPanel({ onCreditsUsed }: { onCreditsUsed?: () => void } = {}) {
  const m = { margin: "-0.5px" } as const;
  const [activeApi, setActiveApi] = useState<string | null>(null);
  const [activePlatform, setActivePlatform] = useState("all");
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [resultError, setResultError] = useState("");
  const { copied, copy } = useCopy();

  const selectedApi = POOL_APIS.find(a => a.id === activeApi);

  const handleSelect = (id: string) => {
    setActiveApi(activeApi === id ? null : id);
    setResult(null); setResultError(""); setFormData({});
  };

  const runApi = async () => {
    if (!selectedApi) return;
    setLoading(true); setResult(null); setResultError("");
    const token = getToken();
    try {
      const body: Record<string, unknown> = {};
      selectedApi.fields.forEach(f => {
        const val = formData[f.key];
        if (val) body[f.key] = f.type === "number" ? Number(val) : val;
      });
      const res = await fetch(selectedApi.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.detail || `Error ${res.status}`); }
      setResult(JSON.stringify(await res.json(), null, 2));
      onCreditsUsed?.();
    } catch (e: unknown) { setResultError(e instanceof Error ? e.message : "Request failed"); }
    finally { setLoading(false); }
  };

  // Filter by platform + search
  const filtered = POOL_APIS.filter(a => {
    if (activePlatform !== "all" && a.platform !== activePlatform) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Group for "all" view
  const groups = activePlatform === "all"
    ? [...new Set(filtered.map(a => a.platform))].map(p => ({ label: p, apis: filtered.filter(a => a.platform === p) }))
    : [{ label: activePlatform, apis: filtered }];

  const cols = 4;

  const renderGrid = (apis: typeof POOL_APIS, fill = false) => {
    const rows = Math.ceil(apis.length / cols);
    return (
      <div className={`border border-foreground/15 overflow-hidden ${fill ? "flex-1" : ""}`} style={m}>
        <div className={`grid ${fill ? "h-full" : ""}`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
          {apis.map((a, i) => {
            const isLastCol = (i % cols) === cols - 1;
            const isLastRow = i >= apis.length - (apis.length % cols || cols);
            return (
              <button key={a.id} onClick={() => a.status === "active" && handleSelect(a.id)}
                className={`flex flex-col items-center justify-center gap-1.5 px-4 py-6 transition-all ${a.status === "active" ? "cursor-pointer" : "cursor-default opacity-50"} ${!isLastCol ? "border-r border-foreground/15" : ""} ${!isLastRow ? "border-b border-foreground/15" : ""} ${activeApi === a.id ? "bg-foreground/[0.05]" : a.status === "active" ? "hover:bg-foreground/[0.03]" : ""}`}>
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl mb-1 transition-all border ${activeApi === a.id ? "border-foreground/25 bg-foreground/[0.06]" : a.status === "active" ? "border-foreground/10 bg-foreground/[0.03]" : "border-dashed border-foreground/10 bg-foreground/[0.02]"}`}>
                  <a.icon className={`w-[18px] h-[18px] ${a.status === "active" ? "text-foreground/70" : "text-foreground/30"}`} />
                </div>
                <span className="text-[14px] font-medium text-foreground/90 truncate max-w-full">{a.name.replace("Google ", "").replace("Amazon ", "")}</span>
                <p className="text-[12px] text-foreground/70 text-center leading-[1.4]">{a.desc}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${a.status === "active" ? "bg-emerald-400" : "bg-foreground/20"}`} />
                  <span className={`text-[12px] ${a.status === "active" ? "text-foreground/70" : "text-foreground/40"}`}>{a.status === "active" ? "active" : "coming soon"}</span>
                </div>
                {a.status === "active" && <span className="text-[12px] text-foreground/70 mt-0.5">{a.credits} cr</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderComingSoon = (items: typeof COMING_SOON) => {
    const rows = Math.ceil(items.length / cols);
    return (
      <div className="border border-foreground/15 overflow-hidden" style={m}>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
          {items.map((a, i) => {
            const isLastCol = (i % cols) === cols - 1;
            const isLastRow = i >= items.length - (items.length % cols || cols);
            return (
              <div key={a.name}
                className={`flex flex-col items-center justify-center gap-1.5 px-4 py-6 ${!isLastCol ? "border-r border-foreground/15" : ""} ${!isLastRow ? "border-b border-foreground/15" : ""}`}>
                <div className="w-10 h-10 flex items-center justify-center rounded-xl border border-dashed border-foreground/10 mb-1 bg-foreground/[0.02]">
                  <Globe className="w-[18px] h-[18px] text-foreground/30" />
                </div>
                <span className="text-[14px] font-medium text-foreground/40">{a.name}</span>
                <p className="text-[12px] text-foreground/30 text-center leading-[1.4]">{a.desc}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  <span className="text-[12px] text-foreground/30">coming soon</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Group coming soon by platform for "all" view
  const comingSoonGroups = [...new Set(COMING_SOON.map(c => c.platform))].map(p => ({ label: p, apis: COMING_SOON.filter(c => c.platform === p) }));

  /* ── Full API Detail Panel ── */
  if (selectedApi) {
    return (
      <div className="flex-1 flex flex-col" style={m}>
        {/* Header — back + API name + endpoint */}
        <div className="border border-foreground/15" style={m}>
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => { setActiveApi(null); setResult(null); setResultError(""); setFormData({}); }}
                className="flex items-center gap-2 text-[12px] text-foreground/50 hover:text-foreground transition-colors cursor-pointer rounded-md px-2.5 py-1.5 hover:bg-foreground/[0.04]">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <div className="w-px h-5 bg-foreground/10" />
              <div className="w-9 h-9 flex items-center justify-center rounded-xl border border-foreground/10 bg-foreground/[0.03]">
                <selectedApi.icon className="w-[16px] h-[16px] text-foreground/70" />
              </div>
              <div>
                <h2 className="text-[15px] font-medium text-foreground">{selectedApi.name}</h2>
                <span className="text-[11px] text-foreground/40 font-mono">{selectedApi.endpoint.replace("/api", "")}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[11px] text-foreground/60">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> active
              </span>
              <span className="text-[11px] text-foreground/40">{selectedApi.credits} cr / request</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="border border-foreground/15 px-6 py-3" style={m}>
          <p className="text-[13px] text-foreground/70 leading-[1.5]">{selectedApi.desc}</p>
        </div>

        {/* Parameters */}
        <div className="border border-foreground/15" style={m}>
          <div className="px-6 py-3 border-b border-foreground/10">
            <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Parameters</span>
          </div>
          <div className="px-6 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {selectedApi.fields.map(f => (
                <div key={f.key}>
                  <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-2">{f.label}{f.required && <span className="text-red-400/60 ml-0.5">*</span>}</label>
                  <input
                    type={f.type || "text"}
                    value={formData[f.key] || ""}
                    onChange={e => setFormData(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    onKeyDown={e => e.key === "Enter" && runApi()}
                    className="w-full px-3.5 py-2.5 text-[13px] text-foreground placeholder-foreground/30 bg-foreground/[0.02] border border-foreground/15 rounded-lg outline-none focus:border-foreground/25 transition-colors font-mono"
                  />
                </div>
              ))}
            </div>
            <button onClick={runApi} disabled={loading}
              className="flex items-center gap-2.5 px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-30">
              {loading ? <span className="w-3.5 h-3.5 border-2 border-background/30 border-t-background rounded-full animate-spin" /> : <ArrowUpRight className="w-4 h-4" />}
              Execute
            </button>
          </div>
        </div>

        {/* Response — fills remaining space */}
        <div className="flex-1 border border-foreground/15 flex flex-col overflow-hidden" style={m}>
          <div className="px-6 py-3 border-b border-foreground/10 flex items-center justify-between shrink-0">
            <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Response</span>
            {result && (
              <button onClick={() => copy(result, "pool-res")} className="flex items-center gap-1.5 text-[11px] text-foreground/50 hover:text-foreground/70 cursor-pointer rounded-md px-2 py-1 hover:bg-foreground/[0.04] transition-colors">
                {copied === "pool-res" ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
              </button>
            )}
          </div>
          <div className="flex-1 overflow-auto">
            {!loading && !result && !resultError && (
              <div className="flex items-center justify-center h-full">
                <p className="text-[13px] text-foreground/30">Fill in the parameters above and hit Execute</p>
              </div>
            )}
            {loading && (
              <div className="flex items-center gap-3 py-16 justify-center">
                <span className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
                <span className="text-[13px] text-foreground/60">Querying {selectedApi.name}…</span>
              </div>
            )}
            {resultError && (
              <div className="flex items-center gap-3 px-6 py-5">
                <AlertCircle className="w-4 h-4 text-red-400/70 shrink-0" />
                <span className="text-[13px] text-red-400/80">{resultError}</span>
              </div>
            )}
            {result && <pre className="px-6 py-5 text-[12px] leading-[1.8] text-foreground/70 whitespace-pre-wrap font-mono">{result}</pre>}
          </div>
        </div>
      </div>
    );
  }

  /* ── Grid View (default) ── */
  return (
    <div className="flex-1 flex flex-col" style={m}>
      {/* Header bar */}
      <div className="border border-foreground/15" style={m}>
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Data APIs</span>
            <span className="text-[9px] px-2 py-0.5 text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">{POOL_APIS.filter(a => a.status === "active").length} ACTIVE</span>
          </div>
          <span className="text-[9px] text-foreground/40">Structured JSON output from Google, Amazon, and more</span>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="border border-foreground/15 px-5 py-2.5 flex items-center justify-between gap-4" style={m}>
        <div className="flex bg-foreground/[0.04] rounded-lg p-0.5">
          {PLATFORMS.map(p => {
            const count = p.id === "all" ? POOL_APIS.length : POOL_APIS.filter(a => a.platform === p.id).length;
            return (
              <button key={p.id} onClick={() => { setActivePlatform(p.id); setSearch(""); }}
                className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.08em] cursor-pointer transition-all rounded-md ${activePlatform === p.id ? "bg-foreground text-background shadow-sm" : "text-foreground/40 hover:text-foreground/60"}`}>
                {p.label} <span className="opacity-50">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 flex-1 max-w-[260px] px-3 py-1.5 rounded-lg border border-foreground/10 bg-foreground/[0.02]">
          <Search className="w-3 h-3 text-foreground/30 shrink-0" />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Filter APIs..."
            className="flex-1 bg-transparent border-none text-[11px] text-foreground placeholder-foreground/25 outline-none py-0"
          />
        </div>
      </div>

      {/* API Grids */}
      {groups.map((group, gi) => (
        <div key={group.label} className={`flex flex-col ${gi === groups.length - 1 && activePlatform !== "all" ? "flex-1" : ""}`}>
          {activePlatform === "all" && (
            <div className="border border-foreground/15 px-5 py-2 flex items-center justify-between" style={m}>
              <span className="text-[10px] uppercase tracking-[0.12em] text-foreground/40 font-medium">{group.label}</span>
              <span className="text-[9px] text-foreground/25">{group.apis.length} endpoints</span>
            </div>
          )}
          {renderGrid(group.apis, activePlatform !== "all")}
        </div>
      ))}

      {/* Coming Soon */}
      {activePlatform === "all" && comingSoonGroups.map(group => (
        <div key={group.label}>
          <div className="border border-foreground/15 px-5 py-2 flex items-center justify-between" style={m}>
            <span className="text-[10px] uppercase tracking-[0.12em] text-foreground/40 font-medium">{group.label}</span>
            <span className="text-[9px] text-foreground/20">coming soon</span>
          </div>
          {renderComingSoon(group.apis)}
        </div>
      ))}
    </div>
  );
}

const MODE_TO_NAV: Record<ScrapeMode, string> = { Scrape: "scrape", Search: "search", Crawl: "crawl", Map: "map" };
const NAV_TO_MODE: Record<string, ScrapeMode> = { scrape: "Scrape", search: "Search", crawl: "Crawl", map: "Map" };

/* ── Loading: full-container AsciiWave ── */
function ScrapeLoader() {
  return (
    <div className="relative h-[300px] overflow-hidden">
      <div className="absolute inset-0 opacity-60"><AsciiWave /></div>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <span className="w-5 h-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin mb-3" />
        <span className="text-[13px] text-foreground/80">Processing request...</span>
        <span className="text-[10px] text-foreground/30 mt-1">Racing 5 scraping strategies</span>
      </div>
    </div>
  );
}

/* ── Syntax-highlighted JSON ── */
function JsonView({ json }: { json: string }) {
  const highlighted = json.replace(
    /("(?:\\.|[^"\\])*")\s*:/g, '<span class="text-foreground">$1</span>:'
  ).replace(
    /:\s*("(?:\\.|[^"\\])*")/g, ': <span class="text-emerald-400">$1</span>'
  ).replace(
    /:\s*(\d+\.?\d*)/g, ': <span class="text-amber-400">$1</span>'
  ).replace(
    /:\s*(true|false|null)/g, ': <span class="text-violet-400">$1</span>'
  );
  return <pre className="px-5 py-4 text-[11px] leading-[1.8] text-foreground/80 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: highlighted }} />;
}

/* ── Markdown renderer ── */
function MarkdownView({ content }: { content: string }) {
  const html = content
    .replace(/^### (.+)$/gm, '<h3 class="text-[15px] font-semibold mt-5 mb-2 text-foreground">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-[17px] font-semibold mt-6 mb-2 text-foreground border-b border-foreground/10 pb-2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-[20px] font-semibold mt-6 mb-3 text-foreground">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="text-[11px] bg-foreground/5 border border-foreground/10 px-1.5 py-0.5 rounded text-foreground">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="text-foreground hover:underline">$1</a>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-foreground/70 list-disc">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 text-foreground/70 list-decimal">$1. $2</li>')
    .replace(/\n{2,}/g, '<div class="h-3"></div>')
    .replace(/\n/g, '<br/>');
  return <div className="px-5 py-4 text-[13px] leading-[1.8] text-foreground/70" dangerouslySetInnerHTML={{ __html: html }} />;
}

/* ── HTML code view ── */
function HtmlCodeView({ content }: { content: string }) {
  const highlighted = content
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/&lt;(\/?)([\w-]+)/g, '&lt;$1<span class="text-foreground">$2</span>')
    .replace(/([\w-]+)=(&quot;|")/g, '<span class="text-amber-400">$1</span>=<span class="text-emerald-400">"')
    .replace(/(&quot;|")([\s>])/g, '"</span>$2');
  return <pre className="px-5 py-4 text-[11px] leading-[1.7] text-foreground/70 whitespace-pre-wrap overflow-x-auto" dangerouslySetInnerHTML={{ __html: highlighted }} />;
}

/* ── Links list view — handles both string[] and {url, title, description}[] ── */
function LinksView({ links }: { links: Array<string | Record<string, unknown>> }) {
  const normalized = links.map(l => {
    if (typeof l === "string") return { url: l, title: null as string | null, description: null as string | null };
    return { url: (l.url as string) || String(l), title: (l.title as string | null) || null, description: (l.description as string | null) || null };
  });
  return (
    <div className="px-5 py-3">
      <div className="text-[9px] uppercase tracking-[0.12em] text-foreground/40 mb-2">{normalized.length} links found</div>
      <div className="space-y-0.5">
        {normalized.map((link, i) => {
          let domain = "";
          try { domain = new URL(link.url).hostname; } catch { domain = link.url.slice(0, 30); }
          return (
            <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2 text-[12px] hover:bg-foreground/[0.02] transition-colors rounded group">
              <span className="text-[10px] text-foreground/20 w-6 text-right shrink-0">{i + 1}</span>
              <span className="text-[11px] text-foreground/40 w-[140px] shrink-0 truncate">{domain}</span>
              <div className="flex-1 min-w-0">
                <span className="text-foreground/80 group-hover:text-foreground truncate transition-colors block">{link.url}</span>
                {link.title && <span className="text-[10px] text-foreground/30 truncate block">{link.title}{link.description ? ` — ${link.description}` : ""}</span>}
              </div>
              <ArrowUpRight className="w-3 h-3 text-foreground/20 group-hover:text-foreground shrink-0 ml-auto transition-colors" />
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ── Response tab viewer ── */
function ResponseTabs({ data, rawJson }: { data: Record<string, unknown>; rawJson: string }) {
  // For crawl pages, data IS the page object directly (has url, markdown, html, etc.)
  // For single scrape, data might have a nested .data object or be flat
  const isPageObject = typeof data.url === "string" && (data.markdown !== undefined || data.html !== undefined);
  const scrapeData = (isPageObject ? data : (data.data || data)) as Record<string, unknown>;
  const tabs: { id: string; label: string; available: boolean }[] = [
    { id: "markdown", label: "Markdown", available: !!scrapeData.markdown },
    { id: "html", label: "HTML", available: !!scrapeData.html },
    { id: "raw_html", label: "Raw HTML", available: !!scrapeData.raw_html },
    { id: "screenshot", label: "Screenshot", available: !!scrapeData.screenshot },
    { id: "links", label: "Links", available: Array.isArray(scrapeData.links) && (scrapeData.links as string[]).length > 0 },
    { id: "json", label: "JSON", available: true },
  ];
  const availableTabs = tabs.filter(t => t.available);
  const [activeTab, setActiveTab] = useState(availableTabs[0]?.id || "json");
  const { copied, copy } = useCopy();

  const getRawContent = () => {
    if (activeTab === "markdown") return scrapeData.markdown as string;
    if (activeTab === "html") return scrapeData.html as string;
    if (activeTab === "raw_html") return scrapeData.raw_html as string;
    if (activeTab === "links") return (scrapeData.links as string[]).join("\n");
    return rawJson;
  };

  // Metadata bar
  const meta = scrapeData.metadata as Record<string, unknown> | undefined;
  const title = meta?.title as string | undefined;
  const wordCount = meta?.word_count as number | undefined;
  const statusCode = meta?.status_code as number | undefined;

  return (
    <div>
      {/* Metadata bar */}
      {meta && (
        <div className="flex items-center gap-4 px-5 py-2.5 border-b border-foreground/10 text-[10px] text-foreground/40">
          {title && <span className="truncate max-w-[300px]">{title}</span>}
          {statusCode && <span className={statusCode === 200 ? "text-emerald-400" : "text-red-400"}>{statusCode}</span>}
          {wordCount != null && <span>{wordCount.toLocaleString()} words</span>}
        </div>
      )}

      {/* Tab bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-foreground/15">
        <div className="relative flex items-center bg-foreground/[0.02] border border-foreground/[0.08] rounded-full p-[3px] gap-0.5">
          {availableTabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="relative z-10 px-4 py-1.5 text-[11px] tracking-[0.04em] cursor-pointer rounded-full transition-colors">
                {isActive && (
                  <motion.div layoutId="response-tab-pill" className="absolute inset-0 rounded-full bg-foreground/[0.08]"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }} />
                )}
                <span className={`relative z-10 ${isActive ? "text-foreground" : "text-foreground/35"}`}>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <button onClick={() => copy(getRawContent(), "tab")} className="flex items-center gap-1 text-[10px] text-foreground/40 hover:text-foreground/70 cursor-pointer">
          {copied === "tab" ? <><Check className="w-3 h-3 text-foreground" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
        </button>
      </div>

      {/* Content */}
      <div className="max-h-[600px] overflow-auto">
        {activeTab === "markdown" && <MarkdownView content={scrapeData.markdown as string} />}
        {activeTab === "html" && <HtmlCodeView content={scrapeData.html as string} />}
        {activeTab === "raw_html" && <HtmlCodeView content={scrapeData.raw_html as string} />}
        {activeTab === "links" && <LinksView links={scrapeData.links as string[]} />}
        {activeTab === "json" && <JsonView json={rawJson} />}
        {activeTab === "screenshot" && (
          <div className="p-5 flex justify-center bg-foreground/[0.02]">
            <img src={`data:image/png;base64,${scrapeData.screenshot}`} alt="Screenshot" className="max-w-full border border-foreground/10 rounded shadow-lg" />
          </div>
        )}
      </div>
    </div>
  );
}

function RecentRunsGrid({ mode, onSelectJob }: { mode: string; onSelectJob: (jobId: string, jobType: string) => void }) {
  const [jobs, setJobs] = useState<api.JobRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const typeFilter = mode.toLowerCase();
    api.getJobHistoryPaginated({ type: typeFilter, per_page: 8 })
      .then(r => setJobs((r.jobs || []).slice(0, 8)))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [mode]);

  if (loading) return (
    <div className="flex-1 border border-foreground/15 flex items-center justify-center" style={{ margin: "-0.5px" }}>
      <span className="text-[11px] text-foreground/40">Loading recent runs...</span>
    </div>
  );

  if (jobs.length === 0) return (
    <div className="flex-1 border border-foreground/15 flex items-center justify-center" style={{ margin: "-0.5px" }}>
      <span className="text-[11px] text-foreground/40">No recent {mode.toLowerCase()} runs. Start {mode.toLowerCase() === "search" ? "searching" : mode.toLowerCase() === "map" ? "mapping" : mode.toLowerCase() + "ing"}!</span>
    </div>
  );

  const cols = Math.min(jobs.length, 4);
  const rows = Math.ceil(jobs.length / cols);

  return (
    <div className="flex-1 border border-foreground/15 overflow-hidden" style={{ margin: "-0.5px" }}>
      <div className="grid h-full" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
        {jobs.map((j, i) => {
          const url = getJobUrl(j.config || {});
          let domain = "";
          try { domain = new URL(url).hostname.replace(/^www\./, ""); } catch { domain = url.slice(0, 30); }
          const favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
          const isLastCol = (i % cols) === cols - 1;
          const isLastRow = i >= jobs.length - (jobs.length % cols || cols);
          const statusText = j.status === "completed" ? "completed" : j.status === "failed" ? "failed" : j.status;
          return (
            <button key={j.id} onClick={() => onSelectJob(j.id, j.type)}
              className={`flex flex-col items-center justify-center gap-1 px-5 py-6 hover:bg-foreground/[0.03] transition-colors cursor-pointer ${!isLastCol ? "border-r border-foreground/15" : ""} ${!isLastRow ? "border-b border-foreground/15" : ""}`}>
              <img src={favicon} alt="" className="w-8 h-8 rounded-md mb-1" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              <span className="text-[14px] font-medium text-foreground/90 truncate max-w-full">{domain}</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusDot s={j.status} />
                <span className={`text-[12px] ${j.status === "completed" ? "text-foreground/70" : "text-red-400/70"}`}>{statusText}</span>
              </div>
              <span className={`text-[15px] font-semibold mt-1 ${j.status === "completed" ? "text-emerald-400" : "text-red-400"}`}>
                {j.status === "completed" ? "200" : "ERR"}
              </span>
              <span className="text-[12px] text-foreground/70 mt-0.5">
                {j.duration_seconds != null ? `${j.duration_seconds.toFixed(1)}s` : "—"}
                {j.type === "crawl" ? ` · ${j.completed_pages || 0}pg` : ""}
                {j.type === "map" ? ` · ${j.completed_pages || 0} links` : ""}
                {j.type === "search" ? ` · ${j.completed_pages || 0} res` : ""}
              </span>
              <span className="text-[11px] text-foreground/30 mt-0.5">{j.created_at ? timeAgo(j.created_at) + " ago" : ""}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ScrapeResultContainer({ loading, resultError, result, rawJson }: { loading: boolean; resultError: string; result: Record<string, unknown> | null; rawJson: string }) {
  const [expanded, setExpanded] = useState(true);
  const scrapeData = result ? ((result.data || result) as Record<string, unknown>) : null;
  const meta = scrapeData?.metadata as Record<string, unknown> | undefined;
  const title = meta?.title as string | undefined;
  const statusCode = meta?.status_code as number | undefined;
  const wordCount = meta?.word_count as number | undefined;
  const url = (scrapeData?.url || (result?.url)) as string | undefined;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border border-foreground/15" style={{ margin: "-0.5px" }}>
      {/* Collapsible header — only show when we have a result */}
      {result && !loading && (
        <div className="px-5 py-2.5 flex items-center gap-2 cursor-pointer hover:bg-foreground/[0.02] transition-colors"
          onClick={() => setExpanded(!expanded)}>
          <StatusDot s={resultError ? "failed" : "completed"} />
          <span className="text-[11px] text-foreground/70 truncate flex-1">{url || title || "Result"}</span>
          {!expanded && (
            <div className="flex items-center gap-1.5 shrink-0">
              {scrapeData?.markdown && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">MD</span>}
              {scrapeData?.html && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">HTML</span>}
              {scrapeData?.screenshot && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">IMG</span>}
              {Array.isArray(scrapeData?.links) && (scrapeData.links as unknown[]).length > 0 && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">{(scrapeData.links as unknown[]).length} links</span>}
              {wordCount != null && <span className="text-[8px] text-foreground/30">{wordCount.toLocaleString()}w</span>}
            </div>
          )}
          {statusCode && <span className={`text-[9px] shrink-0 ${statusCode === 200 ? "text-emerald-400" : "text-red-400"}`}>{statusCode}</span>}
          <button className="shrink-0 text-foreground/40 hover:text-foreground/80 p-0.5">
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      )}
      {/* Content */}
      <AnimatePresence>
        {(loading || expanded) && (
          <motion.div initial={result ? { height: 0, opacity: 0 } : false} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }} className={result && !loading ? "overflow-hidden border-t border-foreground/10" : ""}>
            {loading && <ScrapeLoader />}
            {resultError && (
              <div className="flex items-center gap-2 px-5 py-4">
                <AlertCircle className="w-4 h-4 text-red-400/60" />
                <span className="text-[12px] text-red-400/80">{resultError}</span>
              </div>
            )}
            {result && <ResponseTabs data={result} rawJson={rawJson} />}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CrawlPageLoader({ pageNum, totalPages }: { pageNum: number; totalPages: number }) {
  return (
    <div className="relative h-[120px] overflow-hidden border-t border-foreground/10">
      <div className="absolute inset-0 opacity-50"><AsciiWave /></div>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <span className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin mb-2" />
        <span className="text-[11px] text-foreground/80">Crawling page {pageNum}{totalPages > 0 ? ` of ${totalPages}` : ""}...</span>
      </div>
    </div>
  );
}

function CrawlPageContainer({ page, index, defaultExpanded }: { page: Record<string, unknown>; index: number; defaultExpanded: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const meta = page.metadata as Record<string, unknown> | undefined;
  const statusCode = meta?.status_code as number | undefined;
  const title = meta?.title as string | undefined;
  const wordCount = meta?.word_count as number | undefined;
  const pageUrl = (page.url as string) || `Page ${index + 1}`;

  // Summary chips for collapsed state
  const hasMarkdown = !!page.markdown;
  const hasHtml = !!page.html;
  const hasLinks = Array.isArray(page.links) && (page.links as string[]).length > 0;
  const linkCount = hasLinks ? (page.links as string[]).length : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
      className="border border-foreground/15" style={{ margin: "-0.5px" }}>
      {/* Page header — always visible */}
      <div className="px-5 py-2.5 flex items-center gap-2 cursor-pointer hover:bg-foreground/[0.02] transition-colors"
        onClick={() => setExpanded(!expanded)}>
        <span className="text-[9px] text-foreground/40 w-5 shrink-0">{index + 1}.</span>
        <span className="text-[11px] text-foreground/70 truncate flex-1">{pageUrl}</span>
        {/* Collapsed summary chips */}
        {!expanded && (
          <div className="flex items-center gap-1.5 shrink-0">
            {hasMarkdown && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">MD</span>}
            {hasHtml && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">HTML</span>}
            {hasLinks && <span className="text-[8px] px-1.5 py-0.5 rounded bg-foreground/5 text-foreground/40">{linkCount} links</span>}
            {wordCount != null && <span className="text-[8px] text-foreground/30">{wordCount.toLocaleString()}w</span>}
          </div>
        )}
        {title && !expanded && <span className="text-[9px] text-foreground/30 truncate max-w-[150px] hidden lg:block">{title}</span>}
        {statusCode && (
          <span className={`text-[9px] shrink-0 ${statusCode === 200 ? "text-emerald-400" : "text-red-400"}`}>{statusCode}</span>
        )}
        <button className="shrink-0 text-foreground/40 hover:text-foreground/80 p-0.5">
          {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
        </button>
      </div>
      {/* Expandable content */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }} className="overflow-hidden border-t border-foreground/10">
            <ResponseTabs data={page} rawJson={JSON.stringify(page, null, 2)} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ScrapePanel({ activeMode, onModeChange, onCreditsUsed }: { activeMode: ScrapeMode; onModeChange: (mode: ScrapeMode) => void; onCreditsUsed?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [rawJson, setRawJson] = useState("");
  const [resultError, setResultError] = useState("");
  // Progressive crawl state
  const [crawlPages, setCrawlPages] = useState<Array<Record<string, unknown>>>([]);
  const [crawlStatus, setCrawlStatus] = useState<{ completed: number; total: number; status: string }>({ completed: 0, total: 0, status: "" });
  const [isCrawling, setIsCrawling] = useState(false);
  const { copied, copy } = useCopy();
  const [selectedGridJob, setSelectedGridJob] = useState<{ id: string; type: string } | null>(null);

  const run = async (url: string, mode: ScrapeMode, config?: ScrapeConfig) => {
    if (!url || url === "https://") return;
    setLoading(true); setResult(null); setRawJson(""); setResultError("");
    setCrawlPages([]); setIsCrawling(false); setCrawlStatus({ completed: 0, total: 0, status: "" });
    setSelectedGridJob(null);
    const endpoint = ENDPOINT_MAP[mode];
    const token = getToken();
    const fmts = config?.formats ?? ["markdown"];
    try {
      let body: Record<string, unknown>;
      if (mode === "Search") {
        body = {
          query: url.replace(/^https?:\/\//i, ""), num_results: config?.numResults ?? 10,
          engine: config?.engine ?? "google", formats: fmts,
          only_main_content: config?.onlyMainContent ?? false, mobile: config?.mobile ?? false,
        };
      } else if (mode === "Crawl") {
        body = {
          url, max_depth: config?.maxDepth ?? 3, max_pages: config?.maxPages ?? 100,
          concurrency: config?.concurrency ?? 3, crawl_strategy: config?.crawlStrategy ?? "bfs",
          allow_external_links: config?.allowExternalLinks ?? false,
          respect_robots_txt: config?.respectRobotsTxt ?? true,
          ...(config?.includePaths?.length ? { include_paths: config.includePaths } : {}),
          ...(config?.excludePaths?.length ? { exclude_paths: config.excludePaths } : {}),
          scrape_options: {
            formats: fmts, only_main_content: config?.onlyMainContent ?? false,
          },
        };
      } else if (mode === "Map") {
        body = {
          url, limit: config?.limit ?? 100,
          include_subdomains: config?.includeSubdomains ?? true,
          use_sitemap: config?.useSitemap ?? true,
          ...(config?.searchFilter ? { search: config.searchFilter } : {}),
        };
      } else {
        body = {
          url, formats: fmts, only_main_content: config?.onlyMainContent ?? false,
          mobile: config?.mobile ?? false, wait_for: config?.waitFor ?? 0,
          timeout: config?.timeout ?? 30000,
          ...(config?.cssSelector ? { css_selector: config.cssSelector } : {}),
          ...(config?.excludeTags?.length ? { exclude_tags: config.excludeTags } : {}),
          ...(config?.includeTags?.length ? { include_tags: config.includeTags } : {}),
        };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.detail || `Error ${res.status}`); }
      let json = await res.json();

      // For async jobs (map, crawl, search): poll the status endpoint until completed
      if (json.job_id && (mode === "Map" || mode === "Crawl" || mode === "Search")) {
        const statusEndpoint = `${endpoint}/${json.job_id}`;
        // Map/Search can take 10+ min for large sites, Crawl up to 60 min
        const maxAttempts = mode === "Crawl" ? 1800 : 600; // crawl: 60min, map/search: 20min
        const isProgressiveMode = mode === "Crawl" || mode === "Search";
        if (isProgressiveMode) { setIsCrawling(true); setLoading(false); }

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          await new Promise(r => setTimeout(r, 2000));
          const statusRes = await fetch(statusEndpoint, {
            headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
            credentials: "include",
          });
          if (!statusRes.ok) continue;
          const statusJson = await statusRes.json();
          json = statusJson;

          // Progressive display: update pages as they come in (crawl + search)
          if (isProgressiveMode && Array.isArray(statusJson.data)) {
            setCrawlPages(statusJson.data);
            setCrawlStatus({
              completed: statusJson.completed_pages || statusJson.data.length,
              total: statusJson.total_pages || 0,
              status: statusJson.status || "running",
            });
          }

          if (statusJson.status === "completed" || statusJson.status === "failed") break;
        }
        if (isProgressiveMode) setIsCrawling(false);
      }

      setRawJson(JSON.stringify(json, null, 2));
      setResult(json);
    } catch (e: unknown) { setResultError(e instanceof Error ? e.message : "Request failed"); }
    finally { setLoading(false); setIsCrawling(false); onCreditsUsed?.(); }
  };

  const isProgressiveMode = activeMode === "Crawl" || activeMode === "Search";
  const showProgressiveCrawl = isProgressiveMode && (crawlPages.length > 0 || isCrawling);

  // Full-screen job detail — replaces everything
  if (selectedGridJob) {
    return (
      <div className="flex-1 flex flex-col">
        <JobDetailPanel jobId={selectedGridJob.id} jobType={selectedGridJob.type} onBack={() => setSelectedGridJob(null)} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Search bar */}
      <div className="border border-foreground/15 relative overflow-hidden" style={{ margin: "-0.5px" }}>
        <div className="absolute inset-0 opacity-50"><AsciiWave /></div>
        <div className="relative z-10 flex flex-col items-center justify-center px-6 py-24">
          <DataBlueSearch onSubmit={run} loading={loading} onModeChange={onModeChange} activeMode={activeMode} />
          <span className="text-[9px] text-foreground/80 mt-3">
            Endpoint: <span className="text-foreground/80">{ENDPOINT_MAP[activeMode]}</span>
          </span>
        </div>
      </div>

      {/* Progressive crawl results — each page stacked */}
      {showProgressiveCrawl && (
        <>
          {/* Crawl progress header */}
          <div className="border border-foreground/15 px-5 py-3 flex items-center justify-between" style={{ margin: "-0.5px" }}>
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div>
              <span className="text-[11px] text-foreground/80">{activeMode === "Search" ? "Search Results" : "Crawl Results"}</span>
            </div>
            <span className="text-[10px] text-foreground/80">
              {crawlStatus.completed} / {crawlStatus.total || "?"} pages
              {isCrawling && <span className="ml-2 text-foreground animate-pulse">{activeMode === "Search" ? "searching..." : "crawling..."}</span>}
              {!isCrawling && crawlStatus.status === "completed" && <span className="ml-2 text-emerald-400">complete</span>}
              {!isCrawling && crawlStatus.status === "failed" && <span className="ml-2 text-red-400">failed</span>}
            </span>
          </div>

          {/* Each crawled page as its own container */}
          {crawlPages.map((page, i) => (
            <CrawlPageContainer key={i} page={page} index={i} defaultExpanded={i === crawlPages.length - 1} />
          ))}

          {/* Loading animation for next page */}
          {isCrawling && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border border-foreground/15" style={{ margin: "-0.5px" }}>
              <CrawlPageLoader pageNum={crawlPages.length + 1} totalPages={crawlStatus.total} />
            </motion.div>
          )}
        </>
      )}

      {/* Standard response panel (for non-crawl or final result) */}
      {!showProgressiveCrawl && (loading || result || resultError) && (
        <ScrapeResultContainer loading={loading} resultError={resultError} result={result} rawJson={rawJson} />
      )}

      {/* Recent runs grid */}
      <RecentRunsGrid mode={activeMode} onSelectJob={(id, type) => setSelectedGridJob({ id, type })} />
    </div>
  );
}

/* ── Settings Panel ── */
const PROVIDERS = [
  { id: "openai", name: "OpenAI", placeholder: "sk-...", defaultModel: "gpt-4o-mini" },
  { id: "anthropic", name: "Anthropic", placeholder: "sk-ant-...", defaultModel: "claude-sonnet-4-20250514" },
  { id: "openrouter", name: "OpenRouter", placeholder: "sk-or-v1-...", defaultModel: "deepseek/deepseek-r1-0528:free" },
  { id: "groq", name: "Groq", placeholder: "gsk_...", defaultModel: "llama-3.1-70b-versatile" },
  { id: "together", name: "Together AI", placeholder: "...", defaultModel: "meta-llama/Llama-3.1-70B-Instruct-Turbo" },
  { id: "mistral", name: "Mistral", placeholder: "...", defaultModel: "mistral-large-latest" },
  { id: "deepseek", name: "DeepSeek", placeholder: "sk-...", defaultModel: "deepseek-chat" },
  { id: "fireworks", name: "Fireworks", placeholder: "...", defaultModel: "accounts/fireworks/models/llama-v3p1-70b-instruct" },
  { id: "cohere", name: "Cohere", placeholder: "...", defaultModel: "command-r-plus" },
  { id: "ollama", name: "Ollama (Local)", placeholder: "not needed", defaultModel: "llama3.1" },
];

function SettingsPanel() {
  const [llmKeys, setLlmKeys] = useState<Array<{ id: string; provider: string; key_preview: string; model?: string; is_default: boolean; created_at?: string }>>([]);
  const [selectedProvider, setSelectedProvider] = useState("openai");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem("wh_theme") as "light" | "dark" | "system") || "dark";
  });

  const [webhookUrl, setWebhookUrl] = useState(() => typeof window !== "undefined" ? localStorage.getItem("wh_default_webhook_url") || "" : "");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [webhookSaved, setWebhookSaved] = useState(false);

  // Proxy state removed — handled automatically by the platform

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPlan, setUserPlan] = useState("");
  const [userRole, setUserRole] = useState("");
  const [quota, setQuota] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api.getMe().then((u) => { setUserName(u.name || ""); setUserEmail(u.email || ""); setUserPlan(u.plan || "free"); setUserRole(u.role || "user"); }).catch(() => {});
    api.listLlmKeys().then((r) => setLlmKeys(r.keys)).catch(() => {});
    api.getQuota().then((q) => setQuota(q as Record<string, unknown>)).catch(() => {});
  }, []);

  const applyTheme = (t: "light" | "dark" | "system") => {
    const root = document.documentElement;
    if (t === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", prefersDark);
      root.classList.toggle("light", !prefersDark);
    } else {
      root.classList.toggle("dark", t === "dark");
      root.classList.toggle("light", t === "light");
    }
  };

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    localStorage.setItem("wh_theme", newTheme);
    applyTheme(newTheme);
  };

  const handleSaveKey = async () => {
    if (!apiKeyInput) return;
    setSaveLoading(true); setSaveError(""); setSaveSuccess(false);
    try {
      await api.saveLlmKey({ provider: selectedProvider, api_key: apiKeyInput, model: modelInput || undefined, is_default: isDefault });
      setApiKeyInput(""); setModelInput(""); setSaveSuccess(true);
      api.listLlmKeys().then((r) => setLlmKeys(r.keys)).catch(() => {});
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e: unknown) { setSaveError(e instanceof Error ? e.message : "Failed to save"); }
    finally { setSaveLoading(false); }
  };

  const handleDeleteKey = async (id: string) => {
    try { await api.deleteLlmKey(id); api.listLlmKeys().then((r) => setLlmKeys(r.keys)).catch(() => {}); showToast("LLM key deleted") } catch (err: any) { showToast(err?.message || "Couldn't delete LLM key") }
  };


  const currentProvider = PROVIDERS.find(p => p.id === selectedProvider)!;
  const m = { margin: "-0.5px" } as const;

  // Parse quota for display
  const ops = quota?.operations as Record<string, { limit: number; used: number; remaining: number; unlimited: boolean }> | undefined;
  const scrapeOps = ops?.scrape;
  const creditsUnlimited = scrapeOps?.unlimited ?? true;
  const creditsUsed = scrapeOps?.used ?? 0;
  const creditsLimit = scrapeOps?.limit ?? 0;
  const creditsPct = creditsUnlimited ? 100 : (creditsLimit > 0 ? (creditsUsed / creditsLimit) * 100 : 0);

  return (
    <div className="flex-1 flex flex-col" style={{ margin: "-0.5px" }}>
      {/* ── Account + Plan Banner ── */}
      <div className="border border-foreground/15" style={m}>
        <div className="px-6 py-5 flex items-center gap-6">
          {/* Avatar */}
          <div className="w-14 h-14 rounded-full bg-foreground/10 border-2 border-foreground/20 flex items-center justify-center shrink-0">
            <span className="text-[18px] font-semibold text-foreground">{(userName?.[0] || userEmail?.[0] || "U").toUpperCase()}</span>
          </div>
          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              {userName && <span className="text-[15px] font-medium truncate">{userName}</span>}
              {userRole && <span className="text-[9px] uppercase px-2 py-0.5 rounded-md bg-foreground/[0.05] text-foreground/40 tracking-[0.08em]">{userRole}</span>}
              <span className="text-[10px] uppercase px-2 py-0.5 rounded-md bg-foreground/10 text-foreground tracking-[0.08em] font-medium">{userPlan || "Free"}</span>
            </div>
            {userEmail && <div className="text-[12px] text-foreground/40 font-mono truncate">{userEmail}</div>}
          </div>
          {/* Credits bar */}
          <div className="w-[200px] shrink-0 hidden lg:block">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-foreground/40">Credits</span>
              <span className="text-[10px] text-foreground/80 font-mono">{creditsUnlimited ? "Unlimited" : `${creditsUsed} / ${creditsLimit}`}</span>
            </div>
            <div className="h-[4px] bg-foreground/[0.06] rounded-full overflow-hidden">
              <div className="h-full bg-foreground rounded-full transition-all duration-700" style={{ width: `${creditsPct}%` }} />
            </div>
          </div>
          {/* Actions */}
          <div className="flex gap-2 shrink-0">
            <button onClick={() => window.location.href = "/billing"}
              className="px-4 py-2 text-[10px] rounded-md border border-foreground/15 text-foreground/70 hover:text-foreground hover:border-foreground/25 cursor-pointer transition-all">
              <CreditCard className="w-3 h-3 inline mr-1.5" />Billing
            </button>
            <button onClick={() => { localStorage.removeItem("wh_token"); document.cookie = "wh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"; document.cookie = "wh_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"; window.location.href = "/auth/login"; }}
              className="px-4 py-2 text-[10px] rounded-md border border-foreground/15 text-foreground/70 hover:text-red-400 hover:border-red-400/30 cursor-pointer transition-all">
              <LogOut className="w-3 h-3 inline mr-1.5" />Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Grid: LLM Keys + Right Column ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 border border-foreground/15" style={m}>

        {/* LLM Keys */}
        <div className="border-r border-foreground/15 flex flex-col">
          <div className="px-6 py-4 border-b border-foreground/15 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">LLM Keys</span>
            <span className="text-[9px] text-foreground/30 font-mono">AES-256 · {llmKeys.length} saved</span>
          </div>
          <div className="px-6 py-5 space-y-4">
            {/* Provider selector */}
            <div>
              <label className="text-[11px] text-foreground/70 uppercase tracking-[0.1em] block mb-3">Provider</label>
              <div className="flex bg-foreground/[0.04] rounded-md p-0.5 flex-wrap">
                {PROVIDERS.map(p => (
                  <button key={p.id} onClick={() => { setSelectedProvider(p.id); setModelInput(p.defaultModel); }}
                    className={`px-3 py-2 text-[10px] cursor-pointer transition-all rounded-md ${selectedProvider === p.id ? "bg-foreground text-background shadow-sm" : "text-foreground/70 hover:text-foreground/70"}`}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            {/* Key input */}
            <div>
              <label className="text-[11px] text-foreground/80 block mb-1.5">API Key</label>
              <input type="password" placeholder={currentProvider.placeholder} value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)}
                className="w-full px-4 py-3 text-[12px] font-mono text-foreground placeholder-foreground/40 bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/30 transition-colors" />
            </div>
            {/* Model input */}
            <div>
              <label className="text-[11px] text-foreground/80 block mb-1.5">Model</label>
              <input placeholder={currentProvider.defaultModel} value={modelInput} onChange={e => setModelInput(e.target.value)}
                className="w-full px-4 py-3 text-[12px] font-mono text-foreground placeholder-foreground/40 bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/25 transition-colors" />
            </div>
            {/* Default toggle + Save */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-foreground/70">Set as default</span>
                <button onClick={() => setIsDefault(!isDefault)} className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${isDefault ? "bg-foreground" : "bg-foreground/15"}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform shadow-sm ${isDefault ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
              <button onClick={handleSaveKey} disabled={saveLoading || !apiKeyInput}
                className="flex items-center gap-2 px-5 py-2.5 text-[11px] bg-foreground text-background rounded-md hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-30">
                <Plus className="w-3.5 h-3.5" />{saveLoading ? "Saving..." : "Save Key"}
              </button>
            </div>
            <AnimatePresence>
              {saveError && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-red-400">{saveError}</motion.div>}
              {saveSuccess && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[11px] text-foreground">Key saved successfully</motion.div>}
            </AnimatePresence>
          </div>
          {/* Saved keys */}
          {llmKeys.length > 0 && (
            <div className="border-t border-foreground/10 flex-1">
              <div className="px-6 py-3">
                <span className="text-[10px] text-foreground/30 uppercase tracking-[0.1em]">Saved Keys</span>
              </div>
              {llmKeys.map(k => (
                <div key={k.id} className="flex items-center gap-3 px-6 py-3 border-t border-foreground/[0.06] hover:bg-foreground/[0.02] transition-colors group">
                  <Key className="w-3.5 h-3.5 text-foreground/70 shrink-0" />
                  <span className="text-[12px] font-medium capitalize">{k.provider}</span>
                  <code className="text-[10px] text-foreground/30 font-mono">{k.key_preview}</code>
                  {k.is_default && <span className="text-[8px] px-1.5 py-0.5 rounded-md text-foreground bg-foreground/10">DEFAULT</span>}
                  <span className="flex-1" />
                  <button onClick={() => handleDeleteKey(k.id)} className="text-foreground/15 hover:text-red-400 cursor-pointer opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Webhook + Appearance stacked */}
        <div className="flex flex-col">
          {/* Webhook */}
          <div className="flex-1 flex flex-col">
            <div className="px-6 py-4 border-b border-foreground/15">
              <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Webhook</span>
            </div>
            <div className="px-6 py-5 space-y-4 flex-1">
              <span className="text-[11px] text-foreground/30">Auto-applied to new scrape/crawl jobs. Secret is re-entered each session.</span>
              <div>
                <label className="text-[11px] text-foreground/80 block mb-1.5">Endpoint URL</label>
                <input placeholder="https://your-server.com/webhook" value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)}
                  className="w-full px-4 py-3 text-[12px] font-mono text-foreground placeholder-foreground/40 bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/30 transition-colors" />
              </div>
              <div>
                <label className="text-[11px] text-foreground/80 block mb-1.5">HMAC Secret <span className="text-foreground/20">(optional)</span></label>
                <input type="password" placeholder="sk_webhook_..." value={webhookSecret} onChange={e => setWebhookSecret(e.target.value)}
                  className="w-full px-4 py-3 text-[12px] font-mono text-foreground placeholder-foreground/40 bg-foreground/[0.03] border border-foreground/10 rounded-md outline-none focus:border-foreground/25 transition-colors" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => { localStorage.setItem("wh_default_webhook_url", webhookUrl); setWebhookSaved(true); setTimeout(() => setWebhookSaved(false), 2000); }}
                  className="px-5 py-2.5 text-[11px] bg-foreground text-background rounded-md hover:opacity-90 transition-opacity cursor-pointer">Save Webhook</button>
                {webhookUrl && (
                  <button onClick={() => { setWebhookUrl(""); setWebhookSecret(""); localStorage.removeItem("wh_default_webhook_url"); }}
                    className="px-4 py-2.5 text-[11px] rounded-md border border-foreground/15 text-foreground/70 hover:text-foreground hover:border-foreground/25 cursor-pointer transition-all">Clear</button>
                )}
              </div>
              <AnimatePresence>
                {webhookSaved && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[11px] text-foreground">Webhook saved</motion.div>}
              </AnimatePresence>
            </div>
          </div>

          {/* Appearance */}
          <div className="border-t border-foreground/15">
            <div className="px-6 py-4 border-b border-foreground/15">
              <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Appearance</span>
            </div>
            <div className="px-6 py-5">
              <label className="text-[11px] text-foreground/80 block mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: "dark" as const, icon: Moon, label: "Dark", desc: "Easy on the eyes" },
                  { id: "light" as const, icon: Sun, label: "Light", desc: "Bright workspace" },
                  { id: "system" as const, icon: Monitor, label: "System", desc: "Match OS setting" },
                ] as const).map(t => {
                  const Icon = t.icon;
                  return (
                    <button key={t.id} onClick={() => handleThemeChange(t.id)}
                      className={`flex flex-col items-center gap-2 py-4 px-3 rounded-md cursor-pointer transition-all ${theme === t.id ? "bg-foreground/10 border border-foreground/30" : "bg-foreground/[0.03] border border-foreground/10 hover:border-foreground/20"}`}>
                      <Icon className={`w-5 h-5 ${theme === t.id ? "text-foreground" : "text-foreground/40"}`} />
                      <span className={`text-[11px] font-medium ${theme === t.id ? "text-foreground" : "text-foreground/80"}`}>{t.label}</span>
                      <span className="text-[9px] text-foreground/70">{t.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type LinkItem = { url: string; text?: string | null; title?: string; nofollow?: boolean; new_tab?: boolean };
type LinksDetailType = { total?: number; internal?: { count?: number; links?: LinkItem[] }; external?: { count?: number; links?: LinkItem[] } };

function LinksTabContent({ links, linksDetail }: { links: string[]; linksDetail?: LinksDetailType }) {
  const [filter, setFilter] = useState<"all" | "internal" | "external">("all");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  const internalLinks = (linksDetail?.internal?.links || []).map(l => ({ ...l, _type: "internal" as const }));
  const externalLinks = (linksDetail?.external?.links || []).map(l => ({ ...l, _type: "external" as const }));
  const hasDetail = internalLinks.length > 0 || externalLinks.length > 0;

  // Build unified list
  const allLinks = hasDetail
    ? [...internalLinks, ...externalLinks]
    : links.map(url => ({ url, text: null, _type: "unknown" as const }));

  const totalCount = linksDetail?.total || links.length;
  const internalCount = linksDetail?.internal?.count || internalLinks.length;
  const externalCount = linksDetail?.external?.count || externalLinks.length;

  // Apply filters
  const filtered = allLinks
    .filter(l => filter === "all" || l._type === filter)
    .filter(l => {
      if (!search) return true;
      const q = search.toLowerCase();
      return l.url.toLowerCase().includes(q) || (l.text && l.text.toLowerCase().includes(q));
    });

  const copyAll = () => {
    const urls = filtered.map(l => l.url).join("\n");
    navigator.clipboard.writeText(urls).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Stats bar */}
      <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-foreground/80">Total: <span className="text-foreground/90 font-medium">{totalCount}</span></span>
          {hasDetail && <>
            <span className="text-[10px] text-foreground/80">Internal: <span className="text-emerald-400 font-medium">{internalCount}</span></span>
            <span className="text-[10px] text-foreground/80">External: <span className="text-blue-400 font-medium">{externalCount}</span></span>
          </>}
        </div>
        <button onClick={copyAll} className="text-[10px] text-foreground/80 hover:text-foreground/80 flex items-center gap-1 cursor-pointer">
          {copied ? <><Check className="w-3 h-3 text-emerald-400" /> Copied</> : <><Copy className="w-3 h-3" /> Copy All</>}
        </button>
      </div>

      {/* Filter tabs + search */}
      <div className="px-5 py-2 border-b border-foreground/15 flex items-center gap-2">
        {hasDetail && ["all", "internal", "external"].map(f => (
          <button key={f} onClick={() => setFilter(f as typeof filter)}
            className={`text-[10px] px-2.5 py-1 rounded cursor-pointer capitalize ${filter === f ? "bg-foreground/10 text-foreground" : "text-foreground/70 hover:text-foreground/70"}`}>
            {f}
          </button>
        ))}
        <div className="flex-1" />
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-foreground/40" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter links..."
            className="text-[10px] bg-transparent border border-foreground/15 rounded pl-6 pr-2 py-1 text-foreground/80 w-[160px] outline-none focus:border-foreground/30" />
        </div>
      </div>

      {/* Link rows */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-5 py-8 text-center"><span className="text-[11px] text-foreground/40">No links match</span></div>
        ) : filtered.map((l, i) => (
          <div key={i} className="px-5 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
            <div className="flex items-center gap-2 mb-1">
              {hasDetail && l._type !== "unknown" && (
                <span className={`text-[8px] font-medium px-1.5 py-0.5 rounded uppercase ${l._type === "internal" ? "text-emerald-400 bg-emerald-400/10" : "text-blue-400 bg-blue-400/10"}`}>
                  {l._type === "internal" ? "INT" : "EXT"}
                </span>
              )}
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-foreground hover:text-[#3b82f6] break-all flex-1">{l.url}</a>
              {"nofollow" in l && l.nofollow && <span className="text-[8px] px-1.5 py-0.5 rounded text-amber-400 bg-amber-400/10">nofollow</span>}
              {"new_tab" in l && l.new_tab && <span className="text-[8px] px-1.5 py-0.5 rounded text-purple-400 bg-purple-400/10">new tab</span>}
            </div>
            {l.text && <span className="text-[10px] text-foreground/70 ml-[42px] block truncate">&quot;{l.text}&quot;</span>}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-2 border-t border-foreground/15">
        <span className="text-[9px] text-foreground/40">Showing {filtered.length} of {totalCount} links</span>
      </div>
    </div>
  );
}

function JobDetailPanel({ jobId, jobType, onBack }: { jobId: string; jobType?: string; onBack: () => void }) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"markdown" | "html" | "json" | "links" | "screenshots">("markdown");
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getJobDetail(jobId, jobType).then(r => { setDetail(r as Record<string, unknown>); setActivePageIdx(0); }).catch(() => {}).finally(() => setLoading(false));
  }, [jobId, jobType]);

  if (loading) return <div className="flex-1 flex items-center justify-center"><span className="text-[11px] text-foreground/80">Loading job details...</span></div>;
  if (!detail) return <div className="flex-1 flex items-center justify-center"><span className="text-[11px] text-red-400/80">Failed to load job</span></div>;

  const status = (detail.status as string) || "completed";
  // Detect map responses: have root-level `links` array of objects but no markdown/html/data
  const isMapResponse = Array.isArray(detail.links) && !detail.markdown && !detail.html && !detail.data;
  // Handle both wrapped {data: [...]} and flat {markdown, html, ...} responses
  const rawPages = detail.data as Array<Record<string, unknown>> | undefined;
  const pages = isMapResponse
    ? []  // map responses don't have pages
    : rawPages && rawPages.length > 0
      ? rawPages
      : detail.markdown || detail.html
        ? [detail as Record<string, unknown>]
        : [];
  const config = (detail.config as Record<string, unknown>) || detail;
  const activePage = pages[activePageIdx] || {};
  const md = (activePage.markdown as string) || "";
  const html = (activePage.html as string) || "";
  // For map: links are at root level as [{url, title, description}] objects
  const rawLinks = isMapResponse ? (detail.links as Array<Record<string, unknown>>) : activePage.links;
  const links = Array.isArray(rawLinks) ? rawLinks : [];
  const linksDetail = (activePage.links_detail || detail.links_detail) as { total?: number; internal?: { count?: number; links?: Array<{ url: string; text?: string | null; title?: string; nofollow?: boolean; new_tab?: boolean }> }; external?: { count?: number; links?: Array<{ url: string; text?: string | null; title?: string; nofollow?: boolean; new_tab?: boolean }> } } | undefined;
  const screenshot = (activePage.screenshot as string) || "";
  const error = (detail.error as string) || "";
  const hasLinksDetail = !!(linksDetail && (linksDetail.internal?.links?.length || linksDetail.external?.links?.length));

  // Clean JSON for display — replace huge values with placeholders
  const cleanJsonForDisplay = (obj: Record<string, unknown>) => {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === "screenshot" && typeof v === "string" && v.length > 200) {
        cleaned[k] = `[base64 image, ${(v.length / 1024).toFixed(0)}KB]`;
      } else if (k === "html" && typeof v === "string" && v.length > 500) {
        cleaned[k] = v.slice(0, 500) + `... [${(v.length / 1024).toFixed(0)}KB total]`;
      } else if (k === "raw_html" && typeof v === "string" && v.length > 500) {
        cleaned[k] = v.slice(0, 500) + `... [${(v.length / 1024).toFixed(0)}KB total]`;
      } else if (k === "markdown" && typeof v === "string" && v.length > 1000) {
        cleaned[k] = v.slice(0, 1000) + `... [${(v.length / 1024).toFixed(0)}KB total]`;
      } else {
        cleaned[k] = v;
      }
    }
    return cleaned;
  };

  const tabs = [
    { id: "markdown" as const, label: "Markdown", show: !!md },
    { id: "html" as const, label: "HTML", show: !!html },
    { id: "json" as const, label: "JSON", show: true },
    { id: "links" as const, label: `Links (${linksDetail?.total || links.length})`, show: links.length > 0 || hasLinksDetail },
    { id: "screenshots" as const, label: "Screenshot", show: !!screenshot },
  ].filter(t => t.show);

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-foreground/15">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack} className="text-foreground/80 hover:text-foreground/80 cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
          <StatusDot s={status} />
          <span className="text-[13px] font-medium text-foreground/90 truncate">{(detail.url as string) || (activePage.url as string) || getJobUrl(config)}</span>
          <span className={`text-[9px] px-1.5 py-0.5 rounded-sm uppercase ${status === "completed" ? "text-green-400 bg-green-400/10" : status === "failed" ? "text-red-400 bg-red-400/10" : "text-blue-400 bg-blue-400/10"}`}>{status}</span>
          {status === "completed" && (
            <JobDownloadMenu job={{ id: jobId, type: (detail.type as string) || jobType || "scrape", status, config: config as Record<string, unknown>, created_at: detail.created_at as string, completed_pages: detail.completed_pages as number, total_pages: detail.total_pages as number, duration_seconds: detail.duration_seconds as number, error: detail.error as string }} />
          )}
          <span className="ml-auto text-[9px] text-foreground/30 font-mono">{jobId.slice(0, 8)}</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-foreground/80">
          <span>Type: <span className="text-foreground/80 uppercase">{cleanType((detail.type as string) || (config.type as string) || "scrape")}</span></span>
          <span>Pages: <span className="text-foreground/80">{detail.completed_pages as number || 0}/{detail.total_pages as number || 0}</span></span>
          {detail.duration_seconds && <span>Duration: <span className="text-foreground/80">{(detail.duration_seconds as number).toFixed(1)}s</span></span>}
          {detail.created_at && <span>Created: <span className="text-foreground/80">{timeAgo(detail.created_at as string)}</span></span>}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-5 py-3 bg-red-500/[0.05] border-b border-red-500/10">
          <span className="text-[11px] text-red-400/80">{error}</span>
        </div>
      )}

      {/* Page selector (for multi-page results) */}
      {pages.length > 1 && (
        <div className="px-5 py-2 border-b border-foreground/15 flex items-center gap-2 overflow-x-auto">
          <span className="text-[9px] text-foreground/80 shrink-0">Page:</span>
          {pages.map((p, i) => (
            <button key={i} onClick={() => setActivePageIdx(i)}
              className={`text-[10px] px-2 py-0.5 rounded cursor-pointer shrink-0 ${i === activePageIdx ? "bg-foreground/20 text-foreground" : "text-foreground/80 hover:text-foreground/80"}`}>
              {i + 1}. {((p.url as string) || "").replace(/^https?:\/\//, "").slice(0, 30)}
            </button>
          ))}
        </div>
      )}

      {/* Tabs + Copy */}
      <div className="px-5 py-2 border-b border-foreground/15 flex items-center gap-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`text-[10px] px-3 py-1.5 rounded cursor-pointer ${activeTab === t.id ? "bg-foreground/10 text-foreground" : "text-foreground/80 hover:text-foreground/80"}`}>
            {t.label}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={() => {
          let content = "";
          if (activeTab === "markdown") content = md;
          else if (activeTab === "html") content = html;
          else if (activeTab === "links") content = (links as Array<string | Record<string, unknown>>).map(l => typeof l === "string" ? l : (l as Record<string, unknown>).url as string).join("\n");
          else if (activeTab === "json") content = JSON.stringify(isMapResponse ? detail : activePage, null, 2);
          else if (activeTab === "screenshots") content = screenshot;
          navigator.clipboard.writeText(content);
          setCopied(true); setTimeout(() => setCopied(false), 2000);
        }} className="flex items-center gap-1 text-[10px] text-foreground/40 hover:text-foreground/70 cursor-pointer">
          {copied ? <><Check className="w-3 h-3 text-emerald-400" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "markdown" && (
          <pre className="px-5 py-4 text-[11px] text-foreground/80 whitespace-pre-wrap break-words font-mono leading-relaxed">
            {md || <span className="text-foreground/40 italic">No markdown content</span>}
          </pre>
        )}
        {activeTab === "html" && (
          <pre className="px-5 py-4 text-[11px] text-foreground/80 whitespace-pre-wrap break-words font-mono leading-relaxed">
            {html || <span className="text-foreground/40 italic">No HTML content</span>}
          </pre>
        )}
        {activeTab === "json" && (
          <pre className="px-5 py-4 text-[11px] text-foreground/80 whitespace-pre-wrap break-words font-mono leading-relaxed">
            {JSON.stringify(cleanJsonForDisplay(isMapResponse ? detail : activePage), null, 2)}
          </pre>
        )}
        {activeTab === "links" && (
          isMapResponse
            ? <LinksView links={links as Array<string | Record<string, unknown>>} />
            : <LinksTabContent links={links as string[]} linksDetail={linksDetail} />
        )}
        {activeTab === "screenshots" && screenshot && (
          <div className="px-5 py-4">
            <img src={screenshot.startsWith("data:") ? screenshot : `data:image/png;base64,${screenshot}`} alt="Screenshot" className="max-w-full rounded border border-foreground/15" />
          </div>
        )}
      </div>
    </div>
  );
}

type DlFmt = "zip" | "json" | "csv" | "jsonl" | "trainpack";
async function dlJob(job: api.JobRecord, fmt: DlFmt) {
  if (job.type === "scrape") await api.api.downloadScrapeExport(job.id, fmt as "zip" | "json" | "csv" | "jsonl" | "trainpack");
  else if (job.type === "crawl") await api.api.downloadCrawlExport(job.id, fmt as "zip" | "json" | "csv" | "jsonl" | "trainpack");
  else if (job.type === "search") await api.api.downloadSearchExport(job.id, fmt as "zip" | "json" | "csv" | "jsonl");
  else if (job.type === "map") await api.api.downloadMapExport(job.id, fmt as "json" | "csv" | "jsonl");
}
function JobDownloadMenu({ job }: { job: api.JobRecord }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  // trainpack only for scrape/crawl (not map/search which lack markdown content)
  const fmts: DlFmt[] = job.type === "map"
    ? ["json", "jsonl", "csv"]
    : job.type === "search"
    ? ["zip", "json", "jsonl", "csv"]
    : ["zip", "json", "jsonl", "csv", "trainpack"];
  const handle = async (fmt: DlFmt, e: React.MouseEvent) => {
    e.stopPropagation(); setOpen(false); setBusy(true);
    try { await dlJob(job, fmt); } finally { setBusy(false); }
  };
  return (
    <div ref={ref} className="relative shrink-0" onClick={e => e.stopPropagation()}>
      <button onClick={e => { e.stopPropagation(); setOpen(!open); }} disabled={busy}
        className="flex items-center gap-0.5 p-1 text-foreground/80 hover:text-foreground transition-colors cursor-pointer disabled:opacity-40" title="Download">
        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
        <ChevronDown className="w-2.5 h-2.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 min-w-[88px] border border-foreground/15 bg-black shadow-xl shadow-black/30 z-50 py-1">
          {fmts.map(fmt => (
            <button key={fmt} onClick={e => handle(fmt, e)}
              className={`w-full text-left px-3 py-1.5 text-[10px] uppercase tracking-wider text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer${fmt === "trainpack" ? " border-t border-foreground/10 mt-0.5 pt-2" : ""}`}>
              {fmt === "trainpack" ? "🤖 trainpack" : fmt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AllJobsPanel({ onBack }: { onBack: () => void }) {
  const [allJobs, setAllJobs] = useState<api.JobRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedJobType, setSelectedJobType] = useState<string>("");
  const perPage = 25;

  const load = useCallback(async (p: number, type: string, status: string) => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page: p, per_page: perPage };
      if (type !== "all") params.type = type;
      if (status !== "all") params.status = status;
      const r = await api.getJobHistoryPaginated(params as { page?: number; per_page?: number; type?: string; status?: string });
      setAllJobs(r.jobs || []);
      setTotalPages(r.total_pages || 1);
    } catch { setAllJobs([]); }
    setLoading(false);
  }, []);

  useEffect(() => { load(page, filter, statusFilter); }, [page, filter, statusFilter, load]);

  if (selectedJobId) {
    return <JobDetailPanel jobId={selectedJobId} jobType={selectedJobType} onBack={() => setSelectedJobId(null)} />;
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-foreground/15 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-foreground/80 hover:text-foreground/80 cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
          <div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div>
          <span className="text-[13px] font-medium text-foreground/90">All Jobs</span>
        </div>
        <div className="flex items-center gap-2">
          <select value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}
            className="text-[10px] bg-transparent border border-foreground/15 rounded px-2 py-1 text-foreground/80 cursor-pointer">
            <option value="all">All Types</option>
            <option value="scrape">Scrape</option>
            <option value="crawl">Crawl</option>
            <option value="search">Search</option>
            <option value="map">Map</option>
            <option value="extract">Extract</option>
          </select>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-[10px] bg-transparent border border-foreground/15 rounded px-2 py-1 text-foreground/80 cursor-pointer">
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="running">Running</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Table Header */}
      <div className="flex items-center gap-4 px-5 py-2.5 border-b border-foreground/15">
        <div className="w-1.5" />
        <span className="text-[9px] text-foreground/80 w-[65px] shrink-0 uppercase">Type</span>
        <span className="text-[9px] text-foreground/80 flex-1">URL</span>
        <span className="text-[9px] text-foreground/80 w-[40px] text-center">Pages</span>
        <span className="text-[9px] text-foreground/80 w-[50px] text-right">Time</span>
        <span className="text-[9px] text-foreground/80 w-[50px] text-right">Ago</span>
      </div>

      {/* Job Rows */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="px-5 py-12 text-center"><span className="text-[11px] text-foreground/80">Loading...</span></div>
        ) : allJobs.length === 0 ? (
          <div className="px-5 py-12 text-center"><span className="text-[11px] text-foreground/80">No jobs found</span></div>
        ) : allJobs.map((j, i) => (
          <motion.div key={j.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.015 }}
            onClick={() => { setSelectedJobId(j.id); setSelectedJobType(j.type); }}
            className="flex items-center gap-4 px-5 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors cursor-pointer">
            <StatusDot s={j.status} />
            <span className="text-[10px] text-foreground/80 w-[65px] shrink-0 uppercase">{cleanType(j.type)}</span>
            <span className="text-[11px] text-foreground/80 flex-1 truncate">{getJobUrl(j.config || {})}</span>
            <span className="text-[10px] text-foreground/80 w-[40px] text-center">{j.completed_pages || 0}</span>
            <span className="text-[10px] text-foreground/80 w-[50px] text-right">{j.duration_seconds ? `${j.duration_seconds.toFixed(1)}s` : "—"}</span>
            <span className="text-[10px] text-foreground/80 w-[50px] text-right">{j.created_at ? timeAgo(j.created_at) : "—"}</span>
            {j.status === "completed" ? <JobDownloadMenu job={j} /> : <div className="w-[34px] shrink-0" />}
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-foreground/15 flex items-center justify-between">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
            className="text-[10px] text-foreground/80 hover:text-foreground/80 disabled:opacity-30 cursor-pointer">← Previous</button>
          <span className="text-[10px] text-foreground/80">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
            className="text-[10px] text-foreground/80 hover:text-foreground/80 disabled:opacity-30 cursor-pointer">Next →</button>
        </div>
      )}
    </div>
  );
}

function DashboardInner() {
  const router = useRouter();
  const scrapingNavs = ["scrape", "crawl", "search", "map"];

  const navFromPath = (pathname: string, search: string): string => {
    const params = new URLSearchParams(search);
    const ep = params.get("endpoint");
    if (pathname === "/scraping" && ep && scrapingNavs.includes(ep)) return ep;
    const pathMap: Record<string, string> = {
      "/overview": "overview",
      "/settings": "settings",
      "/playground": "playground",
      "/keys": "keys",
      "/billing": "billing",
      "/scraper-pool": "scraper-pool",
    };
    return pathMap[pathname] || "overview";
  };

  const [nav, _setNav] = useState(() => {
    if (typeof window === "undefined") return "overview";
    return navFromPath(window.location.pathname, window.location.search);
  });

  const setNav = useCallback((n: string) => {
    _setNav(n);
    if (scrapingNavs.includes(n)) {
      window.history.pushState(null, "", `/scraping?endpoint=${n}`);
    } else {
      const urlMap: Record<string, string> = {
        overview: "/overview",
        settings: "/settings",
        playground: "/playground",
        keys: "/keys",
        billing: "/billing",
        "scraper-pool": "/scraper-pool",
      };
      window.history.pushState(null, "", urlMap[n] || "/overview");
    }
  }, []);

  // Sync nav from URL changes (popstate / back button)
  useEffect(() => {
    const sync = () => {
      _setNav(navFromPath(window.location.pathname, window.location.search));
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const [user, setUser] = useState<api.UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isImpersonating, setIsImpersonating] = useState(false);
  const [impersonatorEmail, setImpersonatorEmail] = useState("");
  const [keys, setKeys] = useState<api.ApiKey[]>([]);
  const [quota, setQuota] = useState<api.UsageQuota | null>(null);
  const [stats, setStats] = useState<api.UsageStats | null>(null);
  const [jobs, setJobs] = useState<api.JobRecord[]>([]);
  const [newName, setNewName] = useState("");
  const [genning, setGenning] = useState(false);
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [reveal, setReveal] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { copied, copy } = useCopy();

  /* ── Load data ── */
  useEffect(() => {
    // Detect impersonation FIRST — blocks admin rights
    const impToken = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("wh_impersonate_token") : null;
    if (impToken) {
      setIsImpersonating(true);
      setIsAdmin(false); // NEVER grant admin during impersonation
    }

    api.getMe().then(u => {
      setUser(u);
      // Only set admin if NOT impersonating
      if (!impToken && u.role === "admin") setIsAdmin(true);
      // Store impersonator info if present
      if ((u as any).is_impersonated) {
        setIsImpersonating(true);
        setIsAdmin(false);
        if ((u as any).impersonator_email) setImpersonatorEmail((u as any).impersonator_email);
      }
    }).catch(() => {});

    // Cookie check — but NOT during impersonation
    if (!impToken) {
      const roleMatch = document.cookie.match(/(?:^|;\s*)wh_role=([^;]*)/);
      if (roleMatch?.[1] === "admin") setIsAdmin(true);
    }
    api.listApiKeys().then(setKeys).catch(() => {});
    api.getQuota().then(setQuota).catch(() => {});
    api.getUsageStats().then(setStats).catch(() => {});
    api.getJobHistory(10).then(r => setJobs(r.jobs)).catch(() => {});
  }, []);

  /* ── Hot-reload: central refresh + polling ── */
  const refreshCore = useCallback(() => {
    api.getMe().then(u => setUser(u)).catch(() => {});
    api.getQuota().then(setQuota).catch(() => {});
    api.getUsageStats().then(setStats).catch(() => {});
    api.getJobHistory(10).then(r => setJobs(r.jobs)).catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(refreshCore, 5000);
    return () => clearInterval(id);
  }, [refreshCore]);

  useEffect(() => {
    refreshCore();
  }, [nav, refreshCore]);

  /* ── Generate key (real API) ── */
  const gen = useCallback(async () => {
    if (!newName.trim()) return;
    setGenning(true);
    setError("");
    try {
      const created = await api.createApiKey(newName);
      setFreshKey(created.full_key);
      setNewName("");
      // Refresh key list
      const updated = await api.listApiKeys();
      setKeys(updated);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to create key");
    } finally {
      setGenning(false);
    }
  }, [newName]);

  /* ── Delete key (real API) ── */
  const delKey = useCallback(async (id: string) => {
    try {
      await api.deleteApiKey(id);
      setKeys(p => p.filter(k => k.id !== id));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to delete key");
    }
  }, []);

  /* ── Logout ── */
  const doLogout = useCallback(async () => {
    try { await api.logout() } catch (err: any) { showToast(err?.message || "Sign-out failed on server — local session cleared") }
    document.cookie = "wh_token=; max-age=0; path=/; domain=.datablue.dev";
    document.cookie = "wh_token=; max-age=0; path=/";
    document.cookie = "wh_role=; max-age=0; path=/; domain=.datablue.dev";
    document.cookie = "wh_role=; max-age=0; path=/";
    window.location.href = "/login";
  }, []);

  const stopImpersonating = useCallback(() => {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("wh_impersonate_token");
    }
    window.location.href = "/admin/users";
  }, []);

  /* ── Derived data ── */
  const creditsUsed = quota?.credits?.subscription_used ?? 0;
  const creditsLimit = quota?.credits?.subscription_limit ?? 500;
  const isUnlimited = quota?.credits?.unlimited || creditsLimit === -1;
  const creditsPct = isUnlimited ? 0 : (creditsLimit > 0 ? Math.min(100, (creditsUsed / creditsLimit) * 100) : 0);
  const planName = user?.plan_display_name || user?.plan || "Free";
  const userName = user?.name || user?.email?.split("@")[0] || "User";
  const userEmail = user?.email || "";
  const userInitial = userName.charAt(0).toUpperCase();
  const chartData = stats?.jobs_per_day?.map(d => d.count) || [];
  const totalPages = stats?.total_pages_scraped ?? 0;
  const successRate = stats?.success_rate != null ? `${Math.round(stats.success_rate)}%` : "0%";
  const avgSpeed = stats?.avg_duration_seconds != null ? `${stats.avg_duration_seconds.toFixed(1)}s` : "0s";

  const mcpConfig = `{
  "mcpServers": {
    "datablue-mcp": {
      "command": "npx",
      "args": ["-y", "datablue-mcp"],
      "env": {
        "DATABLUE_API_KEY": "${keys[0]?.key_prefix ? keys[0].key_prefix + "••••••" : "wh_your_key"}"
      }
    }
  }
}`;

  return (
    <GridWrapper>
      <GridSection noBorderTop>
        <div className="min-h-screen flex flex-col">

          {/* ═══ TOP BAR ═══ */}
          <div className="flex items-stretch h-[80px]">
            <div className="w-[30%] shrink-0 border-t border-r border-b border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center" style={{ borderRadius: "0 0 8px 0" }}>
              <a href="/" className="flex items-center gap-1 text-[28px] font-semibold tracking-[-0.03em] text-white select-none">
                <img src="/logo.png" alt="" className="object-contain" style={{ height: "34px", width: "auto" }} />
                Data<span className="text-foreground">Blue</span>
              </a>
            </div>
            <div className="flex-1 border-t border-b border-[rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden relative">
              <div className="absolute inset-0 opacity-40"><CellAnim type="grid" /></div>
              <div className="relative z-10 flex items-center gap-4">
                <CyberScramble as="span" className="text-[12px] uppercase tracking-[0.18em] text-foreground/80">Dashboard</CyberScramble>
                <div className="w-[1px] h-4 bg-white/[0.06]" />
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground animate-pulse" />
                  <span className="text-[10px] text-foreground/60">LIVE</span>
                </div>
              </div>
            </div>
            <div className="w-[30%] shrink-0 border-t border-l border-b border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center gap-5" style={{ borderRadius: "0 0 0 8px" }}>
              <ThemeToggle />
              <button onClick={doLogout} className="px-4 py-1.5 text-[11px] text-foreground/70 hover:text-foreground border border-foreground/15 hover:border-white/[0.12] transition-colors cursor-pointer">Logout</button>
            </div>
          </div>

          {/* ═══ IMPERSONATION BANNER ═══ */}
          {isImpersonating && (
            <div className="flex items-center justify-between px-5 py-2 bg-amber-500/10 border-b border-amber-500/20">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-amber-500" />
                <span className="text-[11px] text-amber-500 font-medium">
                  IMPERSONATING: {user?.name || user?.email || "user"}
                </span>
                {impersonatorEmail && (
                  <span className="text-[10px] text-amber-500/50">
                    (admin: {impersonatorEmail})
                  </span>
                )}
              </div>
              <button
                onClick={stopImpersonating}
                className="flex items-center gap-1.5 px-3 py-1 text-[10px] font-medium text-amber-500 border border-amber-500/30 hover:bg-amber-500/10 transition-colors cursor-pointer"
              >
                Stop Impersonating
              </button>
            </div>
          )}

          {/* ═══ BODY ═══ */}
          <div className="flex-1 flex">

            {/* ── SIDEBAR ── */}
            <nav className="hidden lg:flex flex-col w-[200px] shrink-0 border-r border-foreground/15">
              <div className="flex items-center gap-3 px-4 py-4 border-b border-foreground/15">
                <div className="w-8 h-8 rounded-full bg-foreground/10 border border-foreground/20 flex items-center justify-center">
                  <span className="text-[11px] font-semibold text-foreground">{userInitial}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[12px] font-medium block truncate">{userName}</span>
                  <span className="text-[9px] text-foreground/80 block truncate">{userEmail}</span>
                </div>
              </div>

              <div className="px-4 py-3 border-b border-foreground/15">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[9px] text-foreground/80 uppercase tracking-[0.1em]">Plan: {planName}</span>
                  <span className="text-[9px] text-foreground/60">{creditsPct.toFixed(0)}%</span>
                </div>
                <div className="h-[2px] bg-foreground/[0.04] rounded-full overflow-hidden">
                  <motion.div className="h-full bg-foreground" initial={{ width: 0 }} animate={{ width: `${creditsPct}%` }} transition={{ duration: 1.2, ease }} />
                </div>
                <span className="text-[8px] text-foreground/80 mt-1 block">{isUnlimited ? "Unlimited credits" : `${creditsUsed.toLocaleString()} / ${creditsLimit.toLocaleString()} credits`}</span>
              </div>

              <div className="flex-1 py-2 overflow-y-auto">
                {[
                  { group: "Main", items: [{ id: "overview", label: "Overview", icon: BarChart3 }] },
                  { group: "Scraping", items: [{ id: "scrape", label: "Scrape", icon: Globe }, { id: "crawl", label: "Crawl", icon: GitBranch }, { id: "search", label: "Search", icon: Search }, { id: "map", label: "Map", icon: Monitor }] },
                  { group: "Data APIs", items: [{ id: "scraper-pool", label: "Scraper Pool", icon: Monitor }] },
                  { group: "Account", items: [{ id: "keys", label: "API Keys", icon: Key }, { id: "billing", label: "Billing", icon: Layers }, { id: "settings", label: "Settings", icon: Settings }] },
                  ...(isAdmin ? [{ group: "Admin", items: [{ id: "admin", label: "Admin Panel", icon: Shield, badge: "ADMIN" }] }] : []),
                ].map((g, gi) => (
                  <div key={gi} className={gi > 0 ? "border-t border-foreground/10 pt-2 mt-2" : ""}>
                    <span className="px-4 text-[8px] text-foreground/80 uppercase tracking-[0.16em] block mb-1">{g.group}</span>
                    {g.items.map(item => {
                      const Icon = item.icon; const on = nav === item.id;
                      return (
                        <button key={item.id} onClick={() => {
                            if (item.id === "admin") { window.location.href = "/admin"; return; }
                            setNav(item.id);
                          }}
                          className={`w-full flex items-center gap-2.5 px-4 py-[7px] text-[12px] transition-all cursor-pointer ${on ? "text-foreground bg-foreground/[0.04]" : "text-foreground/70 hover:text-foreground/80"}`}>
                          <Icon className="w-3.5 h-3.5" /> {item.label}
                          {"badge" in item && item.badge && <span className={`ml-auto text-[7px] px-1.5 py-0.5 rounded-sm ${item.badge === "ADMIN" ? "text-red-400 bg-red-400/10" : "text-foreground bg-foreground/10"}`}>{item.badge}</span>}
                          {on && !("badge" in item && item.badge) && <div className="ml-auto w-1 h-1 rounded-full bg-foreground" />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="border-t border-foreground/10 px-4 py-3 flex flex-col gap-2">
                <a href="https://github.com/databluedev/WebHarvest/releases" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] text-foreground/80 hover:text-foreground/80 transition-colors"><Sparkles className="w-3 h-3" /> What&apos;s New</a>
                <a href="https://docs.datablue.dev" className="flex items-center gap-2 text-[10px] text-foreground/80 hover:text-foreground/80 transition-colors"><ExternalLink className="w-3 h-3" /> Docs</a>
              </div>
            </nav>

            {/* ── MAIN ── */}
            <main className="flex-1 flex flex-col overflow-y-auto">

              {/* Error banner */}
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="flex items-center gap-2 px-5 py-2 bg-red-500/[0.05] border-b border-red-500/10">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400/60" />
                      <span className="text-[11px] text-red-400/80 flex-1">{error}</span>
                      <button onClick={() => setError("")} className="text-[10px] text-red-400/50 cursor-pointer">dismiss</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Content switches based on sidebar nav */}
              {(nav === "scrape" || nav === "crawl" || nav === "search" || nav === "map") ? (
                <ScrapePanel
                  activeMode={NAV_TO_MODE[nav] || "Scrape"}
                  onModeChange={(mode) => setNav(MODE_TO_NAV[mode])}
                />
              ) : nav === "scraper-pool" ? (
                <ScraperPoolPanel onCreditsUsed={refreshCore} />
              ) : nav === "keys" ? (
                <ApiKeysPanel keys={keys} onKeysChange={setKeys} onGenKey={gen} genning={genning} newName={newName} setNewName={setNewName} freshKey={freshKey} setFreshKey={setFreshKey} error={error} setError={setError} />
              ) : nav === "billing" ? (
                <BillingPanel quota={quota} stats={stats} planName={planName} creditsUsed={creditsUsed} creditsLimit={creditsLimit} isUnlimited={isUnlimited} creditsPct={creditsPct} userPlan={user?.plan || ""} userName={user?.name || ""} userEmail={user?.email || ""} onPlanChange={refreshCore} />
              ) : nav === "settings" ? (
                <SettingsPanel />
              ) : nav === "playground" ? (
                <ScrapePanel activeMode="Scrape" onModeChange={(mode) => setNav(MODE_TO_NAV[mode])} onCreditsUsed={refreshCore} />
              ) : nav === "all-jobs" ? (
                <AllJobsPanel onBack={() => setNav("overview")} />
              ) : (
              <>
              {/* Quick Actions Bar */}
              <div className="grid grid-cols-4 border border-foreground/15" style={{ margin: "-0.5px" }}>
                {[
                  { icon: Globe, label: "Scrape", nav: "scrape" },
                  { icon: Search, label: "Search", nav: "search" },
                  { icon: Monitor, label: "Data APIs", nav: "scraper-pool" },
                  { icon: GitBranch, label: "Crawl", nav: "crawl" },
                ].map(e => {
                  const Icon = e.icon;
                  return (
                    <button key={e.label} onClick={() => setNav(e.nav)} className="flex items-center justify-center gap-2 py-3 border-r border-foreground/15 last:border-r-0 hover:bg-foreground/[0.02] transition-all cursor-pointer group">
                      <Icon className="w-4 h-4 text-foreground/80 group-hover:text-foreground transition-colors" />
                      <span className="text-[13px] text-foreground/80 group-hover:text-foreground transition-colors">{e.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Stats banner — full width */}
              <div className="grid grid-cols-4 border border-foreground/15" style={{ margin: "-0.5px" }}>
                {[
                  { l: "Pages", v: totalPages.toLocaleString() },
                  { l: "Success", v: successRate },
                  { l: "Speed", v: avgSpeed },
                  { l: "Credits", v: isUnlimited ? "Unlimited" : creditsUsed.toLocaleString() },
                ].map((s, i) => (
                  <div key={s.l} className={`px-5 py-3 ${i < 3 ? "border-r border-foreground/15" : ""}`}>
                    <span className="text-[9px] text-foreground/70 uppercase tracking-[0.1em] block">{s.l}</span>
                    <span className="text-[16px] font-semibold tracking-[-0.02em]">{s.v}</span>
                  </div>
                ))}
              </div>

              {/* Chart (left) | API Keys + Scraper Pool (right) */}
              <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] border border-foreground/15" style={{ margin: "-0.5px" }}>
                {/* Chart */}
                <div className="flex flex-col border-r border-foreground/15">
                  <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Scraped pages — Last 30 days</span>
                  </div>
                  <div className="px-5 py-4 flex-1 min-h-[180px]">
                    <Sparkline
                      data={chartData.length > 0 ? chartData : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}
                      labels={stats?.jobs_per_day?.map(d => {
                        const date = new Date(d.date);
                        return `${date.getMonth() + 1}/${date.getDate()}`;
                      })}
                    />
                  </div>
                </div>
                {/* API Keys + Scraper Pool stacked */}
                <div className="flex flex-col">
                  <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">API Keys</span>
                    <span className="text-[9px] text-foreground/80">{keys.filter(k => k.is_active).length} active</span>
                  </div>
                  <div className="flex gap-2 px-5 py-3 border-b border-foreground/10">
                    <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Name your API key…"
                      onKeyDown={e => e.key === "Enter" && keys.length < 1 && gen()}
                      className="flex-1 px-3 py-2 text-[11px] text-foreground placeholder-foreground/40 bg-transparent border border-foreground/15 outline-none focus:border-foreground/25 transition-colors" />
                    <button onClick={gen} disabled={genning || !newName.trim() || keys.length >= 1}
                      className="flex items-center gap-1.5 px-3 py-2 text-[10px] bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-15">
                      {keys.length >= 1 ? "Limit (1)" : genning ? "…" : <><Plus className="w-3 h-3" />Generate</>}
                    </button>
                  </div>
                  <AnimatePresence>
                    {freshKey && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="flex items-center gap-2 px-5 py-2 bg-foreground/[0.03] border-b border-foreground/10">
                          <code className="flex-1 text-[10px] text-foreground/80 truncate">{freshKey}</code>
                          <button onClick={() => { copy(freshKey, "f"); setFreshKey(null); }} className="text-[9px] text-foreground cursor-pointer">Copy</button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {keys.length === 0 && (
                    <div className="px-5 py-4 text-center border-b border-foreground/10">
                      <span className="text-[11px] text-foreground/40">No API keys yet. Generate one above.</span>
                    </div>
                  )}
                  {keys.map(k => (
                    <div key={k.id} className="flex items-center gap-3 px-5 py-2.5 border-b border-foreground/10 hover:bg-white/[0.01] transition-colors group">
                      <Key className="w-3 h-3 text-foreground/80 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-medium block">{k.name || "Unnamed"}</span>
                        <span className="text-[9px] text-foreground/80 truncate block">{k.key_prefix}••••</span>
                      </div>
                      <button onClick={() => delKey(k.id)} className="p-1 text-foreground/20 hover:text-red-400 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {/* Scraper Pool inline */}
                  <div className="px-5 py-3 border-t border-foreground/15 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Scraper Pool</span>
                    <span className="text-[9px] text-foreground/80">6 APIs</span>
                  </div>
                  <div className="px-5 py-3 flex-1">
                    <div className="grid grid-cols-3 gap-1.5 mb-2">
                      {["Search", "Maps", "News", "Finance", "Profile", "Tweet"].map(api => (
                        <button key={api} onClick={() => setNav("scraper-pool")} className="text-[8px] text-foreground/70 hover:text-foreground/80 py-1.5 border border-foreground/10 hover:border-foreground/15 transition-colors cursor-pointer">{api}</button>
                      ))}
                    </div>
                    <button onClick={() => setNav("scraper-pool")} className="text-[10px] text-foreground/60 hover:text-foreground transition-colors cursor-pointer">Open Scraper Pool →</button>
                  </div>
                </div>
              </div>

              {/* Row 3: Recent Jobs — full width */}
              <div className="border border-foreground/15 flex-1 flex flex-col" style={{ margin: "-0.5px" }}>
                <div className="px-5 py-3 border-b border-foreground/15 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-[2px]">{[...Array(6)].map((_, i) => <div key={i} className="w-[2px] h-[6px] bg-foreground" style={{ opacity: i % 2 === 0 ? 1 : 0.3 }} />)}</div>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">Recent Jobs</span>
                  </div>
                  <button onClick={() => setNav("all-jobs")} className="text-[10px] text-foreground/70 hover:text-foreground/80 flex items-center gap-1 cursor-pointer">All <ChevronRight className="w-3 h-3" /></button>
                </div>
                {jobs.length > 0 && (
                  <div className="flex items-center gap-4 px-5 py-2 border-b border-foreground/15">
                    <div className="w-1.5" />
                    <span className="text-[9px] text-foreground/80 w-[65px] shrink-0 uppercase">Type</span>
                    <span className="text-[9px] text-foreground/80 flex-1">URL</span>
                    <span className="text-[9px] text-foreground/80 w-[16px] text-center">Pg</span>
                    <span className="text-[9px] text-foreground/80 w-[50px] text-right">Time</span>
                    <span className="text-[9px] text-foreground/80 w-[30px] text-right">Ago</span>
                  </div>
                )}
                {jobs.length === 0 && (
                  <div className="flex-1 flex flex-col items-center justify-center py-8 gap-3">
                    <span className="text-[11px] text-foreground/40">No jobs yet.</span>
                    <button onClick={() => setNav("scrape")} className="flex items-center gap-2 px-4 py-2 text-[11px] bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer">
                      <Globe className="w-3.5 h-3.5" /> Start Scraping
                    </button>
                  </div>
                )}
                {jobs.map((j, i) => (
                  <motion.div key={j.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 px-5 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
                    <StatusDot s={j.status} />
                    <span className="text-[10px] text-foreground/80 w-[65px] shrink-0 uppercase">{cleanType(j.type)}</span>
                    <span className="text-[11px] text-foreground/80 flex-1 truncate">{getJobUrl(j.config || {})}</span>
                    <span className="text-[10px] text-foreground/80 w-[16px] text-center">{j.completed_pages || 0}</span>
                    <span className="text-[10px] text-foreground/80 w-[50px] text-right">{j.duration_seconds ? `${j.duration_seconds.toFixed(1)}s` : "—"}</span>
                    <span className="text-[10px] text-foreground/80 w-[30px] text-right">{j.created_at ? timeAgo(j.created_at) : "—"}</span>
                  </motion.div>
                ))}
              </div>

              </>
              )}

              {/* Bottom */}
              <div className="flex items-stretch h-[50px] mt-auto">
                <div className="w-[30%] shrink-0 border-t border-r border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
                  <span className="text-[8px] text-foreground/80">v2.0</span>
                </div>
                <div className="flex-1 border-t border-[rgba(255,255,255,0.1)] overflow-hidden relative" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
                  <div className="absolute inset-0 opacity-70"><AsciiWave /></div>
                </div>
                <div className="w-[30%] shrink-0 border-t border-l border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
                  <CyberScramble as="span" className="text-[8px] uppercase tracking-[0.15em] text-foreground/80">datablue.dev</CyberScramble>
                </div>
              </div>
            </main>
          </div>
        </div>
      </GridSection>
    </GridWrapper>
  );
}

export default function DashboardShell() {
  return (
    <DashboardInner />
  );
}
