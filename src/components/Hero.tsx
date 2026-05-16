"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Star, Plus } from "lucide-react";
import DataBlueSearch from "./DataBlueSearch";
import CyberScramble from "./CyberScramble";
import dynamic from "next/dynamic";

const AsciiWave = dynamic(() => import("./AsciiWave"), { ssr: false });
const CellAnim = dynamic(() => import("./CellAnim"), { ssr: false });
const ThemeToggle = dynamic(() => import("./ui/toggle-theme"), { ssr: false });

/* ── Staggered fade-up variant ── */
const fade = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: 0.15 + i * 0.08,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export default function Hero() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const hasSession = document.cookie.includes("wh_token=");
    setLoggedIn(hasSession);
  }, []);

  return (
    <div className="relative z-10 flex flex-col items-center pt-[110px] pb-0">

      {/* ── Top-left cell — Logo ── */}
      <div
        className="absolute top-0 left-0 w-[30%] h-[80px] border-t border-r border-b border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center"
        style={{ borderRadius: "0 0 8px 0" }}
      >
        <a href="/" className="flex items-center gap-1 text-[28px] font-semibold tracking-[-0.03em] text-foreground select-none">
          <img src="/logo.png" alt="" className="object-contain" style={{ height: "34px", width: "auto" }} />
          Data<span className="text-[#2563eb]">Blue</span>
        </a>
      </div>

      {/* ── Left tall cell ── */}
      <div
        className="absolute top-[80px] left-0 w-[15%] h-[250px] border-r border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 8px 0" }}
      ><CellAnim type="rings" /></div>

      {/* ── Left inner cell ── */}
      <div
        className="absolute top-[80px] left-[15%] w-[13%] h-[200px] border-r border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 8px 0" }}
      ><CellAnim type="grid" /></div>

      {/* ── Left narrow cell ── */}
      <div
        className="absolute top-[330px] left-0 w-[8%] h-[220px] border-r border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 8px 0" }}
      ><CellAnim type="pulse" /></div>

      {/* ── Top-right cell — Theme + Auth ── */}
      <div
        className="absolute top-0 right-0 w-[30%] h-[80px] border-t border-l border-b border-[rgba(255,255,255,0.1)] hidden lg:flex items-center justify-center gap-4"
        style={{ borderRadius: "0 0 0 8px" }}
      >
        <ThemeToggle />
        {loggedIn ? (
          <a
            href="https://app.datablue.dev/dashboard"
            className="px-5 py-2 text-[13px] font-medium text-background bg-foreground hover:opacity-90 transition-opacity rounded-lg"
          >
            Dashboard
          </a>
        ) : (
          <a
            href="https://app.datablue.dev/login"
            className="px-5 py-2 text-[13px] font-medium text-background bg-foreground hover:opacity-90 transition-opacity rounded-lg"
          >
            Sign In
          </a>
        )}
      </div>

      {/* ── Right inner cell ── */}
      <div
        className="absolute top-[80px] right-[15%] w-[13%] h-[200px] border-l border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 0 8px" }}
      ><CellAnim type="matrix" /></div>

      {/* ── Right narrow cell ── */}
      <div
        className="absolute top-[330px] right-0 w-[8%] h-[220px] border-l border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 0 8px" }}
      ><CellAnim type="orbit" /></div>

      {/* ── Right tall cell ── */}
      <div
        className="absolute top-[80px] right-0 w-[15%] h-[250px] border-l border-b border-[rgba(255,255,255,0.1)] hidden lg:block overflow-hidden"
        style={{ borderRadius: "0 0 0 8px" }}
      ><CellAnim type="wave" /></div>


      <div className="flex flex-col items-center text-center w-full mx-auto">
        {/* ── Headline ── */}
        <motion.h1
          custom={0}
          variants={fade}
          initial="hidden"
          animate="show"
          className="text-[clamp(2rem,5vw,3.5rem)] font-light leading-[1.1] tracking-[-0.02em] mb-0 text-foreground/90"
        >
          Scrape any website.
        </motion.h1>

        {/* ── Content area ── */}
        <motion.div
          custom={1}
          variants={fade}
          initial="hidden"
          animate="show"
          className="relative w-full px-10 pt-2 pb-10 flex flex-col items-center text-center"
        >

          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-light leading-[1.1] tracking-[-0.02em] mb-6">
            Get <span className="text-[#2563eb]">structured data</span> back.
          </h1>

          {/* Subtitle */}
          <p className="text-[14px] text-foreground/80 max-w-[400px] leading-[1.7] mb-8">
            Open-source scraping platform with 5-tier anti-bot bypass,
            AI extraction, and 10+ data APIs.
          </p>

          {/* Search Bar */}
          <DataBlueSearch />
        </motion.div>

      </div>

      {/* ── Bottom row: cells connected to the grid ── */}
      <motion.div
        custom={4}
        variants={fade}
        initial="hidden"
        animate="show"
        className="w-full flex items-stretch justify-between mt-20 h-[80px]"
      >
        {/* Rating cell — connected to grid */}
        <div className="relative border-t border-r border-[rgba(255,255,255,0.1)] px-6 py-5 w-[30%] shrink-0 rounded-lg flex items-center justify-center" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
          <div className="flex flex-col items-center gap-1">
            <div className="flex gap-[2px]">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-[15px] h-[15px] fill-amber-500 text-amber-500"
                />
              ))}
            </div>
            <span className="text-[14px] text-foreground/80 font-medium">
              4.9/5 stars (100+Clients)
            </span>
            <CyberScramble
              as="span"
              className="text-[11px] uppercase tracking-[0.15em] text-foreground/50"
              style={{ fontFamily: "var(--font-geist-mono)" }}
            >
              They hit their targets — you&apos;re next.
            </CyberScramble>
          </div>
        </div>

        {/* Middle cell — ASCII wave animation */}
        <div className="flex-1 border-t border-[rgba(255,255,255,0.1)] overflow-hidden relative" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
          <div className="absolute inset-0">
            <AsciiWave />
          </div>
        </div>

        {/* Scroll cell — connected to grid */}
        <div className="relative border-t border-l border-[rgba(255,255,255,0.1)] px-6 py-5 w-[30%] shrink-0 flex items-center justify-center gap-3 rounded-lg" style={{ borderTopLeftRadius: "6px", borderTopRightRadius: "6px" }}>
          <CyberScramble
            as="span"
            className="text-[13px] text-foreground/72"
            style={{ fontFamily: "var(--font-geist-mono)" }}
          >
            Scroll to explore
          </CyberScramble>
          <div className="w-7 h-8 flex items-center justify-center rounded-lg">
            <ArrowDown className="w-3.5 h-3.5 text-foreground/60 animate-gentle-bounce" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}