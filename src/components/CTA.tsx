"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* ── CTA Section ───────────────────────────────────────────────────── */
export default function CTA() {
  return (
    <div className="relative overflow-hidden py-28 md:py-36">
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(37,99,235,0.08), transparent 70%)" }} />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="max-w-[700px] mx-auto text-center"
      >
        <h2 className="text-[clamp(2.2rem,6vw,4rem)] font-semibold leading-[1.0] tracking-[-0.04em] mb-6">
          Ready to scrape
          <br />
          <span className="text-foreground/65">without limits?</span>
        </h2>

        <p className="text-foreground/60 text-[15px] mb-10 leading-relaxed">
          Join 500+ developers who trust DataBlue for reliable, structured web data.
        </p>

        <div className="inline-flex rounded-lg overflow-hidden">
          <div className="flex items-stretch">
            <a
              href="https://app.datablue.dev/login"
              className="group flex items-center gap-3 px-8 py-4 bg-foreground text-background text-[14px] font-semibold hover:opacity-90 transition-opacity"
            >
              Start Free
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <div className="w-[1px] bg-white/15" />
            <a
              href="https://app.datablue.dev/docs"
              className="group flex items-center gap-3 px-8 py-4 bg-[#111] text-[14px] text-foreground/70 hover:text-foreground hover:bg-[#181818] transition-all"
            >
              View Documentation
              <ArrowUpRight className="w-3.5 h-3.5 text-foreground/50 group-hover:text-foreground transition-colors" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
