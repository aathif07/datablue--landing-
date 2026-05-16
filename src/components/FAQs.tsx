"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
import CyberScramble from "./CyberScramble";

const mono = { fontFamily: "var(--font-geist-mono)" };

/* ── FAQ data ── */
const FAQS = [
  {
    question: "How does the scraping pipeline work?",
    answer:
      "DataBlue races 5 engines in parallel — HTTP (curl_cffi with multiple TLS profiles), stealth Chromium, Camoufox Firefox, a proprietary stealth engine, and Google cache fallback. First valid response wins. A strategy cache remembers what works per domain so repeat visits are instant.",
  },
  {
    question: "What anti-bot systems can you bypass?",
    answer:
      "Cloudflare, DataDome, PerimeterX, Akamai, and most JavaScript challenge systems. Hard sites automatically get stealth scripts, homepage warm-up, and challenge re-check loops.",
  },
  {
    question: "How does AI extraction work?",
    answer:
      "Send a JSON schema with your scrape request. Our LLM pipeline extracts structured data matching your schema from any page — product prices, article content, contact info, whatever you define.",
  },
  {
    question: "What output formats are supported?",
    answer:
      "JSON, Markdown, HTML, plain text, links, and screenshots. Extract mode returns structured JSON matching your custom schema. All responses include metadata like status code, response time, and content length.",
  },
  {
    question: "How does the credit system work?",
    answer:
      "Every operation costs credits: scrape = 1, crawl = 1 per page, extract = 5 (LLM cost), Google Maps = 3, Google Flights = 2. Subscription credits reset monthly. Pay-as-you-go credits never expire.",
  },
  {
    question: "Can I self-host DataBlue?",
    answer:
      "Yes. DataBlue is fully open-source. Clone the repo, run docker compose up, and you have the full platform — backend, workers, database, and dashboard — on your own infrastructure.",
  },
  {
    question: "What Google data APIs are available?",
    answer:
      "Search, Shopping, Maps, News, Jobs, Images, Flights, and Finance. Plus Amazon Products. Each returns structured JSON with no parsing needed.",
  },
  {
    question: "How do webhooks and monitors work?",
    answer:
      "Set up monitors to track page changes on a schedule. Configure webhooks to receive HMAC-signed payloads when crawls complete, pages change, or alerts trigger. All with automatic retry logic.",
  },
];

/* ── Main FAQs Component ── */
export default function FAQs() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <div>
      <div className="flex flex-col">
        {/* ── Header box ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="border border-foreground/15 bg-background p-10 md:p-12"
        >
          <div className="inline-flex mb-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-[2px]">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="w-[2px] h-[8px] bg-blue-500/80"
                    style={{ opacity: i < 3 ? 1 : 0.3 }}
                  />
                ))}
              </div>
              <CyberScramble
                as="span"
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/50"
                style={mono}
              >
                FAQs
              </CyberScramble>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Questions
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              Answers to the most common questions about how the platform works.
            </p>
          </div>
        </motion.div>

        {/* ── Two-column: support card + accordion ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] -mt-[1px]">
          {/* Left: support card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="h-full border border-foreground/15 bg-background p-8 md:p-10 flex flex-col"
              style={{ margin: "-0.5px" }}
            >
              <span
                className="text-[11px] text-foreground/40 block mb-6"
                style={mono}
              >
                /SUPPORT/
              </span>

              <h3 className="text-[18px] font-semibold tracking-[-0.01em] mb-3">
                Still have questions?
              </h3>

              <p className="text-[13px] leading-[1.65] text-foreground/80 mb-8">
                Can&apos;t find what you&apos;re looking for? Reach out and
                we&apos;ll get back to you within 24 hours.
              </p>

              <a
                href="#contact"
                className="group inline-flex items-center gap-2 text-[13px] font-medium text-foreground/70 hover:text-foreground transition-colors mt-auto"
              >
                Ask a question
                <ArrowUpRight className="w-3.5 h-3.5 text-foreground/30 group-hover:text-foreground transition-colors" />
              </a>
            </div>
          </motion.div>

          {/* Right: accordion items stacked with shared borders */}
          <div className="flex flex-col">
            {FAQS.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.4,
                  delay: 0.05 + i * 0.04,
                  ease: [0.22, 1, 0.36, 1] as [
                    number,
                    number,
                    number,
                    number,
                  ],
                }}
              >
                <div
                  className="border border-foreground/15 bg-background"
                  style={{ margin: "-0.5px" }}
                >
                  <button
                    onClick={() => handleToggle(i)}
                    className="w-full flex items-center justify-between gap-4 px-6 md:px-8 py-5 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className="text-[11px] text-foreground/25 shrink-0"
                        style={mono}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[14px] font-medium tracking-[-0.01em] text-foreground/80 group-hover:text-foreground transition-colors">
                        {faq.question}
                      </span>
                    </div>
                    <span className="shrink-0 w-5 h-5 flex items-center justify-center text-foreground/30 group-hover:text-foreground/50 transition-colors">
                      {openIndex === i ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {openIndex === i && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.3,
                          ease: [0.22, 1, 0.36, 1] as [
                            number,
                            number,
                            number,
                            number,
                          ],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 md:px-8 pb-6 pt-0">
                          <div className="w-full h-[1px] bg-foreground/[0.06] mb-4" />
                          <p className="text-[13px] leading-[1.7] text-foreground/80 pl-[calc(11px+1rem)]">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
