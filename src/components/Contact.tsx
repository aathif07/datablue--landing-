"use client";

import { motion } from "framer-motion";
import { Mail, BookOpen, Github, MapPin, Clock, Send } from "lucide-react";
import CyberScramble from "./CyberScramble";

const mono = { fontFamily: "var(--font-geist-mono)" };

const PLANS = ["Starter", "Growth", "Enterprise"];
const SERVICES = ["Scraping", "Extraction", "Data APIs"];

/* ── Info card data ── */
const INFO_CARDS = [
  {
    icon: Mail,
    label: "Email Us",
    value: "hello@datablue.dev",
    href: "mailto:hello@datablue.dev",
    detail: "We reply within 4 hours",
  },
  {
    icon: BookOpen,
    label: "Documentation",
    value: "app.datablue.dev/docs",
    href: "https://app.datablue.dev/docs",
    detail: "API reference & guides",
  },
  {
    icon: Github,
    label: "Open Source",
    value: "github.com/databluedev",
    href: "https://github.com/databluedev/WebHarvest",
    detail: "Star us on GitHub",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Global — Remote First",
    href: undefined,
    detail: "195 countries covered",
  },
  {
    icon: Clock,
    label: "Availability",
    value: "24/7 Monitoring",
    href: undefined,
    detail: "99.98% uptime SLA",
  },
];

export default function Contact() {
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
                    style={{ opacity: i % 2 === 0 ? 1 : 0.35 }}
                  />
                ))}
              </div>
              <CyberScramble
                as="span"
                className="text-[12px] uppercase tracking-[0.18em] text-foreground/50"
                style={mono}
              >
                Contact
              </CyberScramble>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Let&apos;s build together
            </h2>
            <p className="text-[14px] text-foreground/80 max-w-[420px] leading-[1.6]">
              Whether you need enterprise scraping or just want to explore —
              we&apos;re here to help you get started.
            </p>
          </div>
        </motion.div>

        {/* ── Info cards row (5 columns) ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 -mt-[1px]">
          {INFO_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                <div
                  className="h-full border border-foreground/15 bg-background p-5 md:p-6 flex flex-col group"
                  style={{ margin: "-0.5px" }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 flex items-center justify-center bg-foreground/[0.06] border border-foreground/15 rounded-md">
                      <Icon className="w-4 h-4 text-foreground/80 group-hover:text-[#2563eb] transition-colors" />
                    </div>
                    <span
                      className="text-[10px] uppercase tracking-[0.12em] text-foreground/50"
                      style={mono}
                    >
                      {card.label}
                    </span>
                  </div>

                  {card.href ? (
                    <a
                      href={card.href}
                      {...(card.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="text-[14px] text-foreground/80 hover:text-foreground transition-colors mb-1.5"
                    >
                      {card.value}
                    </a>
                  ) : (
                    <span className="text-[14px] text-foreground/80 mb-1.5">
                      {card.value}
                    </span>
                  )}

                  <span
                    className="text-[11px] text-foreground/40 mt-auto"
                    style={mono}
                  >
                    {card.detail}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Form section ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="-mt-[1px]"
        >
          <div
            className="border border-foreground/15 bg-background p-8 md:p-10"
            style={{ margin: "-0.5px" }}
          >
            <form
              onSubmit={(e) => e.preventDefault()}
              className="max-w-[900px] mx-auto"
            >
              {/* Row 1: Name + Email + Company */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
                <div>
                  <label
                    className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-2"
                    style={mono}
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full px-4 py-3 text-[13px] text-foreground placeholder-foreground/40 bg-foreground/[0.05] border border-foreground/15 outline-none focus:border-foreground/25 transition-colors"
                  />
                </div>
                <div>
                  <label
                    className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-2"
                    style={mono}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    className="w-full px-4 py-3 text-[13px] text-foreground placeholder-foreground/40 bg-foreground/[0.05] border border-foreground/15 outline-none focus:border-foreground/25 transition-colors"
                  />
                </div>
                <div>
                  <label
                    className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-2"
                    style={mono}
                  >
                    Company
                  </label>
                  <input
                    type="text"
                    placeholder="Optional"
                    className="w-full px-4 py-3 text-[13px] text-foreground placeholder-foreground/40 bg-foreground/[0.05] border border-foreground/15 outline-none focus:border-foreground/25 transition-colors"
                  />
                </div>
              </div>

              {/* Row 2: Plan + Services (side by side) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                <div>
                  <label
                    className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-3"
                    style={mono}
                  >
                    Plan
                  </label>
                  <div className="grid grid-cols-3 gap-0">
                    {PLANS.map((plan) => (
                      <label
                        key={plan}
                        className="flex items-center justify-center gap-2 px-3 py-2.5 cursor-pointer border border-foreground/15 bg-foreground/[0.06] hover:bg-foreground/[0.06] transition-colors"
                        style={{ margin: "-0.5px" }}
                      >
                        <input
                          type="radio"
                          name="plan"
                          value={plan}
                          className="w-3 h-3"
                        />
                        <span
                          className="text-[12px] text-foreground/80"
                          style={mono}
                        >
                          {plan}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label
                    className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-3"
                    style={mono}
                  >
                    Services
                  </label>
                  <div className="grid grid-cols-3 gap-0">
                    {SERVICES.map((service) => (
                      <label
                        key={service}
                        className="flex items-center justify-center gap-2 px-3 py-2.5 cursor-pointer border border-foreground/15 bg-foreground/[0.06] hover:bg-foreground/[0.06] transition-colors"
                        style={{ margin: "-0.5px" }}
                      >
                        <input
                          type="checkbox"
                          name="services"
                          value={service}
                          className="w-3 h-3"
                        />
                        <span
                          className="text-[12px] text-foreground/80"
                          style={mono}
                        >
                          {service}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Message */}
              <div className="mb-5">
                <label
                  className="text-[11px] uppercase tracking-[0.12em] text-foreground/50 block mb-2"
                  style={mono}
                >
                  About your project
                </label>
                <textarea
                  placeholder="Tell us about your scraping needs, expected volume, target sites..."
                  className="w-full px-4 py-3 text-[13px] text-foreground placeholder-foreground/40 bg-foreground/[0.05] border border-foreground/15 outline-none focus:border-foreground/25 transition-colors resize-none"
                  style={{ minHeight: "100px" }}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-8 py-3 text-[13px] font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer rounded-lg"
              >
                <Send className="w-3.5 h-3.5" />
                Send message
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
