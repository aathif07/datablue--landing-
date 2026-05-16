import { ScrollReveal } from "@/components/scroll-reveal"

/* ------------------------------------------------------------------ */
/*  Stats data                                                         */
/* ------------------------------------------------------------------ */

const stats = [
  { value: "24+", label: "APIs" },
  { value: "98.6%", label: "Success Rate" },
  { value: "< 3s", label: "Avg Response" },
]

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function FramerProductivityBoost() {
  return (
    <section className="bg-background px-6 py-16 md:py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl px-8 py-14 md:px-14 md:py-20">
        {/* Dark green/teal gradient background (now scoped to the card) */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a1a0a] via-[#0d1f15] to-[#0a0a0a]" />
        {/* Subtle green glow */}
        <div className="absolute left-1/4 top-0 h-[40%] w-[60%] bg-[radial-gradient(ellipse_at_center,_rgba(45,212,168,0.12)_0%,_transparent_70%)]" />

        <div className="relative z-10 grid items-start gap-12 md:grid-cols-2 md:gap-16">
          {/* ── Left column: text + stats ── */}
          <ScrollReveal>
            <div className="flex flex-col">
              {/* Badge */}
              <span className="mb-6 inline-block w-fit rounded-full border border-white/[0.12] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                Productivity Boost
              </span>

              {/* Title */}
              <h2
                className="font-[family-name:var(--font-dot)] uppercase leading-[1.1] text-white"
                style={{ fontSize: "clamp(32px, 4vw, 48px)", letterSpacing: "-0.025em" }}
              >
                Measure Real-Time
                <br />
                Results
              </h2>

              {/* Description */}
              <p className="mt-5 max-w-md text-base leading-relaxed text-white/50">
                Instantly track pages scraped, jobs completed, and the true
                throughput of every API call.
              </p>

              {/* Divider */}
              <div className="mt-8 border-t border-white/[0.08]" />

              {/* Stats row */}
              <div className="mt-8 grid grid-cols-3 gap-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <p
                      className="font-[family-name:var(--font-dot)] text-white"
                      style={{ fontSize: "clamp(32px, 3.2vw, 48px)" }}
                    >
                      {stat.value}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* ── Right column: chart screenshot ── */}
          <ScrollReveal variant="right">
            <div className="overflow-hidden rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
              <img
                src="/landing/screenshots/productivity-chart.png"
                alt="DataBlue real-time metrics chart showing cumulative and daily signups"
                className="h-auto w-full rounded-xl"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
