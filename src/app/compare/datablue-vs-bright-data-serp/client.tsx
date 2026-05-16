"use client"

import * as React from "react"

/* ─────────────────────────────────────────────────────────────────
   Compare table data
   ─────────────────────────────────────────────────────────────── */
const COMPARE_ROWS: { label: string; db: string; comp: string }[] = [
  { label: "Price for 50K SERPs / month", db: "$29", comp: "$500+ (enterprise quote)" },
  { label: "Pricing model", db: "Public, self-serve", comp: "Sales call required" },
  { label: "Time to first API key", db: "60 seconds", comp: "Days (KYC + sales)" },
  { label: "Credit expiry", db: "Never", comp: "Monthly commit" },
  { label: "Structured People Also Ask", db: "Yes", comp: "Yes" },
  { label: "AI extraction built-in", db: "Yes", comp: "Add-on / DIY" },
  { label: "MCP server", db: "Yes", comp: "No" },
  { label: "Free tier", db: "5,000 / mo", comp: "Trial (limited)" },
  { label: "Country / locale coverage", db: "100+ countries", comp: "195 countries (largest)" },
  { label: "Avg response time", db: "1.2s", comp: "2–4s" },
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
    title: "Skip the procurement loop",
    body: "Bright Data wants a sales call, MSA, and committed minimum. DataBlue: sign up, copy key, ship.",
    before: (
      <>
        <span className="c"># Bright Data SERP</span>
        {"\n"}
        <span className="c"># 1. Schedule sales call</span>
        {"\n"}
        <span className="c"># 2. Sign MSA + committed spend</span>
        {"\n"}
        <span className="c"># 3. Get zone credentials</span>
      </>
    ),
    after: (
      <>
        <span className="c"># DataBlue</span>
        {"\n"}
        <span className="k">pip</span> install datablue
        {"\n"}
        <span className="c"># key in 60 seconds</span>
      </>
    ),
  },
  {
    num: "02",
    title: "Replace zone credentials with one API key",
    body: "Bright Data uses zone-username / zone-password as a proxy. DataBlue uses one Bearer token and a typed SDK.",
    before: (
      <>
        <span className="k">import</span> requests{"\n"}
        proxy = <span className="s">"http://brd-customer-X-zone-serp:pwd@brd.superproxy.io:33335"</span>{"\n"}
        r = requests.get(<span className="s">"https://www.google.com/search?q=running+shoes&brd_json=1"</span>,{"\n"}
        {"  "}proxies={"{"}<span className="s">"http"</span>: proxy, <span className="s">"https"</span>: proxy{"}"})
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
    title: "Drop the response unwrap",
    body: "Bright Data returns JSON inside a body field. DataBlue returns the parsed SERP at the top level.",
    before: (
      <>
        data = r.json(){"\n"}
        organic = data[<span className="s">"organic"</span>]{"\n"}
        <span className="c"># or, with brd_json=1, raw HTML you parse yourself</span>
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
    "Bright Data has 195 countries — does DataBlue cover the same locales?",
    "We cover the 100+ countries that handle 99% of real SERP demand. If your use case genuinely requires obscure micro-locales (Vatican City, etc.), Bright Data is still the most exhaustive option. For 99% of teams, our coverage is identical in practice.",
  ],
  [
    "Do I have to commit to a yearly contract or minimum spend?",
    "No. DataBlue is monthly, no minimum, cancel anytime. Yearly plans save 20% but are refundable for 30 days. Compare that to Bright Data's typical $500+/month commit with annual MSA.",
  ],
  [
    "Is DataBlue compliant for enterprise procurement (SOC 2, GDPR)?",
    "GDPR yes. SOC 2 Type II is on our roadmap and we publish status updates publicly. If your procurement requires SOC 2 today, that's a fair reason to stay on Bright Data — but most growth-stage teams don't need it for a SERP API.",
  ],
  [
    "What happens if I exceed my monthly credits?",
    "PAYG credits kick in at the same per-credit rate, no overage surcharge. Bright Data typically cuts requests at the commit ceiling and routes you to a sales conversation.",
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
          <span className="label">// Compare · DataBlue vs Bright Data SERP</span>
          <h1
            className="dotfont"
            style={{
              fontSize: "clamp(28px, 3.6vw, 40px)",
              lineHeight: 1,
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            DataBlue vs Bright Data SERP — which SERP API <span className="blue">wins in 2026</span>?
          </h1>
          <p>
            Bright Data has the biggest proxy network on the planet. DataBlue has self-serve
            pricing, sub-second responses, and credits that never expire — for a fraction of the
            cost. Honest head-to-head, including where Bright Data still has the edge.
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
              <b>Self-serve pricing, public.</b> No sales calls, no MSA, no quote. Sign up, get a
              key in 60 seconds, ship today.
            </li>
            <li>
              <b>~95% cheaper at the same volume.</b> Bright Data SERP enterprise contracts start
              around $500/month minimum. DataBlue is $29 for the same 50K SERPs.
            </li>
            <li>
              <b>Cleaner output, no proxy plumbing.</b> Skip zone credentials and brd_json flags. Get
              parsed JSON from a typed SDK.
            </li>
            <li>
              <b>AI-ready by default.</b> Schema extraction and an MCP server ship built-in. Bright
              Data leaves the AI layer to you.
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
                <th>Bright Data SERP</th>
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
            Drop the proxy zone, drop the procurement loop. Below is the exact diff most teams ship
            in their first commit.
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
                    Before · Bright Data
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

      {/* ── When Bright Data might still win ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Honest take</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            When Bright Data might still <span className="blue">win</span>.
          </h2>
          <p>
            Bright Data is the biggest player for a reason. We&apos;ll be honest about where they
            still beat us.
          </p>
        </div>

        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>You need every micro-locale on Earth.</b> Bright Data&apos;s 195-country residential
              network is unmatched. If your business depends on Vatican City or Pitcairn Islands
              SERPs, stay there.
            </li>
            <li>
              <b>Your procurement requires SOC 2 Type II today.</b> We&apos;re working on it but
              don&apos;t have it yet. Bright Data has the full enterprise compliance stack.
            </li>
            <li>
              <b>You also need their broader product line.</b> If you&apos;re using their proxy
              manager, web unlocker, and SERP together, splitting workloads across vendors adds
              friction. We replace SERP, not the entire stack.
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
          <p>50K SERPs/month — typical Bright Data commit vs DataBlue.</p>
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
              $500<span style={{ fontSize: 14, color: "var(--fg-3)" }}>+/mo</span>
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
              Bright Data · enterprise commit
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
            <strong style={{ fontSize: 18 }}>$471/mo · $5,652/year</strong>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "rgba(255,255,255,.55)" }}>
              same volume · self-serve · no MSA · 5K free credits forever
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
            Skip the sales call — <span style={{ color: "#7dd3fc" }}>ship today</span>.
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
            5,000 free credits every month, no credit card. Self-serve pricing, parsed JSON, credits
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
