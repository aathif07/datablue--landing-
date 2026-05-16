import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "What we shipped. Product updates, new endpoints, bug fixes and performance wins from the DataBlue team.",
}

type Tag = "NEW" | "IMPROVED" | "FIXED"

const TAG_STYLES: Record<Tag, { bg: string; color: string; border: string }> = {
  NEW: { bg: "rgba(34, 197, 94, .12)", color: "#16a34a", border: "rgba(34, 197, 94, .3)" },
  IMPROVED: { bg: "var(--blue-soft)", color: "var(--blue)", border: "rgba(37, 99, 235, .25)" },
  FIXED: { bg: "rgba(251, 191, 36, .14)", color: "#b45309", border: "rgba(251, 191, 36, .35)" },
}

const ENTRIES: {
  date: string
  version: string
  tag: Tag
  title: string
  bullets: string[]
}[] = [
  {
    date: "2026-04-22",
    version: "v1.4.0",
    tag: "NEW",
    title: "Google Shopping endpoint + MCP server v2",
    bullets: [
      "/v1/shopping ships GA — product cards, prices, merchants, ratings.",
      "MCP server v2 with streaming responses and tool-call cost preview.",
      "Node SDK now auto-retries on 429 with proper Retry-After honoring.",
    ],
  },
  {
    date: "2026-03-28",
    version: "v1.3.0",
    tag: "IMPROVED",
    title: "Faster SERP responses + bigger free tier",
    bullets: [
      "Median /v1/serp latency cut from 1.6s to 1.2s globally.",
      "Free tier bumped from 1,000 to 5,000 credits per month.",
      "Added 4 new SERP locations (Vietnam, Egypt, Chile, Norway).",
    ],
  },
  {
    date: "2026-02-18",
    version: "v1.2.1",
    tag: "FIXED",
    title: "Knowledge graph parsing + AI extract retries",
    bullets: [
      "Fixed knowledge_graph dropping when entity has no Wikipedia source.",
      "AI extract no longer double-charges credits on retry after timeout.",
      "Improved error messages for malformed extraction schemas.",
    ],
  },
  {
    date: "2026-02-04",
    version: "v1.2.0",
    tag: "NEW",
    title: "Ruby SDK + bring-your-own LLM",
    bullets: [
      "Official Ruby gem — `gem install datablue`. Mirrors the Python API.",
      "BYO-LLM for /v1/extract: connect your OpenAI / Anthropic / Groq key.",
      "New People Also Search For block in SERP responses.",
    ],
  },
  {
    date: "2026-01-15",
    version: "v1.1.0",
    tag: "IMPROVED",
    title: "Cleaner JSON schema across all endpoints",
    bullets: [
      "Consistent snake_case keys everywhere (organic, people_also_ask, ads).",
      "Removed legacy fields and undocumented internal flags from responses.",
      "Public TypeScript types now exported from @datablue/sdk.",
    ],
  },
]

export default function ChangelogPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 96 }}>
        <SerpRevealMount />

        {/* ── Hero ── */}
        <section className="full" style={{ padding: "48px 28px 24px" }}>
          <div className="eyebrow">
            <span className="label">// Changelog</span>
            <h1
              className="dotfont"
              style={{
                fontSize: "clamp(28px, 3.6vw, 40px)",
                lineHeight: 1,
                textAlign: "center",
                maxWidth: 880,
              }}
            >
              What we <span className="blue">shipped</span>.
            </h1>
            <p>
              Public, dated, honest. Every release and bug fix that ships to production lands here
              within 24 hours.
            </p>
          </div>
        </section>

        {/* ── Entries ── */}
        <section className="full" style={{ padding: "32px 28px 80px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 820,
              margin: "0 auto",
            }}
          >
            {ENTRIES.map((entry) => {
              const ts = TAG_STYLES[entry.tag]
              return (
                <article
                  key={entry.version}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: 14,
                    background: "var(--bg-2)",
                    padding: "22px 24px 20px",
                  }}
                >
                  <header
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                      marginBottom: 12,
                    }}
                  >
                    <time
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: 11,
                        color: "var(--fg-3)",
                        letterSpacing: ".12em",
                        textTransform: "uppercase",
                      }}
                    >
                      {entry.date}
                    </time>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: 11,
                        color: "var(--fg-2)",
                        padding: "3px 8px",
                        border: "1px solid var(--line)",
                        borderRadius: 6,
                        background: "var(--bg)",
                      }}
                    >
                      {entry.version}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: 10,
                        letterSpacing: ".18em",
                        textTransform: "uppercase",
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: ts.bg,
                        color: ts.color,
                        border: `1px solid ${ts.border}`,
                        fontWeight: 600,
                      }}
                    >
                      {entry.tag}
                    </span>
                  </header>

                  <h2
                    className="dotfont"
                    style={{
                      fontSize: "clamp(20px, 2.4vw, 26px)",
                      lineHeight: 1.1,
                      color: "var(--fg)",
                      marginBottom: 12,
                    }}
                  >
                    {entry.title}
                  </h2>

                  <ul
                    className="feat-bullets"
                    style={{ marginTop: 4 }}
                  >
                    {entry.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>

          <p
            style={{
              maxWidth: 820,
              margin: "32px auto 0",
              textAlign: "center",
              fontFamily: "var(--mono)",
              fontSize: 12,
              color: "var(--fg-3)",
              letterSpacing: ".08em",
            }}
          >
            Older entries archived in our{" "}
            <a href="https://github.com/datablue/changelog" style={{ color: "var(--blue)" }}>
              GitHub history
            </a>
            .
          </p>
        </section>
      </main>
      <SerpFooter />
    </>
  )
}
