"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check } from "lucide-react";
import CyberScramble from "./CyberScramble";

/* ── Language configs ── */
const LANGS = [
  {
    id: "python",
    label: "Python",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <path d="M12 2C6.48 2 6 4.02 6 5.5V8h6v1H5.5C3.02 9 2 10.52 2 13s1.02 4 3.5 4H7v-2.5C7 12.02 8.52 11 11 11h4c1.1 0 2-.9 2-2V5.5C17 3.02 15.48 2 12 2zm-1.5 2a1 1 0 110 2 1 1 0 010-2z" fill="#3776AB"/>
        <path d="M12 22c5.52 0 6-2.02 6-3.5V16h-6v-1h6.5c2.48 0 3.5-1.52 3.5-4s-1.02-4-3.5-4H17v2.5c0 2.48-1.52 3.5-4 3.5h-4c-1.1 0-2 .9-2 2v3.5c0 2.48 1.52 3.5 5 3.5zm1.5-2a1 1 0 110-2 1 1 0 010 2z" fill="#FFD43B"/>
      </svg>
    ),
    install: "pip install datablue",
    filename: "extraction.py",
    breadcrumb: "src > examples > extraction.py",
    fileTree: ["main.py", "extraction.py", ".env", "requirements.txt"],
    code: `from datablue import DataBlue
from datablue.types import ExtractionSchema

# Initialize with type-safe client
app = DataBlue(api_key="db_YOUR_API_KEY")

# Define extraction schema
schema: ExtractionSchema = {
    "name": "product",
    "fields": {
        "title":    {"type": "string"},
        "price":    {"type": "number"},
        "rating":   {"type": "number"},
        "in_stock": {"type": "boolean"},
    }
}

# AI-powered extraction with proxy rotation
result = await app.extract(
    url="https://store.example.com/products",
    schema=schema,
    proxy="residential",  # Rotates 50M+ IPs
    render_js=True,        # Headless browser
)

print(result.data)
# [{"title": "MacBook Pro", "price": 2499, ...}]`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <rect width="24" height="24" rx="3" fill="#3178C6"/>
        <path d="M6 12.5h3v6.5h2v-6.5h3V11H6v1.5zm8.5-1.5v8h2v-3h2.5c1.38 0 2.5-1.12 2.5-2.5S20.38 11 19 11h-4.5zm2 1.5H19c.55 0 1 .45 1 1s-.45 1-1 1h-2.5v-2z" fill="white"/>
      </svg>
    ),
    install: "npm install @datablue/sdk zod",
    filename: "scraper.ts",
    breadcrumb: "src > examples > scraper.ts",
    fileTree: ["index.ts", "scraper.ts", "types.ts", "package.json"],
    code: `import { DataBlue } from "@datablue/sdk";
import { z } from "zod";

// Full Zod schema for end-to-end type safety
const ProductSchema = z.object({
  title:    z.string(),
  price:    z.number(),
  rating:   z.number(),
  in_stock: z.boolean(),
  reviews:  z.number().optional(),
});

type Product = z.infer<typeof ProductSchema>;

const db = new DataBlue({ apiKey: "db_YOUR_API_KEY" });

// Extract with full TypeScript inference
const result = await db.extract<Product[]>({
  url: "https://store.example.com/products",
  schema: ProductSchema,
  proxy: "residential",  // Rotates 50M+ IPs
  formats: ["json"],
});

// result.data is fully typed as Product[]
console.log(result.data[0].title);
//                         ^ autocomplete works`,
  },
  {
    id: "go",
    label: "Go",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <path d="M1.5 10.5s.1-.1.3-.1c.9 0 2.4.6 3.4.6.3 0 .5-.1.5-.3L4.5 7.5c0-.2.2-.3.4-.2l1.5.8c.2.1.3.3.2.5l-.8 3c0 .2.1.3.3.3h1.2c.2 0 .3.2.3.4l-.3 1c0 .2-.2.3-.4.3H5.8c-.2 0-.4.1-.4.3l-.3 1.2c-.1.3-.1.6.1.8l2.5 2c.2.1.2.4 0 .5l-.8.5c-.2.1-.4.1-.5 0l-3-2.4c-.2-.1-.4-.1-.5 0l-1.5 1c-.2.1-.4.1-.5-.1L0 14.5c-.1-.2 0-.4.2-.5l1.3-.5z" fill="#00ADD8"/>
        <path d="M22.5 10.5s-.1-.1-.3-.1c-.9 0-2.4.6-3.4.6-.3 0-.5-.1-.5-.3l1.2-3.2c0-.2-.2-.3-.4-.2l-1.5.8c-.2.1-.3.3-.2.5l.8 3c0 .2-.1.3-.3.3h-1.2c-.2 0-.3.2-.3.4l.3 1c0 .2.2.3.4.3h1.6c.2 0 .4.1.4.3l.3 1.2c.1.3.1.6-.1.8l-2.5 2c-.2.1-.2.4 0 .5l.8.5c.2.1.4.1.5 0l3-2.4c.2-.1.4-.1.5 0l1.5 1c.2.1.4.1.5-.1L24 14.5c.1-.2 0-.4-.2-.5l-1.3-.5z" fill="#00ADD8"/>
        <circle cx="12" cy="11" r="5" fill="#00ADD8"/>
        <circle cx="10.5" cy="10" r="0.8" fill="white"/>
        <circle cx="13.5" cy="10" r="0.8" fill="white"/>
      </svg>
    ),
    install: "go get github.com/datablue/datablue-go",
    filename: "crawler.go",
    breadcrumb: "cmd > crawler > main.go",
    fileTree: ["main.go", "crawler.go", "go.mod", "go.sum"],
    code: `package main

import (
    "context"
    "fmt"
    "log"

    datablue "github.com/datablue/datablue-go"
)

type Product struct {
    Title   string  \`json:"title"\`
    Price   float64 \`json:"price"\`
    Rating  float64 \`json:"rating"\`
    InStock bool    \`json:"in_stock"\`
}

func main() {
    client := datablue.New("db_YOUR_API_KEY")

    // High-concurrency crawl with Go routines
    result, err := client.Crawl(context.Background(),
        &datablue.CrawlOptions{
            URL:         "https://store.example.com",
            MaxDepth:    3,
            Concurrency: 10,  // Parallel workers
            Proxy:       "residential",
        },
    )
    if err != nil {
        log.Fatal(err)
    }

    fmt.Printf("Crawled %d pages\\n", len(result.Pages))
}`,
  },
] as const;

