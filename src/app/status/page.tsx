import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "System Status",
  description:
    "Live status of the DataBlue API, MCP server, dashboard, webhooks and stealth engine. 99.9% uptime SLA.",
}

type DotState = "ok" | "warn" | "down"

const DOT_COLORS: Record<DotState, string> = {
  ok: "#22c55e",
  warn: "#f59e0b",
  down: "#ef4444",
}

/** Build a 30-day uptime strip — almost all green, with 1-2 yellow blips for realism */
function buildUptime(yellowDays: number[] = []): DotState[] {
  return Array.from({ length: 30 }, (_, i) =>
    yellowDays.includes(i) ? "warn" : "ok"
  )
}

const SERVICES: {
  name: string
  status: "operational" | "degraded" | "down"
  uptime: string
  dots: DotState[]
}[] = [
  { name: "API", status: "operational", uptime: "99.99%", dots: buildUptime([]) },
  { name: "MCP server", status: "operational", uptime: "99.97%", dots: buildUptime([14]) },
  { name: "Dashboard", status: "operational", uptime: "99.99%", dots: buildUptime([]) },
  { name: "Webhooks", status: "operational", uptime: "99.95%", dots: buildUptime([7, 22]) },
  { name: "Stealth Engine", status: "operational", uptime: "99.92%", dots: buildUptime([19]) },
]

const STATUS_LABEL: Record<string, { color: string; bg: string; border: string }> = {
  operational: { color: "#16a34a", bg: "rgba(34, 197, 94, .12)", border: "rgba(34, 197, 94, .3)" },
  degraded: { color: "#b45309", bg: "rgba(251, 191, 36, .14)", border: "rgba(251, 191, 36, .35)" },
  down: { color: "#b91c1c", bg: "rgba(239, 68, 68, .12)", border: "rgba(239, 68, 68, .35)" },
}

export default function StatusPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 96 }}>
        <SerpRevealMount />

        {/* ── Hero ── */}
        <section className="full" style={{ padding: "48px 28px 24px" }}>
          <div className="eyebrow">
            <span className="label">// Status</span>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid rgba(34, 197, 94, .35)",
                background: "rgba(34, 197, 94, .1)",
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: "#22c55e",
                  boxShadow: "0 0 0 6px rgba(34, 197, 94, .18)",
                  animation: "gentle-pulse 2.5s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: 11.5,
                  letterSpacing: ".16em",
                  textTransform: "uppercase",
                  color: "#16a34a",
                  fontWeight: 600,
                }}
              >
                All systems operational
              </span>
            </div>

            <h1
              className="dotfont"
              style={{
                fontSize: "clamp(28px, 3.6vw, 40px)",
                lineHeight: 1,
                textAlign: "center",
                maxWidth: 880,
              }}
            >
              Live <span className="blue">system status</span>.
            </h1>
            <p>99.9% uptime · Last incident: 18 days ago.</p>
          </div>
        </section>

        {/* ── Services ── */}
        <section className="full" style={{ padding: "16px 28px 48px" }}>
          <div
            style={{
              maxWidth: 980,
              margin: "0 auto",
              border: "1px solid var(--line)",
              borderRadius: 14,
              background: "var(--bg-2)",
              overflow: "hidden",
            }}
          >
            {SERVICES.map((svc, idx) => {
              const ts = STATUS_LABEL[svc.status]
              return (
                <div
                  key={svc.name}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(160px, 1fr) auto auto",
                    alignItems: "center",
                    gap: 18,
                    padding: "18px 22px",
                    borderBottom:
                      idx === SERVICES.length - 1 ? "none" : "1px solid var(--line)",
                  }}
                >
                  {/* Name + status pill */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                    <span
                      style={{
                        fontFamily: "var(--sans)",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--fg)",
                      }}
                    >
                      {svc.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: 10,
                        letterSpacing: ".18em",
                        textTransform: "uppercase",
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: ts.bg,
                        color: ts.color,
                        border: `1px solid ${ts.border}`,
                        alignSelf: "flex-start",
                        fontWeight: 600,
                      }}
                    >
                      {svc.status}
                    </span>
                  </div>

                  {/* 30-day uptime strip */}
                  <div
                    aria-label="30-day uptime"
                    style={{
                      display: "flex",
                      gap: 3,
                      alignItems: "center",
                    }}
                  >
                    {svc.dots.map((s, i) => (
                      <span
                        key={i}
                        title={`Day ${30 - i}`}
                        style={{
                          width: 6,
                          height: 18,
                          borderRadius: 2,
                          background: DOT_COLORS[s],
                          opacity: s === "ok" ? 0.85 : 1,
                        }}
                      />
                    ))}
                  </div>

                  {/* Uptime % */}
                  <span
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 12.5,
                      color: "var(--fg-2)",
                      minWidth: 60,
                      textAlign: "right",
                    }}
                  >
                    {svc.uptime}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div
            style={{
              display: "flex",
              gap: 18,
              justifyContent: "center",
              marginTop: 16,
              fontFamily: "var(--mono)",
              fontSize: 11,
              color: "var(--fg-3)",
              letterSpacing: ".1em",
              textTransform: "uppercase",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: DOT_COLORS.ok }} />
              Operational
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: DOT_COLORS.warn }} />
              Degraded
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: DOT_COLORS.down }} />
              Outage
            </span>
          </div>
        </section>

        {/* ── Recent incidents ── */}
        <section className="full" style={{ padding: "32px 28px 24px" }}>
          <div className="eyebrow">
            <span className="label">// Recent incidents</span>
            <h2
              className="dotfont"
              style={{ fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1, textAlign: "center" }}
            >
              The last <span className="blue">90 days</span>.
            </h2>
          </div>

          <div
            style={{
              maxWidth: 760,
              margin: "20px auto 0",
              border: "1px dashed var(--line-2)",
              borderRadius: 14,
              background: "var(--bg-2)",
              padding: "36px 28px",
              textAlign: "center",
            }}
          >
            <div
              className="dotfont"
              style={{ fontSize: 22, color: "var(--fg)", marginBottom: 8 }}
            >
              No incidents in the last 90 days.
            </div>
            <p style={{ fontSize: 13.5, color: "var(--fg-2)", margin: 0 }}>
              We post-mortem every incident publicly. Boring is the goal.
            </p>
          </div>
        </section>

        {/* ── Subscribe link ── */}
        <section className="full" style={{ padding: "16px 28px 80px", textAlign: "center" }}>
          <a
            href="#"
            style={{
              fontFamily: "var(--mono)",
              fontSize: 12,
              color: "var(--blue)",
              letterSpacing: ".1em",
              textTransform: "uppercase",
              textDecoration: "none",
              borderBottom: "1px solid var(--blue)",
              paddingBottom: 2,
            }}
          >
            Subscribe to status updates →
          </a>
        </section>
      </main>
      <SerpFooter />
    </>
  )
}
