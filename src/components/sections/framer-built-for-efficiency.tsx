import { ScrollReveal } from "@/components/scroll-reveal"
import { ArrowRight, Grip, Sparkles } from "lucide-react"
import Link from "next/link"

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function FramerBuiltForEfficiency() {
  return (
    <section className="bg-background px-6 py-20 md:py-28">
      {/* ── Section header (centered) ── */}
      <ScrollReveal>
        <div className="mx-auto mb-16 max-w-2xl text-center md:mb-20">
          <span className="mb-4 inline-block rounded-full border border-border bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Core Features
          </span>
          <h2
            className="font-[family-name:var(--font-dot)] uppercase leading-[1.1]"
            style={{ fontSize: "clamp(32px, 4vw, 48px)", letterSpacing: "-0.025em" }}
          >
            Built for Efficiency
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
            Automate smarter with tools that make real business impact every day.
          </p>
        </div>
      </ScrollReveal>

      {/* ── Block 1: Time Saver (text left, image right) ── */}
      <div className="mx-auto mb-0 max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          {/* Text */}
          <ScrollReveal variant="left">
            <div>
              <span className="mb-4 inline-block rounded-full border border-border bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Time Saver
              </span>
              <h3
                className="font-[family-name:var(--font-dot)] uppercase leading-[1.1]"
                style={{ fontSize: "clamp(28px, 3vw, 36px)", letterSpacing: "-0.025em" }}
              >
                Automate Repetitive Data Collection
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Stop writing one-off scrapers for every new source. One API call
                handles the browser, the retries, the proxies, and the
                parsing, you just define what data you want.
              </p>
              <Link
                href="/docs"
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.97]"
              >
                Explore APIs
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Dashboard chart screenshot */}
          <ScrollReveal variant="right">
            <div className="overflow-hidden rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
              <img
                src="/landing/screenshots/dashboard-chart.png"
                alt="DataBlue dashboard showing scraper pages chart with usage statistics"
                className="h-auto w-full rounded-2xl"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>

      <div className="my-20 md:my-24" />

      {/* ── Block 2: No-Code (image left, text right) ── */}
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          {/* Operations table screenshot */}
          <ScrollReveal variant="left">
            <div className="overflow-hidden rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
              <img
                src="/landing/screenshots/operations-table.png"
                alt="DataBlue operations table showing scrape, crawl, extract, search, map, monitor, and data API usage"
                className="h-auto w-full rounded-2xl"
              />
            </div>
          </ScrollReveal>

          {/* Text */}
          <ScrollReveal variant="right">
            <div>
              <span className="mb-4 inline-block rounded-full border border-border bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                No-Code
              </span>
              <h3
                className="font-[family-name:var(--font-dot)] uppercase leading-[1.1]"
                style={{ fontSize: "clamp(28px, 3vw, 36px)", letterSpacing: "-0.025em" }}
              >
                Use Without Technical Skills
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Anyone on your team can pull data, no setup, no code,
                no learning curve required.
              </p>

              {/* Divider */}
              <div className="mt-8 border-t border-border" />

              {/* Sub-features — side by side */}
              <div className="mt-8 grid grid-cols-2 gap-6">
                <div>
                  <Grip className="mb-3 h-5 w-5 text-emerald-500" />
                  <p className="font-[family-name:var(--font-dot)] text-[13px] uppercase tracking-wide text-foreground">
                    Dashboard + Configure
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Run scrapes visually
                  </p>
                </div>

                <div>
                  <Sparkles className="mb-3 h-5 w-5 text-emerald-500" />
                  <p className="font-[family-name:var(--font-dot)] text-[13px] uppercase tracking-wide text-foreground">
                    One-Click Export
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Download as JSON, CSV, or Markdown
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