/* ── Syntax highlighting ── */
const KEYWORDS = new Set(["from", "import", "const", "let", "var", "await", "async", "func", "package", "type", "struct", "return", "if", "err", "nil", "True", "False", "true", "false", "main"]);
const TYPES = new Set(["string", "number", "boolean", "float64", "bool", "int", "context", "error"]);
const METHODS = new Set(["extract", "scrape", "crawl", "Crawl", "New", "print", "println", "Printf", "Fatal", "object", "optional", "infer", "Background"]);

type Span = { text: string; cls: string };

function tokenize(line: string): Span[] {
  const spans: Span[] = [];
  let i = 0;
  while (i < line.length) {
    // Comments
    if (line[i] === "#" || (line[i] === "/" && line[i + 1] === "/")) {
      spans.push({ text: line.slice(i), cls: "text-foreground/40 italic" });
      break;
    }
    // Strings
    if (line[i] === '"' || line[i] === "'" || line[i] === "`") {
      const q = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== q) { if (line[j] === "\\") j++; j++; }
      j++;
      spans.push({ text: line.slice(i, j), cls: "text-[#60a5fa]" }); // Blue strings
      i = j;
      continue;
    }
    // Words
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z_0-9]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (KEYWORDS.has(word)) spans.push({ text: word, cls: "text-[#c084fc]" }); // Purple keywords
      else if (TYPES.has(word)) spans.push({ text: word, cls: "text-[#34d399]" }); // Green types
      else if (METHODS.has(word)) spans.push({ text: word, cls: "text-[#fbbf24]" }); // Amber methods
      else spans.push({ text: word, cls: "text-foreground/80" });
      i = j;
      continue;
    }
    // Decorators/annotations
    if (line[i] === "@") {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z_]/.test(line[j])) j++;
      spans.push({ text: line.slice(i, j), cls: "text-[#fbbf24]" });
      i = j;
      continue;
    }
    spans.push({ text: line[i], cls: "text-foreground/65" });
    i++;
  }
  return spans;
}

/* ── Copy button ── */
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [text]);
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 text-[11px] text-foreground/50 hover:text-foreground/60 transition-colors cursor-pointer"
      style={{ fontFamily: "var(--font-geist-mono)" }}
    >
      {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
    </button>
  );
}

