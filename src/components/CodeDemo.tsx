"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Sparkles,
  GitBranch,
  Search,
  Copy,
  Check,
} from "lucide-react";
import dynamic from "next/dynamic";
import CyberScramble from "./CyberScramble";

const AsciiBackground = dynamic(() => import("./AsciiBackground"), { ssr: false });
const AsciiWave = dynamic(() => import("./AsciiWave"), { ssr: false });
const SearchPills = dynamic(() => import("./SearchPills"), { ssr: false });
/* ── API Key Generation Animation ── */
function ApiKeyAnim() {
  const [phase, setPhase] = useState<"idle" | "generating" | "done">("idle");
  const [key, setKey] = useState("");
  const [cursor, setCursor] = useState(true);
  const fullKey = "sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxx";
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const blink = setInterval(() => setCursor(c => !c), 530);
    return () => clearInterval(blink);
  }, []);

  const generate = useCallback(() => {
    if (phase === "generating") return;
    setPhase("generating");
    setKey("");
    let i = 0;
    timerRef.current = setInterval(() => {
      i++;
      if (i <= fullKey.length) {
        setKey(fullKey.slice(0, i));
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        setPhase("done");
      }
    }, 45);
  }, [phase]);

  // Auto-trigger: generate on mount, regenerate after done
  useEffect(() => {
    const t = setTimeout(() => generate(), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase === "done") {
      const t = setTimeout(() => {
        setPhase("idle");
        setKey("");
        setTimeout(() => generate(), 1000);
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return (
    <div className="w-full max-w-[900px] mx-auto px-6 flex items-center gap-3 h-full">
      {/* Input bar */}
      <div
        className="flex-1 h-[48px] bg-foreground/[0.04] border border-foreground/10 rounded-lg flex items-center px-4 overflow-hidden"
        style={{ fontFamily: "var(--font-geist-mono)" }}
      >
        {phase === "idle" && (
          <span className="text-[15px] text-foreground/40">
            Click generate to create an API key{cursor ? "▌" : ""}
          </span>
        )}
        {phase === "generating" && (
          <span className="text-[15px]">
            <span className="text-foreground">sk_live_{"*".repeat(Math.max(0, key.length - 8))}</span>
            <span className="text-foreground">{cursor ? "▌" : ""}</span>
          </span>
        )}
        {phase === "done" && (
          <div className="flex items-center justify-between w-full">
            <span className="text-[15px] text-foreground">sk_live_******************************</span>
            <span className="text-[11px] text-green-400 shrink-0 ml-3">✓ ready</span>
          </div>
        )}
      </div>

      {/* Generate button — matches navbar pill style */}
      <button
        type="button"
        onClick={generate}
        className="h-[48px] px-6 bg-transparent text-foreground/70 text-[14px] font-semibold rounded-full shrink-0 cursor-pointer border border-foreground/10 hover:text-foreground hover:border-foreground/20 transition-all duration-200"
        style={{ fontFamily: "var(--font-geist-mono)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.6)" }}
      >
        {phase === "generating" ? "Generating..." : phase === "done" ? "Regenerate" : "Generate Key"}
      </button>
    </div>
  );
}

/* ── ScrambleTab: ASCII text morph on click ── */
const SCRAMBLE = ".:";

function ScrambleTab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  const [display, setDisplay] = useState(label);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    let step = 0;
    const target = label;
    const maxSteps = target.length * 3;

    intervalRef.current = setInterval(() => {
      step++;
      const resolved = Math.floor(step / 3);
      let result = "";
      for (let i = 0; i < target.length; i++) {
        if (i < resolved) {
          result += target[i];
        } else if (target[i] === " ") {
          result += " ";
        } else {
          result += SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
        }
      }
      setDisplay(result);

      if (step >= maxSteps) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplay(target);
      }
    }, 30);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [label]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 text-[13px] rounded-lg transition-all duration-200 border cursor-pointer font-medium ${
        active
          ? "bg-white text-black border-transparent"
          : "bg-transparent text-foreground/80 border border-foreground/10 hover:border-foreground/20 hover:text-foreground/80"
      }`}
      style={{ fontFamily: "var(--font-geist-mono)", minWidth: `${label.length * 9 + 32}px` }}
    >
      {display}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════════════════ */

type EndpointId = "scrape" | "extract" | "crawl" | "search";
type ViewTab = "request" | "response";

interface EndpointMeta {
  id: EndpointId;
  label: string;
  path: string;
  icon: React.ReactNode;
  description: string;
}

/* ═══════════════════════════════════════════════════════════════════════
   Endpoint definitions
   ═══════════════════════════════════════════════════════════════════════ */

const ENDPOINTS: EndpointMeta[] = [
  {
    id: "scrape",
    label: "Scrape",
    path: "/v1/scrape",
    icon: <Globe size={14} strokeWidth={1.5} />,
    description: "Extract structured content from any webpage",
  },
  {
    id: "extract",
    label: "Extract",
    path: "/v1/extract",
    icon: <Sparkles size={14} strokeWidth={1.5} />,
    description: "Pull specific data using AI-powered extraction",
  },
  {
    id: "crawl",
    label: "Crawl",
    path: "/v1/crawl",
    icon: <GitBranch size={14} strokeWidth={1.5} />,
    description: "Recursively crawl an entire site or subdomain",
  },
  {
    id: "search",
    label: "Search",
    path: "/v1/search",
    icon: <Search size={14} strokeWidth={1.5} />,
    description: "Search the web and return clean results",
  },
];

/* ═══════════════════════════════════════════════════════════════════════
   Default parameter state per endpoint
   ═══════════════════════════════════════════════════════════════════════ */

interface ScrapeParams {
  url: string;
  render_js: boolean;
  formats: string;
  use_proxy: boolean;
}

interface ExtractParams {
  url: string;
  prompt: string;
  show_schema: boolean;
}

interface CrawlParams {
  domain: string;
  max_depth: number;
  max_pages: number;
  strategy: "bfs" | "dfs";
}

interface SearchParams {
  query: string;
  num_results: number;
  engine: "google" | "duckduckgo";
}

interface AllParams {
  scrape: ScrapeParams;
  extract: ExtractParams;
  crawl: CrawlParams;
  search: SearchParams;
}

const DEFAULT_PARAMS: AllParams = {
  scrape: {
    url: "https://example.com/products",
    render_js: false,
    formats: "markdown",
    use_proxy: false,
  },
  extract: {
    url: "https://example.com/products",
    prompt: "Extract product details",
    show_schema: true,
  },
  crawl: {
    domain: "https://example.com",
    max_depth: 3,
    max_pages: 50,
    strategy: "bfs",
  },
  search: {
    query: "web scraping tools",
    num_results: 10,
    engine: "google",
  },
};

/* ═══════════════════════════════════════════════════════════════════════
   cURL builders — return an array of { text, color } tokens
   ═══════════════════════════════════════════════════════════════════════ */

type Token = { text: string; color: string };

const C = {
  cmd: "var(--theme-draw)",
  flag: "var(--theme-draw-60)",
  str: "var(--theme-draw-60)",
  key: "var(--theme-draw)",
  num: "#fbbf24",
  bool: "#86efac",
  dim: "var(--theme-draw-40)",
  dimmer: "var(--theme-draw-40)",
};

function buildScrapeCurl(p: ScrapeParams): Token[] {
  const bodyLines: Token[][] = [];

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"url"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.url}"`, color: C.str },
  ]);

  if (p.render_js) {
    bodyLines.push([
      { text: `    `, color: C.dimmer },
      { text: `"render_js"`, color: C.key },
      { text: `: `, color: C.dim },
      { text: `true`, color: C.bool },
    ]);
  }

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"formats"`, color: C.key },
    { text: `: [`, color: C.dim },
    { text: `"${p.formats}"`, color: C.str },
    { text: `]`, color: C.dim },
  ]);

  if (p.use_proxy) {
    bodyLines.push([
      { text: `    `, color: C.dimmer },
      { text: `"use_proxy"`, color: C.key },
      { text: `: `, color: C.dim },
      { text: `true`, color: C.bool },
    ]);
  }

  return wrapCurl("/v1/scrape", bodyLines);
}

function buildExtractCurl(p: ExtractParams): Token[] {
  const bodyLines: Token[][] = [];

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"url"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.url}"`, color: C.str },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"prompt"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.prompt}"`, color: C.str },
  ]);

  if (p.show_schema) {
    bodyLines.push([
      { text: `    `, color: C.dimmer },
      { text: `"schema"`, color: C.key },
      { text: `: {`, color: C.dim },
    ]);
    bodyLines.push([
      { text: `      `, color: C.dimmer },
      { text: `"name"`, color: C.key },
      { text: `: `, color: C.dim },
      { text: `"string"`, color: C.str },
      { text: `,`, color: C.dim },
    ]);
    bodyLines.push([
      { text: `      `, color: C.dimmer },
      { text: `"price"`, color: C.key },
      { text: `: `, color: C.dim },
      { text: `"number"`, color: C.str },
      { text: `,`, color: C.dim },
    ]);
    bodyLines.push([
      { text: `      `, color: C.dimmer },
      { text: `"in_stock"`, color: C.key },
      { text: `: `, color: C.dim },
      { text: `"boolean"`, color: C.str },
    ]);
    bodyLines.push([
      { text: `    `, color: C.dimmer },
      { text: `}`, color: C.dim },
    ]);
  }

  return wrapCurl("/v1/extract", bodyLines);
}

