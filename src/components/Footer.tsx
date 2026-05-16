"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FormEvent, useState } from "react";
import ThemeToggle from "@/components/ui/toggle-theme";

/* ── Social icon SVGs ─────────────────────────────────────────────── */
function XIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.11.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

/* ── Data ─────────────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Process", href: "#process" },
  { label: "Metrics", href: "#metrics" },
  { label: "SDK", href: "#sdk" },
  { label: "Infrastructure", href: "#infrastructure" },
  { label: "Pricing", href: "#pricing" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQs", href: "#faqs" },
];

const RESOURCE_LINKS = [
  { label: "Documentation", href: "/docs" },
  { label: "GitHub", href: "https://github.com/databluedev/WebHarvest", external: true },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const SOCIALS = [
  { icon: <XIcon />, label: "X / Twitter", href: "https://x.com/databluedev" },
  { icon: <LinkedInIcon />, label: "LinkedIn", href: "https://linkedin.com/company/datablue" },
  { icon: <GitHubIcon />, label: "GitHub", href: "https://github.com/databluedev/WebHarvest" },
];

/* ── Footer ───────────────────────────────────────────────────────── */
export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Newsletter submit logic
    setEmail("");
  };

  const mono = { fontFamily: "var(--font-geist-mono)" };

  return (
    <footer
      className="relative z-10 border-t border-foreground/15"
      style={{ background: "rgba(255,255,255,0.04)" }}
    >
      <div className="mx-auto max-w-[1500px] px-6 sm:px-12 md:px-16 pt-16 pb-8">
        {/* ── Top area: 2 columns ── */}
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 mb-16">
          {/* ── Left column: Newsletter ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="lg:max-w-[380px] shrink-0"
          >
            <p
              className="text-[12px] uppercase tracking-[0.18em] text-foreground/50 mb-5"
              style={mono}
            >
              Subscribe to our newsletter.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="flex items-stretch rounded-lg border border-foreground/[0.1]">
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1 min-w-0 bg-transparent px-4 py-3 text-[13px] text-foreground/90 placeholder:text-foreground/20 outline-none"
                  style={mono}
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex items-center justify-center px-4 border-l border-foreground/10 text-foreground/65 hover:text-foreground hover:bg-foreground/[0.04] transition-all duration-200 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>

          {/* ── Right column: 3 sub-columns ── */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-8">
            {/* Navigation */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: 0.05,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              <p
                className="text-[11px] uppercase tracking-[0.18em] text-foreground/50 mb-5"
                style={mono}
              >
                /Navigation/
              </p>
              <ul className="flex flex-col gap-2.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[13px] text-foreground/70 hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Resources */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              <p
                className="text-[11px] uppercase tracking-[0.18em] text-foreground/50 mb-5"
                style={mono}
              >
                /Resources/
              </p>
              <ul className="flex flex-col gap-2.5">
                {RESOURCE_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[13px] text-foreground/70 hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Socials */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              <p
                className="text-[11px] uppercase tracking-[0.18em] text-foreground/50 mb-5"
                style={mono}
              >
                /Socials/
              </p>
              <div className="flex gap-3">
                {SOCIALS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="group"
                  >
                    <div className="w-10 h-10 flex items-center justify-center text-foreground/65 group-hover:text-foreground group-hover:bg-foreground/[0.04] transition-all duration-200 rounded-md">
                      {social.icon}
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="border-t border-foreground/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              className="text-[11px] text-foreground/40"
              style={mono}
            >
              &copy;2026 DataBlue.
            </span>
            <a
              href="https://nextjs.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-foreground/40 hover:text-foreground/60 transition-colors duration-200"
              style={mono}
            >
              SQUADCUBE SOLUTIONS PRIVATE LIMITED
            </a>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/databluedev/WebHarvest"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-foreground/40 hover:text-foreground/60 transition-colors duration-200"
              style={mono}
            >
              Open Source
            </a>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