/* ── Main component ── */
export default function SDKWorkbench() {
  const [activeIdx, setActiveIdx] = useState(0);
  const lang = LANGS[activeIdx];

  return (
    <div>
      <div className="flex flex-col">
        {/* Header box */}
        <div className="border border-foreground/15 bg-background p-10 md:p-12">
          <div className="inline-flex mb-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="w-[2px] h-[8px]" style={{ backgroundColor: "#2563eb", opacity: i < 4 ? 1 : 0.3 }} />
                ))}
              </div>
              <CyberScramble as="span" className="text-[12px] uppercase tracking-[0.18em] text-foreground/50" style={{ fontFamily: "var(--font-geist-mono)" }}>
                SDK
              </CyberScramble>
            </div>
          </div>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Multi-Language SDK
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[380px] leading-[1.6]">
              Type-safe libraries for Python, TypeScript, and Go. Copy, paste, scrape.
            </p>
          </div>
        </div>

        {/* Install bar */}
        <div className="border border-foreground/15 -mt-[1px] bg-background flex items-center justify-between px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.14em] text-foreground/40" style={{ fontFamily: "var(--font-geist-mono)" }}>Install</span>
            <code className="text-[13px] text-[#60a5fa]" style={{ fontFamily: "var(--font-geist-mono)" }}>
              {lang.install}
            </code>
          </div>
          <CopyBtn text={lang.install} />
        </div>

        {/* IDE Frame */}
        <div className="border border-foreground/15 -mt-[1px] bg-background flex flex-col lg:flex-row">
          {/* File tree (left) */}
          <div className="hidden lg:flex lg:w-[200px] flex-col border-r border-foreground/15 py-3">
            <span className="text-[10px] uppercase tracking-[0.12em] text-foreground/20 px-4 mb-2" style={{ fontFamily: "var(--font-geist-mono)" }}>
              Explorer
            </span>
            {lang.fileTree.map((f, i) => (
              <div
                key={f}
                className={`px-4 py-1.5 text-[12px] cursor-pointer transition-colors ${
                  f === lang.filename ? "text-foreground bg-foreground/[0.06]" : "text-foreground/50 hover:text-foreground/80"
                }`}
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                {f}
              </div>
            ))}
          </div>

          {/* Editor (right) */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Language tabs */}
            <div className="flex items-center border-b border-foreground/15 px-4">
              {LANGS.map((l, i) => (
                <button
                  key={l.id}
                  onClick={() => setActiveIdx(i)}
                  className={`relative flex items-center gap-2 px-4 py-3 text-[12px] font-medium transition-colors cursor-pointer ${
                    i === activeIdx ? "text-foreground" : "text-foreground/50 hover:text-foreground/80"
                  }`}
                  style={{ fontFamily: "var(--font-geist-mono)" }}
                >
                  {l.icon}
                  {l.label}
                  {i === activeIdx && (
                    <motion.div
                      layoutId="sdk-tab"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563eb]"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                </button>
              ))}
              <div className="ml-auto">
                <CopyBtn text={lang.code} />
              </div>
            </div>

            {/* Breadcrumb */}
            <div className="px-4 py-2 text-[10px] text-foreground/15 border-b border-white/[0.04]" style={{ fontFamily: "var(--font-geist-mono)" }}>
              {lang.breadcrumb}
            </div>

            {/* Code area */}
            <div className="overflow-x-auto py-4 min-h-[400px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={lang.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <CyberScramble as="div">
                    <table className="w-full border-collapse" style={{ fontFamily: "var(--font-geist-mono)" }}>
                      <tbody>
                        {lang.code.split("\n").map((line, i) => {
                          const spans = tokenize(line);
                          return (
                            <tr key={i} className="leading-[1.7] group">
                              <td className="select-none text-right pr-5 pl-5 text-[12px] text-foreground/[0.12] align-top w-[1%] whitespace-nowrap group-hover:text-foreground/40 transition-colors">
                                {i + 1}
                              </td>
                              <td className="text-[13px] whitespace-pre">
                                {spans.map((s, j) => (
                                  <span key={j} className={s.cls}>{s.text}</span>
                                ))}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </CyberScramble>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Status bar */}
            <div className="flex items-center justify-between px-4 py-1.5 border-t border-white/[0.04] text-[10px] text-foreground/15" style={{ fontFamily: "var(--font-geist-mono)" }}>
              <div className="flex items-center gap-4">
                <span>UTF-8</span>
                <span>{lang.id === "python" ? "Python 3.12" : lang.id === "typescript" ? "TypeScript 5.4" : "Go 1.22"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-[6px] h-[6px] rounded-full bg-green-500/60" />
                <span>Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