function buildCrawlCurl(p: CrawlParams): Token[] {
  const bodyLines: Token[][] = [];

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"url"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.domain}"`, color: C.str },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"max_depth"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `${p.max_depth}`, color: C.num },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"max_pages"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `${p.max_pages}`, color: C.num },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"strategy"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.strategy}"`, color: C.str },
  ]);

  return wrapCurl("/v1/crawl", bodyLines);
}

function buildSearchCurl(p: SearchParams): Token[] {
  const bodyLines: Token[][] = [];

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"query"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.query}"`, color: C.str },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"num_results"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `${p.num_results}`, color: C.num },
  ]);

  bodyLines.push([
    { text: `    `, color: C.dimmer },
    { text: `"engine"`, color: C.key },
    { text: `: `, color: C.dim },
    { text: `"${p.engine}"`, color: C.str },
  ]);

  return wrapCurl("/v1/search", bodyLines);
}

function wrapCurl(path: string, bodyLines: Token[][]): Token[] {
  const tokens: Token[] = [];

  tokens.push({ text: "curl", color: C.cmd });
  tokens.push({ text: " -X POST ", color: C.flag });
  tokens.push({ text: `https://api.datablue.dev${path}`, color: C.str });
  tokens.push({ text: " \\\n", color: C.dimmer });

  tokens.push({ text: "  -H ", color: C.flag });
  tokens.push({ text: `"Authorization: Bearer wh_your_key"`, color: C.str });
  tokens.push({ text: " \\\n", color: C.dimmer });

  tokens.push({ text: "  -H ", color: C.flag });
  tokens.push({ text: `"Content-Type: application/json"`, color: C.str });
  tokens.push({ text: " \\\n", color: C.dimmer });

  tokens.push({ text: "  -d ", color: C.flag });
  tokens.push({ text: "'", color: C.dimmer });
  tokens.push({ text: "{\n", color: C.dim });

  bodyLines.forEach((line, i) => {
    line.forEach((t) => tokens.push(t));
    if (i < bodyLines.length - 1) {
      tokens.push({ text: ",", color: C.dim });
    }
    tokens.push({ text: "\n", color: C.dim });
  });

  tokens.push({ text: "  }", color: C.dim });
  tokens.push({ text: "'", color: C.dimmer });

  return tokens;
}

