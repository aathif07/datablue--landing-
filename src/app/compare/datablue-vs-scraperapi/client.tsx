"use client"

import * as React from "react"

/* ─────────────────────────────────────────────────────────────────
   Compare table data
   ─────────────────────────────────────────────────────────────── */
const COMPARE_ROWS: { label: string; db: string; comp: string }[] = [
  { label: "Price for 50K Google SERPs / month", db: "$29", comp: "~$149" },
  { label: "Credits per Google SERP", db: "1", comp: "25 (premium multiplier)" },
  { label: "Output", db: "Parsed JSON", comp: "Raw HTML (you parse)" },
  { label: "Structured People Also Ask", db: "Yes", comp: "DIY from HTML" },
  { label: "AI extraction built-in", db: "Yes", comp: "No" },
  { label: "MCP server", db: "Yes", comp: "No" },
  { label: "Free tier", db: "5,000 SERPs / mo", comp: "5,000 credits = ~200 Google SERPs" },
  { label: "Avg response time", db: "1.2s", comp: "3–6s for SERPs" },
  { label: "Best at", db: "Google SERP", comp: "General-purpose web scraping" },
  { label: "Credit expiry", db: "Never", comp: "Monthly reset" },
]

/* ─────────────────────────────────────────────────────────────────
   Migration steps — before/after code blocks
   ─────────────────────────────────────────────────────────────── */
const MIGRATION_STEPS: {
  num: string
  title: string
  body: string
  before: React.ReactNode
  after: React.ReactNode
}[] = [
  {
    num: "01",
    title: "Drop the URL-encoded proxy call",
    body: "ScraperAPI is a fetch-and-return-HTML proxy. DataBlue gives you a typed SDK with parsed JSON.",
    before: (
      <>
        <span className="c"># ScraperAPI</span>
        {"\n"}
        <span className="k">import</span> requests
      </>
    ),
    after: (
      <>
        <span className="c"># DataBlue</span>
        {"\n"}
        <span className="k">pip</span> install datablue
      </>
    ),
  },
  {
    num: "02",
    title: "Replace the URL with a method call",
    body: "Stop encoding Google URLs and stop paying the 25-credit premium for autoparse. Just call .serp().",
    before: (
      <>
        url = <span className="s">"https://www.google.com/search?q=running+shoes"</span>{"\n"}
        r = requests.get({"\n"}
        {"  "}<span className="s">"https://api.scraperapi.com"</span>,{"\n"}
        {"  "}params={"{"}<span className="s">"api_key"</span>: <span className="s">"..."</span>, <span className="s">"url"</span>: url, <span className="s">"autoparse"</span>: <span className="s">"true"</span>{"}"},{"\n"}
        )
      </>
    ),
    after: (
      <>
        <span className="k">from</span> datablue <span className="k">import</span> DataBlue{"\n"}
        client = DataBlue(api_key=<span className="s">"db_..."</span>){"\n"}
        results = client.serp(q=<span className="s">"running shoes"</span>)
      </>
    ),
  },
  {
    num: "03",
    title: "Skip the HTML parsing layer",
    body: "ScraperAPI returns HTML you have to parse with BeautifulSoup. DataBlue returns structured JSON ready for your pipeline.",
    before: (
      <>
        <span className="k">from</span> bs4 <span className="k">import</span> BeautifulSoup{"\n"}
        soup = BeautifulSoup(r.text, <span className="s">"html.parser"</span>){"\n"}
        organic = [a[<span className="s">"href"</span>] <span className="k">for</span> a <span className="k">in</span> soup.select(<span className="s">"div.g a"</span>)]
      </>
    ),
    after: (
      <>
        organic = results[<span className="s">"organic"</span>]{"\n"}
        paa = results[<span className="s">"people_also_ask"</span>]
      </>
    ),
  },
]

/* ─────────────────────────────────────────────────────────────────
   FAQ — migration-specific
   ─────────────────────────────────────────────────────────────── */
const FAQS: [string, string][] = [
  [
    "ScraperAPI charges 25 credits per Google SERP — does DataBlue do that too?",
    "No. DataBlue is flat: 1 SERP = 1 credit. You don't pay extra for autoparse, render, premium proxies, or geo. The price you see is the price you pay.",
  ],
  [
    "I'm using ScraperAPI for non-Google sites too. Does DataBlue cover those?",
    "We don't. DataBlue is a Google-first SERP API. If your usage is, say, Amazon product pages plus Google SERPs, keep ScraperAPI for Amazon and use DataBlue for SERPs — most teams who do this still come out ahead, since SERPs were the expensive part.",
  ],
  [
    "Do I have to keep BeautifulSoup or Cheerio in my pipeline?",
    "Not for SERPs. We return parsed organic, ads, shopping, PAA, knowledge graph as typed JSON. You delete the parser layer entirely.",
  ],
  [
    "What about CAPTCHAs and proxy management?",
    "All handled internally. You don't pick proxy types, you don't tune retries, and you don't hit a credit cliff when our system has to retry. If we don't return data, you don't pay credits — period.",
  ],
]

