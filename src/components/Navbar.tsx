"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import dynamic from "next/dynamic";

const SearchPills = dynamic(() => import("./SearchPills"), { ssr: false });
const ThemeToggle = dynamic(() => import("./ui/toggle-theme"), { ssr: false });

/* ── Nav links ─────────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Process", href: "#process" },
  { label: "Metrics", href: "#metrics" },
  { label: "Pricing", href: "#pricing" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQs", href: "#faqs" },
  { label: "Contact", href: "#contact" },
  { label: "Docs", href: "/docs" },
] as const;

/* ── Navbar ────────────────────────────────────────────────────────── */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Listen for toggle-menu event from Hero cell */
  useEffect(() => {
    const handler = () => setMenuOpen((o) => !o);
    window.addEventListener("toggle-menu", handler);
    return () => window.removeEventListener("toggle-menu", handler);
  }, []);

  /* Lock body scroll when menu is open */
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      {/* ── Top bar ── */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 sm:px-12 md:px-16 py-5 transition-[background-color,backdrop-filter] duration-300 ${
          scrolled
            ? "bg-background/80 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        {/* Spacer (logo moved to Hero cell) */}
        <div />

        {/* Desktop pill nav — absolutely centered */}
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
          <SearchPills
            items={[
              { label: "Services" },
              { label: "Pricing" },
              { label: "FAQs" },
              { label: "Docs" },
            ]}
            onSelect={(i) => {
              const targets = ["#services", "#pricing", "#faqs", "/docs"];
              if (i === 3) {
                window.location.href = "/docs";
                return;
              }
              document.querySelector(targets[i])?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </div>

        {/* Theme + Menu (hidden on lg, shown in Hero cell instead) */}
        <div className="flex items-center gap-3 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 px-6 py-2.5 text-[14px] text-foreground/90 cursor-pointer bg-transparent border border-foreground/[0.1] rounded-lg outline-none"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            Menu
            <span className="text-foreground/60 ml-0.5 text-[16px] leading-none">
              {menuOpen ? <X size={14} strokeWidth={1.5} /> : <Plus size={14} strokeWidth={1.5} />}
            </span>
          </button>
        </div>
      </motion.nav>

      {/* ── Fullscreen menu overlay ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="fixed inset-0 z-40 bg-[#050505]/95 backdrop-blur-xl flex flex-col"
          >
            {/* spacer so content doesn't go behind nav */}
            <div className="h-[72px] shrink-0" />

            {/* links */}
            <nav className="flex-1 flex flex-col justify-center items-center gap-1 px-6 overflow-y-auto">
              {NAV_LINKS.map((link, i) => (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.06 * i,
                      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
                    }}
                    className="text-[clamp(1.5rem,4vw,2.75rem)] font-semibold tracking-[-0.03em] text-foreground/80 hover:text-foreground transition-colors duration-200 py-2 md:py-3"
                  >
                    {link.label}
                  </motion.a>
              ))}
            </nav>

            {/* footer inside overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="px-6 sm:px-12 md:px-16 py-8 text-[12px] text-foreground/30 tracking-wide"
            >
              &copy; {new Date().getFullYear()} DataBlue. All rights reserved.
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