/* ═══════════════════════════════════════════════════════════════════════
   Mock responses
   ═══════════════════════════════════════════════════════════════════════ */

function getMockResponse(id: EndpointId): Token[] {
  const responses: Record<EndpointId, Token[]> = {
    scrape: jsonTokenize({
      success: true,
      data: {
        markdown: '# MacBook Pro 16" M4 Max\\n\\nThe most powerful...',
        metadata: {
          title: 'MacBook Pro 16"',
          status_code: 200,
          word_count: 1847,
        },
      },
      latency_ms: 48,
    }),
    extract: jsonTokenize({
      success: true,
      data: {
        name: 'MacBook Pro 16"',
        price: 2499,
        in_stock: true,
        rating: 4.8,
        reviews_count: 3241,
      },
      tokens_used: 156,
      latency_ms: 320,
    }),
    crawl: jsonTokenize({
      success: true,
      job_id: "crawl_a7f3b2c1",
      status: "completed",
      pages_crawled: 47,
      data: [
        { url: "https://example.com/", depth: 0 },
        { url: "https://example.com/products", depth: 1 },
        { url: "https://example.com/products/laptop", depth: 2 },
      ],
      latency_ms: 12400,
    }),
    search: jsonTokenize({
      success: true,
      results: [
        {
          title: "Best Web Scraping Tools in 2026",
          url: "https://techblog.io/scraping-tools",
          snippet: "A comprehensive comparison of modern web scraping...",
        },
        {
          title: "Web Scraping with Python - Guide",
          url: "https://docs.example.com/python-scraping",
          snippet: "Learn how to build production-grade scrapers...",
        },
      ],
      total_results: 10,
      latency_ms: 890,
    }),
  };
  return responses[id];
}

