import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "Compare DataBlue vs Every Google SERP API",
  description:
    "Honest head-to-head comparisons of DataBlue against the 6 most common Google SERP API providers — SerpAPI, DataForSEO, ScraperAPI, Bright Data, ValueSERP, and Oxylabs.",
}

type CompareCard = {
  slug: string
  title: string
  pitch: string
  theirPrice: string
  ourPrice: string
}

const COMPARE_CARDS: CompareCard[] = [
  {
    slug: "datablue-vs-serpapi",
    title: "vs SerpAPI",
    pitch: "Save ~60% on Google SERP scraping. Same JSON shape, credits that never expire.",
    theirPrice: "$75/mo",
    ourPrice: "$29/mo",
  },
  {
    slug: "datablue-vs-dataforseo",
    title: "vs DataForSEO",
    pitch: "Skip the SEO bundling. Pay only for the SERPs you actually run, with no minimums.",
    theirPrice: "$200/mo",
    ourPrice: "$79/mo",
  },
  {
    slug: "datablue-vs-scraperapi",
    title: "vs ScraperAPI",
    pitch: "Structured Google JSON out of the box — no parsing HTML, no proxy bookkeeping.",
    theirPrice: "$149/mo",
    ourPrice: "$49/mo",
  },
  {
    slug: "datablue-vs-bright-data-serp",
    title: "vs Bright Data SERP",
    pitch: "Self-serve pricing without enterprise gatekeeping. Same coverage, friendlier billing.",
    theirPrice: "$500/mo",
    ourPrice: "$99/mo",
  },
  {
    slug: "datablue-vs-valueserp",
    title: "vs ValueSERP",
    pitch: "Better uptime and AI-ready extraction baked in — not bolted on as a separate service.",
    theirPrice: "$99/mo",
    ourPrice: "$49/mo",
  },
  {
    slug: "datablue-vs-oxylabs",
    title: "vs Oxylabs",
    pitch: "Modern API with MCP support, transparent docs, and no annual contract pressure.",
    theirPrice: "$249/mo",
    ourPrice: "$79/mo",
  },
]

export default function CompareHubPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 96 }}>
        <SerpRevealMount />

        {/* Hero */}
        <section
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "48px 24px 24px",
          }}
        >
          <div className="eyebrow reveal">
            <span className="label">// Compare</span>
            <h2 className="dotfont">
              DataBlue vs every <span className="blue">Google SERP API</span>
            </h2>
            <p>
              Honest head-to-head comparisons against the 6 most common Google SERP API
              providers.
            </p>
          </div>
        </section>

        {/* Grid */}
        <section
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "16px 24px 48px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {COMPARE_CARDS.map((card) => (
              <Link
                key={card.slug}
                href={`/compare/${card.slug}`}
                className="reveal-stagger compare-hub-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  padding: 24,
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  background: "var(--bg)",
                  textDecoration: "none",
                  color: "inherit",
                  transition:
                    "transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease",
                }}
              >
                <h3
                  className="dotfont"
                  style={{
                    fontSize: 28,
                    margin: 0,
                    color: "var(--fg)",
                  }}
                >
                  {card.title}
                </h3>
                <p
                  style={{
                    color: "var(--fg-2)",
                    fontSize: 14,
                    lineHeight: 1.55,
                    margin: 0,
                    minHeight: 64,
                  }}
                >
                  {card.pitch}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 10,
                    fontFamily: "var(--mono)",
                    fontSize: 14,
                  }}
                >
                  <span
                    style={{
                      textDecoration: "line-through",
                      color: "var(--fg-3, var(--fg-2))",
                      opacity: 0.7,
                    }}
                  >
                    {card.theirPrice}
                  </span>
                  <span style={{ color: "var(--fg-2)" }}>→</span>
                  <span style={{ color: "var(--blue)", fontWeight: 600 }}>
                    {card.ourPrice}
                  </span>
                </div>
                <span
                  style={{
                    marginTop: "auto",
                    fontFamily: "var(--mono)",
                    fontSize: 12,
                    letterSpacing: ".12em",
                    textTransform: "uppercase",
                    color: "var(--blue)",
                  }}
                >
                  Read full comparison →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* CTA strip */}
        <section
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "24px 24px 96px",
          }}
        >
          <div
            className="reveal"
            style={{
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: "20px 24px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              background: "var(--bg)",
            }}
          >
            <p
              style={{
                margin: 0,
                color: "var(--fg-2)",
                fontSize: 14,
              }}
            >
              Don&apos;t see your provider?
            </p>
            <a
              href="mailto:hello@datablue.dev?subject=Comparison%20request"
              style={{
                fontFamily: "var(--mono)",
                fontSize: 13,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                color: "var(--blue)",
                textDecoration: "none",
              }}
            >
              Tell us → hello@datablue.dev
            </a>
          </div>
        </section>

        <style>{`
          .compare-hub-card:hover {
            transform: translateY(-3px);
            border-color: var(--blue);
            box-shadow: 0 12px 32px -16px rgba(0,0,0,.18);
          }
        `}</style>
      </main>
      <SerpFooter />
    </>
  )
}
