import { MapPin } from "lucide-react"
import { MagicText } from "@/components/ui/magic-text"

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1280px] px-7 pt-14 pb-12 relative overflow-hidden">
      <div className="relative border border-serp-line rounded-2xl bg-[#0b0b0e] text-white p-8 sm:p-10 lg:p-[44px_56px] overflow-hidden">
        {/* Grid background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 20% 30%, #000, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 20% 30%, #000, transparent 70%)",
          }}
        />
        {/* Glow */}
        <div
          aria-hidden="true"
          className="absolute -left-[10%] -top-[40%] w-[60%] h-[80%] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, rgba(26,60,255,.4), transparent 60%)",
            filter: "blur(40px)",
          }}
        />

        <div className="relative z-[1] grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-center">
          {/* ── Left column — copy + CTA ── */}
          <div className="flex flex-col gap-5">
            <div className="font-mono text-[10.5px] tracking-[0.18em] text-white/55 uppercase">
              // Get started
            </div>
            <h2 className="font-[family-name:var(--font-dot)] text-[clamp(22px,2.6vw,34px)] leading-[1.15] font-normal" style={{ textWrap: "balance" }}>
              Ready to build with the
              <br />
              best <span className="text-[#7dd3fc]">Google SERP API</span>?
            </h2>
            <MagicText 
              text="Join the developers, SEO teams, and AI builders who switched to DataBlue for cleaner SERP data, transparent pricing, and an API designed for the AI era. Start free today — 1,000 credits every month, no credit card."
              textClassName="max-w-[540px] text-[14.5px] text-white/75 leading-[1.65]"
            />

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href="/signup"
                className="inline-flex items-center gap-2 bg-white text-[#0b0b0e] px-[22px] py-[14px] rounded-lg text-sm font-medium hover:bg-[#f4f4f4] transition-all whitespace-nowrap animate-serp-cta-glow group"
              >
                Get Your API Key
                <span className="transition-transform duration-[250ms] group-hover:translate-x-[3px]">
                  →
                </span>
              </a>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-white/50 uppercase">
                <a className="hover:text-white transition-colors" href="/docs">
                  View Docs
                </a>
                <span className="text-white/25">·</span>
                <a className="hover:text-white transition-colors" href="/compare">
                  Compare
                </a>
                <span className="text-white/25">·</span>
                <a className="hover:text-white transition-colors" href="/contact">
                  Sales
                </a>
              </div>
            </div>

            <div className="mt-3 pt-4 border-t border-white/[0.08] flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
              {["Free 1,000 credits / month", "No credit card required", "Cancel anytime"].map(
                (label) => (
                  <span key={label} className="inline-flex items-center gap-1.5">
                    <span className="w-[5px] h-[5px] rounded-full bg-[#86efac] shadow-[0_0_0_3px_rgba(134,239,172,.18)]" />
                    {label}
                  </span>
                )
              )}
            </div>
          </div>

          {/* ── Right column — stats grid ── */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: "SOC 2", l: "Type II in progress" },
              { v: "99.9%", l: "Uptime SLA" },
              { v: "40M+", l: "SERPs / month" },
              {
                v: (
                  <span className="flex items-center justify-center h-[28px]">
                    <MapPin size={22} strokeWidth={1.6} />
                  </span>
                ),
                l: "Built in Madurai",
              },
            ].map((t, i) => (
              <div
                key={i}
                className="p-4 lg:p-[18px] border border-white/10 rounded-[10px] bg-white/[0.03] flex flex-col gap-1.5 transition-[background,border-color] duration-200 hover:bg-white/[0.05] hover:border-white/20"
              >
                <div className="font-[family-name:var(--font-dot)] text-white text-[26px] leading-none">
                  {t.v}
                </div>
                <div className="font-mono text-[9.5px] text-white/50 tracking-[0.14em] uppercase">
                  {t.l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