function jsonTokenize(obj: unknown, indent: number = 0): Token[] {
  const tokens: Token[] = [];
  const pad = "  ".repeat(indent);
  const padInner = "  ".repeat(indent + 1);

  if (obj === null) {
    tokens.push({ text: "null", color: C.bool });
  } else if (typeof obj === "boolean") {
    tokens.push({ text: String(obj), color: C.bool });
  } else if (typeof obj === "number") {
    tokens.push({ text: String(obj), color: C.num });
  } else if (typeof obj === "string") {
    tokens.push({ text: `"${obj}"`, color: C.str });
  } else if (Array.isArray(obj)) {
    if (obj.length === 0) {
      tokens.push({ text: "[]", color: C.dim });
    } else {
      tokens.push({ text: "[\n", color: C.dim });
      obj.forEach((item, i) => {
        tokens.push({ text: padInner, color: C.dimmer });
        tokens.push(...jsonTokenize(item, indent + 1));
        if (i < obj.length - 1) tokens.push({ text: ",", color: C.dim });
        tokens.push({ text: "\n", color: C.dim });
      });
      tokens.push({ text: pad, color: C.dimmer });
      tokens.push({ text: "]", color: C.dim });
    }
  } else if (typeof obj === "object") {
    const entries = Object.entries(obj as Record<string, unknown>);
    tokens.push({ text: "{\n", color: C.dim });
    entries.forEach(([key, val], i) => {
      tokens.push({ text: padInner, color: C.dimmer });
      tokens.push({ text: `"${key}"`, color: C.key });
      tokens.push({ text: ": ", color: C.dim });
      tokens.push(...jsonTokenize(val, indent + 1));
      if (i < entries.length - 1) tokens.push({ text: ",", color: C.dim });
      tokens.push({ text: "\n", color: C.dim });
    });
    tokens.push({ text: pad, color: C.dimmer });
    tokens.push({ text: "}", color: C.dim });
  }

  return tokens;
}

/* ═══════════════════════════════════════════════════════════════════════
   Rendered token block
   ═══════════════════════════════════════════════════════════════════════ */

