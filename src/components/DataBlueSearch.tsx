"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import {
  X, FileText, Globe, Route, Smartphone, Timer, Hourglass, 
  Scissors, Tag, Hash, Layers, FolderTree, Activity, Shield, 
  ExternalLink, Search, Code2, ArrowRight, LayoutGrid, Map as MapIcon, 
  Network
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MODES = [
  { id: "Search", label: "Search", icon: Search },
  { id: "Scrape", label: "Scrape", icon: LayoutGrid },
  { id: "Map", label: "Map", icon: MapIcon },
  { id: "Crawl", label: "Crawl", icon: Network },
] as const;

export type ScrapeMode = (typeof MODES)[number]["id"];

export interface ScrapeConfig {
  formats: string[];
  onlyMainContent: boolean;
  mobile: boolean;
  waitFor: number;
  timeout: number;
  excludeTags: string[];
  includeTags: string[];
  cssSelector: string;
  // Search
  numResults: number;
  engine: string;
  // Crawl
  maxPages: number;
  maxDepth: number;
  concurrency: number;
  crawlStrategy: string;
  allowExternalLinks: boolean;
  respectRobotsTxt: boolean;
  includePaths: string[];
  excludePaths: string[];
  // Map
  searchFilter: string;
  limit: number;
  includeSubdomains: boolean;
  useSitemap: boolean;
}