/* ─────────────────────────────────────────────────────────────────
   Page client
   ─────────────────────────────────────────────────────────────── */
export function CompareClient() {
  const [openFaq, setOpenFaq] = React.useState<number>(0)

  return (
    <>
      {/* ── Hero ── */}
      <section className="full" style={{ padding: "48px 28px 36px" }}>
        <div className="eyebrow">
          <span className="label">// Compare · DataBlue vs ScraperAPI</span>
          <h1
            className="dotfont"
            style={{
              fontSize: "clamp(28px, 3.6vw, 40px)",
              lineHeight: 1,
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            DataBlue vs ScraperAPI — which Google SERP API <span className="blue">wins in 2026</span>?
          </h1>
          <p>
            ScraperAPI is great for general scraping but charges 25 credits per Google SERP and
            returns raw HTML. DataBlue is a Google-first SERP API: 1 credit per SERP, parsed JSON,
            ~80% cheaper. Honest head-to-head below.
          </p>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              justifyContent: "center",
              marginTop: 4,
            }}
          >
            <a href="/signup" className="btn btn-primary">
              Start Free <span className="arrow">→</span>
            </a>
            <a href="/pricing" className="btn btn-ghost">
              See Pricing
            </a>
          </div>
        </div>
      </section>

      {/* ── TL;DR verdict ── */}
      <section className="full" style={{ padding: "32px 28px" }}>
        <div className="eyebrow">
          <span className="label">// TL;DR</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            Why DataBlue <span className="blue">wins</span>.
          </h2>
        </div>
        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>~80% cheaper for Google SERPs.</b> $29 vs ~$149 at 50K SERPs/month — because
              ScraperAPI charges 25 credits per Google SERP and we charge 1.
            </li>
            <li>
              <b>Parsed JSON, not raw HTML.</b> Skip BeautifulSoup. Get organic, ads, PAA, knowledge
              graph as typed fields.
            </li>
            <li>
              <b>Built for SERP, not general scraping.</b> Faster responses, higher Google success
              rate, and Google verticals (Maps, Shopping, News) ship first.
            </li>
            <li>
              <b>AI-ready out of the box.</b> Schema-guided extraction + MCP server included. No
              autoparse upgrade required.
            </li>
          </ul>
        </div>
      </section>

      {/* ── Side-by-side comparison table ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Side-by-side</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            Feature-by-feature <span className="blue">comparison</span>.
          </h2>
          <p>What you actually care about, not a 50-row marketing matrix.</p>
        </div>

        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: 14,
            background: "var(--bg-2)",
            overflow: "hidden",
            marginTop: 28,
          }}
        >
          <table className="ct">
            <thead>
              <tr>
                <th style={{ width: "40%" }}>Feature</th>
                <th>DataBlue</th>
                <th>ScraperAPI</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.label}>
                  <td style={{ fontFamily: "var(--sans)", fontSize: 13, color: "var(--fg)" }}>
                    {row.label}
                  </td>
                  <td className="us">{row.db}</td>
                  <td>{row.comp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Migration guide ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Migration · 3 steps</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            Switch in <span className="blue">10 minutes</span>.
          </h2>
          <p>
            Stop building Google URLs by hand. Stop parsing HTML. Below is the exact diff most teams
            ship in their first commit.
          </p>
        </div>

        <div style={{ display: "grid", gap: 22, marginTop: 28 }}>
          {MIGRATION_STEPS.map((step) => (
            <div
              key={step.num}
              className="migration-step"
              style={{
                border: "1px solid var(--line)",
                borderRadius: 14,
                background: "var(--bg-2)",
                padding: "22px 24px",
                display: "grid",
                gridTemplateColumns: "minmax(220px, 1fr) 2fr",
                gap: 24,
                alignItems: "start",
              }}
            >
              <div className="feat-text" style={{ gap: 10 }}>
                <span className="num">STEP {step.num}</span>
                <h3 style={{ fontSize: 22 }}>{step.title}</h3>
                <p style={{ fontSize: 14 }}>{step.body}</p>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 10.5,
                      letterSpacing: ".16em",
                      textTransform: "uppercase",
                      color: "var(--fg-3)",
                      marginBottom: 6,
                    }}
                  >
                    Before · ScraperAPI
                  </div>
                  <pre className="codebox" style={{ margin: 0 }}>
                    {step.before}
                  </pre>
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 10.5,
                      letterSpacing: ".16em",
                      textTransform: "uppercase",
                      color: "var(--blue)",
                      marginBottom: 6,
                    }}
                  >
                    After · DataBlue
                  </div>
                  <pre className="codebox" style={{ margin: 0 }}>
                    {step.after}
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── When ScraperAPI might still win ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Honest take</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            When ScraperAPI might still <span className="blue">win</span>.
          </h2>
          <p>
            DataBlue is a Google SERP API, not a general-purpose proxy. Here&apos;s when ScraperAPI
            is genuinely the right tool.
          </p>
        </div>

        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>You&apos;re scraping non-Google sites at scale.</b> Amazon, e-commerce sites,
              forums, news outlets — that&apos;s ScraperAPI&apos;s home turf. We don&apos;t cover it.
            </li>
            <li>
              <b>You need a generic proxy with custom JS rendering.</b> ScraperAPI exposes a flexible
              proxy mode for arbitrary URLs. DataBlue is opinionated and only does Google verticals.
            </li>
            <li>
              <b>Your team wants HTML, not JSON.</b> If your downstream pipeline already eats HTML,
              forcing it through a JSON shape is friction you don&apos;t need.
            </li>
          </ul>
        </div>
      </section>

      {/* ── Real cost calculator illustration ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Real money</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            What teams <span className="blue">actually save</span>.
          </h2>
          <p>50K Google SERPs/month with autoparse on ScraperAPI.</p>
        </div>

        <div
          style={{
            marginTop: 28,
            border: "1px solid var(--line)",
            borderRadius: 14,
            background: "var(--bg-2)",
            padding: "32px 28px",
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            gap: 20,
            alignItems: "center",
            maxWidth: 880,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              className="dotfont"
              style={{ fontSize: 40, color: "var(--fg)", lineHeight: 1, marginBottom: 8 }}
            >
              $149<span style={{ fontSize: 14, color: "var(--fg-3)" }}>/mo</span>
            </div>
            <div
              style={{
                fontFamily: "var(--mono)",
                fontSize: 11,
                letterSpacing: ".14em",
                textTransform: "uppercase",
                color: "var(--fg-3)",
              }}
            >
              ScraperAPI · Business plan
            </div>
          </div>

          <div
            style={{
              fontFamily: "var(--mono)",
              fontSize: 13,
              color: "var(--blue)",
              padding: "8px 14px",
              border: "1px solid var(--line)",
              borderRadius: 999,
              background: "var(--blue-soft)",
            }}
          >
            →
          </div>

          <div style={{ textAlign: "center" }}>
            <div
              className="dotfont"
              style={{ fontSize: 40, color: "var(--blue)", lineHeight: 1, marginBottom: 8 }}
            >
              $29<span style={{ fontSize: 14, color: "var(--fg-3)" }}>/mo</span>
            </div>
            <div
              style={{
                fontFamily: "var(--mono)",
                fontSize: 11,
                letterSpacing: ".14em",
                textTransform: "uppercase",
                color: "var(--fg-3)",
              }}
            >
              DataBlue · Starter plan
            </div>
          </div>

          <div
            className="result"
            style={{
              gridColumn: "1 / -1",
              justifyContent: "center",
              marginTop: 12,
              padding: "16px 20px",
            }}
          >
            <span className="r-ttl">// You save</span>
            <strong style={{ fontSize: 18 }}>$120/mo · $1,440/year</strong>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "rgba(255,255,255,.55)" }}>
              same volume · parsed JSON · 5K free credits forever
            </span>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="faq full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// FAQ</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            Migration <span className="blue">questions</span>.
          </h2>
        </div>

        <div className="faq-list">
          {FAQS.map(([q, a], i) => (
            <div className={`faq-item ${openFaq === i ? "open" : ""}`} key={q}>
              <button
                className="faq-q"
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                aria-expanded={openFaq === i}
              >
                <span>{q}</span>
                <span className="ic">+</span>
              </button>
              <div className="faq-a">
                <div className="faq-a-inner">{a}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="full" style={{ padding: "48px 28px 80px" }}>
        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: 16,
            background: "#0b0b0e",
            color: "#fff",
            padding: "48px 32px",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(28px, 3.6vw, 40px)", lineHeight: 1, marginBottom: 18 }}
          >
            Start free — <span style={{ color: "#7dd3fc" }}>migrate in 10 minutes</span>.
          </h2>
          <p
            style={{
              maxWidth: 560,
              margin: "0 auto 28px",
              color: "rgba(255,255,255,.75)",
              fontSize: 15,
              lineHeight: 1.7,
            }}
          >
            5,000 free credits every month, no credit card. Parsed JSON, 1-credit pricing, credits
            that never expire.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <a
              href="/signup"
              className="btn btn-primary"
              style={{ background: "#fff", color: "#0b0b0e", padding: "14px 22px" }}
            >
              Get Your API Key <span className="arrow">→</span>
            </a>
            <a
              href="/docs"
              className="btn btn-ghost"
              style={{
                background: "transparent",
                color: "#fff",
                borderColor: "rgba(255,255,255,.2)",
              }}
            >
              View Migration Docs
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