function TokenBlock({ tokens }: { tokens: Token[] }) {
  return (
    <>
      {tokens.map((t, i) => (
        <span key={i} style={{ color: t.color }}>
          {t.text}
        </span>
      ))}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Reusable toggle switch
   ═══════════════════════════════════════════════════════════════════════ */

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer group">
      <span className="text-[13px] text-foreground/60 group-hover:text-foreground/80 transition-colors">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors duration-200 shrink-0 cursor-pointer ${
          checked ? "bg-white/25" : "bg-foreground/20"
        }`}
      >
        <span
          className={`absolute top-[3px] left-[3px] w-[14px] h-[14px] rounded-full transition-all duration-200 ${
            checked ? "translate-x-[14px] bg-white" : "translate-x-0 bg-foreground/50"
          }`}
        />
      </button>
    </label>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Pill selector for small option groups
   ═══════════════════════════════════════════════════════════════════════ */

function PillSelect<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <span className="text-[13px] text-foreground/60">{label}</span>
      <div className="flex gap-1.5 flex-wrap">
        {options.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1 text-[12px] rounded-md transition-all duration-150 cursor-pointer ${
              value === opt.value
                ? "bg-white text-black border border-transparent"
                : "border border-white/15 text-foreground/80 hover:bg-foreground/[0.08] hover:text-foreground/70"
            }`}
            style={{ fontFamily: "var(--font-geist-mono)" }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Text input
   ═══════════════════════════════════════════════════════════════════════ */

function ParamInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <span className="text-[13px] text-foreground/60">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-foreground/[0.04] border border-foreground/10 rounded-lg px-3 py-1.5 text-[13px] text-foreground/90 outline-none focus:border-foreground/20 transition-colors"
        style={{ fontFamily: "var(--font-geist-mono)" }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Slider
   ═══════════════════════════════════════════════════════════════════════ */

function ParamSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-foreground/60">{label}</span>
        <span
          className="text-[13px] text-foreground/80"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 rounded-full appearance-none cursor-pointer bg-foreground/10 accent-white/60"
        style={{
          background: `linear-gradient(to right, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.4) ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.1) ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.1) 100%)`,
        }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Parameter panels per endpoint
   ═══════════════════════════════════════════════════════════════════════ */

function ScrapePanel({
  params,
  onChange,
}: {
  params: ScrapeParams;
  onChange: (p: ScrapeParams) => void;
}) {
  return (
    <div className="space-y-3">
      <ParamInput
        label="URL"
        value={params.url}
        onChange={(url) => onChange({ ...params, url })}
      />
      <Toggle
        label="render_js"
        checked={params.render_js}
        onChange={(render_js) => onChange({ ...params, render_js })}
      />
      <PillSelect
        label="formats"
        options={[
          { label: "markdown", value: "markdown" },
          { label: "html", value: "html" },
          { label: "links", value: "links" },
        ]}
        value={params.formats}
        onChange={(formats) => onChange({ ...params, formats })}
      />
      <Toggle
        label="use_proxy"
        checked={params.use_proxy}
        onChange={(use_proxy) => onChange({ ...params, use_proxy })}
      />
    </div>
  );
}

function ExtractPanel({
  params,
  onChange,
}: {
  params: ExtractParams;
  onChange: (p: ExtractParams) => void;
}) {
  return (
    <div className="space-y-3">
      <ParamInput
        label="URL"
        value={params.url}
        onChange={(url) => onChange({ ...params, url })}
      />
      <ParamInput
        label="prompt"
        value={params.prompt}
        onChange={(prompt) => onChange({ ...params, prompt })}
      />
      <Toggle
        label="Include schema"
        checked={params.show_schema}
        onChange={(show_schema) => onChange({ ...params, show_schema })}
      />
    </div>
  );
}

function CrawlPanel({
  params,
  onChange,
}: {
  params: CrawlParams;
  onChange: (p: CrawlParams) => void;
}) {
  return (
    <div className="space-y-3">
      <ParamInput
        label="Domain"
        value={params.domain}
        onChange={(domain) => onChange({ ...params, domain })}
      />
      <ParamSlider
        label="max_depth"
        value={params.max_depth}
        onChange={(max_depth) => onChange({ ...params, max_depth })}
        min={1}
        max={5}
      />
      <PillSelect
        label="max_pages"
        options={[
          { label: "10", value: 10 },
          { label: "50", value: 50 },
          { label: "100", value: 100 },
        ]}
        value={params.max_pages}
        onChange={(max_pages) => onChange({ ...params, max_pages })}
      />
      <PillSelect
        label="strategy"
        options={[
          { label: "BFS", value: "bfs" as const },
          { label: "DFS", value: "dfs" as const },
        ]}
        value={params.strategy}
        onChange={(strategy) => onChange({ ...params, strategy })}
      />
    </div>
  );
}

function SearchPanel({
  params,
  onChange,
}: {
  params: SearchParams;
  onChange: (p: SearchParams) => void;
}) {
  return (
    <div className="space-y-3">
      <ParamInput
        label="Query"
        value={params.query}
        onChange={(query) => onChange({ ...params, query })}
      />
      <PillSelect
        label="num_results"
        options={[
          { label: "5", value: 5 },
          { label: "10", value: 10 },
          { label: "20", value: 20 },
        ]}
        value={params.num_results}
        onChange={(num_results) => onChange({ ...params, num_results })}
      />
      <PillSelect
        label="engine"
        options={[
          { label: "google", value: "google" as const },
          { label: "duckduckgo", value: "duckduckgo" as const },
        ]}
        value={params.engine}
        onChange={(engine) => onChange({ ...params, engine })}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Latency labels per endpoint
   ═══════════════════════════════════════════════════════════════════════ */

const LATENCY: Record<EndpointId, string> = {
  scrape: "200 OK \u00b7 48ms",
  extract: "200 OK \u00b7 320ms",
  crawl: "200 OK \u00b7 12.4s",
  search: "200 OK \u00b7 890ms",
};

/* ═══════════════════════════════════════════════════════════════════════
   Main component
   ═══════════════════════════════════════════════════════════════════════ */

export default function CodeDemo() {
  const [activeEndpoint, setActiveEndpoint] = useState<EndpointId>("scrape");
  const [viewTab, setViewTab] = useState<ViewTab>("request");
  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [params, setParams] = useState<AllParams>(DEFAULT_PARAMS);

  /* Ensure we clean up the copy timeout */
  useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

  /* Build current cURL tokens */
  const curlTokens = useCallback(() => {
    switch (activeEndpoint) {
      case "scrape":
        return buildScrapeCurl(params.scrape);
      case "extract":
        return buildExtractCurl(params.extract);
      case "crawl":
        return buildCrawlCurl(params.crawl);
      case "search":
        return buildSearchCurl(params.search);
    }
  }, [activeEndpoint, params]);

  const responseTokens = getMockResponse(activeEndpoint);

  /* Copy to clipboard */
  const handleCopy = useCallback(() => {
    const plainText = curlTokens()
      .map((t) => t.text)
      .join("");
    navigator.clipboard.writeText(plainText).then(() => {
      setCopied(true);
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopied(false), 2000);
    });
  }, [curlTokens]);

  const activeEndpointMeta = ENDPOINTS.find((e) => e.id === activeEndpoint)!;

  /* Switch to request view when changing endpoint */
  const switchEndpoint = useCallback((id: EndpointId) => {
    setActiveEndpoint(id);
    setViewTab("request");
  }, []);

  /* ── Render ── */
  return (
    <div>
      {/* ── Heading + API key with ASCII bg + vignette ── */}
      <div className="relative" id="ascii-api-container">
        {/* ASCII wave background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <AsciiWave />
        </div>

        {/* Vignette — black center, ASCII visible only at far edges */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 70% 70% at 50% 50%, #000000 30%, rgba(0,0,0,0.8) 60%, rgba(0,0,0,0) 100%)",
          }}
        />

        {/* Heading */}
        <div className="relative z-10 w-full grid place-items-center py-6">
          <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-center">
            One API call.{" "}
            <span className="text-foreground/80">Clean data back.</span>
          </h2>
        </div>

        {/* API key generation cell */}
        <div className="relative z-10 w-full h-[100px] border-t border-b border-[rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden">
          <ApiKeyAnim />
        </div>
      </div>

      {/* Endpoint tabs — no gap */}
      <div className="flex justify-center py-3 border-b border-foreground/15">
        <SearchPills
          items={ENDPOINTS.map(ep => ({ label: ep.label }))}
          activeIndex={ENDPOINTS.findIndex(ep => ep.id === activeEndpoint)}
          onSelect={(i) => switchEndpoint(ENDPOINTS[i].id)}
        />
      </div>

      {/* Sandbox panel — directly attached */}
      <div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* Main panel */}
          <div
            className="bg-background overflow-hidden"
            style={{
              boxShadow:
                "0 0 40px rgba(255,255,255,0.02), 0 4px 24px rgba(0,0,0,0.5)",
            }}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-foreground/10">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                </div>
                <span
                  className="text-[11px] text-foreground/65"
                  style={{ fontFamily: "var(--font-geist-mono)" }}
                >
                  {activeEndpointMeta.label.toLowerCase()}.sh
                </span>
              </div>
              <span className="text-[12px] text-foreground/50">
                {activeEndpointMeta.description}
              </span>
            </div>

            {/* Two-column layout */}
            <div className="flex flex-col lg:flex-row">
              {/* LEFT — Parameters (50%) */}
              <div className="w-full lg:w-1/2 border-b lg:border-b-0 lg:border-r border-foreground/10 p-4">
                <div className="mb-3">
                  <span
                    className="text-[11px] uppercase tracking-[0.14em] text-foreground/50"
                    style={{ fontFamily: "var(--font-geist-mono)" }}
                  >
                    Parameters
                  </span>
                </div>

                <div>
                    {activeEndpoint === "scrape" && (
                      <ScrapePanel
                        params={params.scrape}
                        onChange={(p) =>
                          setParams((prev) => ({ ...prev, scrape: p }))
                        }
                      />
                    )}
                    {activeEndpoint === "extract" && (
                      <ExtractPanel
                        params={params.extract}
                        onChange={(p) =>
                          setParams((prev) => ({ ...prev, extract: p }))
                        }
                      />
                    )}
                    {activeEndpoint === "crawl" && (
                      <CrawlPanel
                        params={params.crawl}
                        onChange={(p) =>
                          setParams((prev) => ({ ...prev, crawl: p }))
                        }
                      />
                    )}
                    {activeEndpoint === "search" && (
                      <SearchPanel
                        params={params.search}
                        onChange={(p) =>
                          setParams((prev) => ({ ...prev, search: p }))
                        }
                      />
                    )}
                </div>
              </div>

              {/* RIGHT — Code output (60%) */}
              <div className="w-full lg:w-1/2 flex flex-col">
                {/* Request / Response toggle */}
                <div className="flex items-center justify-between px-5 py-2.5 border-b border-foreground/10">
                  <div className="flex gap-1">
                    {(["request", "response"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setViewTab(tab)}
                        className={`px-3 py-1 text-[12px] rounded-md transition-all duration-150 cursor-pointer capitalize ${
                          viewTab === tab
                            ? "bg-foreground/10 text-foreground"
                            : "text-foreground/65 hover:text-foreground/60"
                        }`}
                        style={{ fontFamily: "var(--font-geist-mono)" }}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    {viewTab === "response" && (
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        <span
                          className="text-[11px] text-foreground/65"
                          style={{ fontFamily: "var(--font-geist-mono)" }}
                        >
                          {LATENCY[activeEndpoint]}
                        </span>
                      </div>
                    )}
                    {viewTab === "request" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="flex items-center gap-1.5 border border-white/15 px-3 py-1 text-[11px] text-foreground/65 hover:text-foreground/70 rounded-md hover:bg-foreground/[0.05] transition-all duration-150 cursor-pointer"
                          style={{ fontFamily: "var(--font-geist-mono)" }}
                        >
                          {copied ? (
                            <>
                              <Check size={12} strokeWidth={1.5} />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy size={12} strokeWidth={1.5} />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewTab("response")}
                          className="bg-white text-black px-3 py-1 rounded-md text-xs font-medium hover:bg-white/90 transition-all duration-150 cursor-pointer"
                          style={{ fontFamily: "var(--font-geist-mono)" }}
                        >
                          Run ▶
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Code display */}
                <div className="relative min-h-0">
                  {viewTab === "request" ? (
                    <CyberScramble as="pre" className="p-5 text-[13px] leading-relaxed overflow-x-auto" style={{ fontFamily: "var(--font-geist-mono)" }}>
                      <code>
                        <TokenBlock tokens={curlTokens()} />
                      </code>
                    </CyberScramble>
                  ) : (
                    <CyberScramble as="pre" className="p-5 text-[13px] leading-relaxed overflow-x-auto" style={{ fontFamily: "var(--font-geist-mono)" }}>
                      <code>
                        <TokenBlock tokens={responseTokens} />
                      </code>
                    </CyberScramble>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