export default function DataBlueSearch({
  onSubmit, loading, onModeChange, activeMode: controlledMode,
}: {
  onSubmit?: (url: string, mode: ScrapeMode, config?: ScrapeConfig) => void;
  loading?: boolean;
  onModeChange?: (mode: ScrapeMode) => void;
  activeMode?: ScrapeMode;
} = {}) {
  const [value, setValue] = useState("");
  const [internalMode, setInternalMode] = useState<ScrapeMode>("Scrape");
  const [isFocused, setIsFocused] = useState(false);

  // Config states
  const [formats, setFormats] = useState<string[]>(["markdown"]);
  const [onlyMainContent, setOnlyMainContent] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [waitFor, setWaitFor] = useState("0");
  const [timeout, setTimeout_] = useState("30000");
  const [excludeTags, setExcludeTags] = useState<string[]>([]);
  const [includeTags, setIncludeTags] = useState<string[]>([]);
  const [cssSelector, setCssSelector] = useState("");
  const [numResults, setNumResults] = useState("10");
  const [engine, setEngine] = useState("google");
  const [maxPages, setMaxPages] = useState("100");
  const [maxDepth, setMaxDepth] = useState("3");
  const [concurrency, setConcurrency] = useState("3");
  const [crawlStrategy, setCrawlStrategy] = useState("bfs");
  const [allowExternalLinks, setAllowExternalLinks] = useState(false);
  const [respectRobotsTxt, setRespectRobotsTxt] = useState(true);
  const [includePaths, setIncludePaths] = useState<string[]>([]);
  const [excludePaths, setExcludePaths] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [limit, setLimit] = useState("100");
  const [includeSubdomains, setIncludeSubdomains] = useState(true);
  const [useSitemap, setUseSitemap] = useState(true);

  const num = (v: string, fallback: number, max: number) => Math.min(max, Math.max(0, Number(v) || fallback));

  const currentMode = controlledMode || internalMode;
  const isSearch = currentMode === "Search";
  const isScrape = currentMode === "Scrape";
  const isCrawl = currentMode === "Crawl";
  const isMap = currentMode === "Map";

  const getConfig = (): ScrapeConfig => ({
    formats, onlyMainContent, mobile,
    waitFor: num(waitFor, 0, 30000), timeout: num(timeout, 30000, 60000),
    excludeTags, includeTags, cssSelector,
    numResults: num(numResults, 10, 100), engine,
    maxPages: num(maxPages, 100, 1000), maxDepth: num(maxDepth, 3, 10),
    concurrency: num(concurrency, 3, 10), crawlStrategy,
    allowExternalLinks, respectRobotsTxt, includePaths, excludePaths,
    searchFilter, limit: num(limit, 100, 5000), includeSubdomains, useSitemap,
  });

  const handleModeSelect = (mode: ScrapeMode) => {
    setInternalMode(mode);
    onModeChange?.(mode);
  };

  return (
    <div className="w-full max-w-[620px]">
      <motion.div 
        animate={{ 
          boxShadow: isFocused 
            ? "0 0 0 1px rgba(26,60,255,0.1), 0 20px 60px rgba(26,60,255,0.08)" 
            : "0 8px 32px rgba(0,0,0,0.02)" 
        }}
        className={cn(
          "relative rounded-[18px] border transition-all duration-300 overflow-hidden",
          isFocused 
            ? "border-[#1a3cff]/40 dark:border-[#6a82ff]/50 shadow-xl" 
            : "border-serp-line/60 dark:border-white/[0.12]"
        )}
      >
        {/* Input Area: Slightly lighter background */}
        <div className="flex items-center px-5 pt-3 pb-1 gap-3.5 bg-white dark:bg-[#0d0d0f]">
          <Globe className={cn(
            "size-3.5 transition-all duration-500",
            isFocused ? "text-[#1a3cff] dark:text-[#6a82ff] opacity-100" : "text-serp-fg-4 dark:text-white/40"
          )} />
          <input 
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (value.trim()) onSubmit?.(value.trim(), currentMode, getConfig());
              }
            }}
            placeholder={
              isSearch ? "Search anything..." : 
              isScrape ? "news.ycombinator.com" :
              isMap ? "coffee shops in London" :
              "docs.datablue.dev"
            }
            className="w-full bg-transparent border-none text-[14.5px] font-sans focus:outline-none placeholder:text-serp-fg-4/30 dark:placeholder:text-white/25 h-[30px] text-serp-fg tracking-tight"
          />
          {/* Shortcut hint */}
          <div className={cn(
            "hidden sm:flex items-center gap-1.5 transition-opacity duration-300",
            isFocused ? "opacity-100" : "opacity-0"
          )}>
            <span className="text-[10px] font-mono text-serp-fg-4/40 dark:text-white/30 px-1.5 py-0.5 border border-serp-line/30 dark:border-white/10 rounded-md uppercase tracking-tighter bg-white dark:bg-white/[0.02]">Enter</span>
          </div>
        </div>

        {/* Action Toolbar: Refined Two-Tone look */}
        <div className="px-2.5 pb-2.5 pt-1 flex items-center justify-between gap-3 bg-[#f9f9fb] dark:bg-[#141417] border-t border-serp-line/30 dark:border-white/5">
          {/* Mode Selector: Tighter & Cleaner */}
          <div className="flex items-center gap-0.5">
            {MODES.map((mode) => {
              const active = currentMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => handleModeSelect(mode.id)}
                  className={cn(
                    "relative flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[11.5px] font-sans font-semibold tracking-tight transition-all duration-200 cursor-pointer whitespace-nowrap",
                    active 
                      ? "text-foreground" 
                      : "text-muted-foreground/50 hover:text-foreground dark:text-serp-fg-4/50 dark:hover:text-white"
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="active-mode-pill"
                      className="absolute inset-0 bg-white dark:bg-white/[0.1] rounded-[7px] shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.03] dark:ring-white/[0.08] z-0"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <mode.icon className={cn(
                    "size-3 relative z-10 transition-colors duration-300", 
                    active ? "text-[#1a3cff] dark:text-[#6a82ff]" : "opacity-30 dark:opacity-20"
                  )} />
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>

          {/* Submit Button: Compact & Professional */}
          <button 
            type="button"
            disabled={loading}
            onClick={() => value.trim() && onSubmit?.(value.trim(), currentMode, getConfig())}
            className={cn(
              "flex h-7.5 w-11 shrink-0 items-center justify-center rounded-[8px] bg-[#0b0b0e] dark:bg-white text-white dark:text-black transition-all duration-300 hover:opacity-90 active:scale-95 disabled:opacity-50 cursor-pointer shadow-sm",
              loading && "animate-pulse"
            )}
          >
            {loading ? (
              <div className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ArrowRight className="size-3.5" />
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
