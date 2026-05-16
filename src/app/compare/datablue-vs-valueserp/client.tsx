"use client"

import * as React from "react"

/* ─────────────────────────────────────────────────────────────────
   Compare table data
   ─────────────────────────────────────────────────────────────── */
const COMPARE_ROWS: { label: string; db: string; comp: string }[] = [
  { label: "Price for 50K SERPs / month", db: "$29", comp: "~$70" },
  { label: "Pricing model", db: "1 SERP = 1 credit", comp: "Per-search billing" },
  { label: "Credit expiry", db: "Never", comp: "Monthly" },
  { label: "Structured People Also Ask", db: "Yes", comp: "Yes" },
  { label: "AI extraction built-in", db: "Yes", comp: "No" },
  { label: "MCP server", db: "Yes", comp: "No" },
  { label: "Free tier", db: "5,000 / mo", comp: "100 / mo" },
  { label: "Avg response time", db: "1.2s", comp: "1.5s" },
  { label: "Batch / scheduled queries", db: "Yes (schedules)", comp: "Yes (batches)" },
  { label: "Active SDKs", db: "Python, Node, MCP", comp: "REST only" },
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
    title: "Swap the HTTP call for an SDK",
    body: "ValueSERP is REST-only. DataBlue gives you a typed Python/Node SDK with the same response surface.",
    before: (
      <>
        <span className="c"># ValueSERP</span>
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
    title: "Replace the GET request",
    body: "Both APIs have similar surfaces. DataBlue&apos;s SDK gives you typed responses and error classes instead of a dict.",
    before: (
      <>
        params = {"{"}<span className="s">"api_key"</span>: <span className="s">"..."</span>, <span className="s">"q"</span>: <span className="s">"running shoes"</span>, <span className="s">"location"</span>: <span className="s">"United States"</span>{"}"}{"\n"}
        r = requests.get(<span className="s">"https://api.valueserp.com/search"</span>, params=params){"\n"}
        data = r.json()
      </>
    ),
    after: (
      <>
        <span className="k">from</span> datablue <span className="k">import</span> DataBlue{"\n"}
        client = DataBlue(api_key=<span className="s">"db_..."</span>){"\n"}
        results = client.serp(q=<span className="s">"running shoes"</span>, location=<span className="s">"United States"</span>)
      </>
    ),
  },
  {
    num: "03",
    title: "Map the response keys",
    body: "ValueSERP nests results under organic_results. DataBlue uses organic. We publish a one-page field map in the docs.",
    before: (
      <>
        organic = data[<span className="s">"organic_results"</span>]{"\n"}
        paa = data.get(<span className="s">"related_questions"</span>, [])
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
    "Why DataBlue if ValueSERP is already cheap?",
    "Two reasons. First, we're still cheaper at every tier — $29 vs $70 for 50K SERPs. Second, we bundle AI extraction and an MCP server, which means you skip the LLM-orchestration layer most teams build on top of ValueSERP. Cheaper plus more shipped.",
  ],
  [
    "How close are the response shapes?",
    "Very close. ValueSERP uses organic_results / related_questions; we use organic / people_also_ask. Most teams write a 30-line adapter and keep their downstream pipeline untouched.",
  ],
  [
    "Do I lose anything if I switch?",
    "If you rely on ValueSERP-specific JSON keys or their batch CSV exports as-is, those formats differ. We have batch scheduling and exports too, but the file shape will need a one-time mapping. Most teams finish the migration in an afternoon.",
  ],
  [
    "Is the AI extraction extra cost?",
    "Schema-guided extraction costs 5 credits per call (vs 1 for a raw SERP) because LLM tokens cost money. ValueSERP has no equivalent — you'd run those LLM calls yourself anyway. Same total cost, fewer moving parts.",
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
          <span className="label">// Compare · DataBlue vs ValueSERP</span>
          <h1
            className="dotfont"
            style={{
              fontSize: "clamp(28px, 3.6vw, 40px)",
              lineHeight: 1,
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            DataBlue vs ValueSERP — which Google SERP API <span className="blue">wins in 2026</span>?
          </h1>
          <p>
            ValueSERP is the budget classic — REST-only, simple, cheap. DataBlue is even cheaper,
            ships AI extraction and an MCP server, and gives you proper SDKs. Honest head-to-head
            below.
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
              <b>~60% cheaper.</b> $29 vs ~$70 for 50K SERPs/month. Same Google data, better price.
            </li>
            <li>
              <b>AI extraction + MCP server included.</b> ValueSERP gives you SERPs only. We give you
              SERPs plus the layer your AI agents actually need.
            </li>
            <li>
              <b>Typed SDKs, not just REST.</b> Python and Node SDKs with autocomplete and typed
              error classes. ValueSERP is REST-only.
            </li>
            <li>
              <b>Credits never expire.</b> No monthly reset. ValueSERP burns unused searches at the
              start of every month.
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
                <th>ValueSERP</th>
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
            ValueSERP and DataBlue have similar APIs. Below is the exact diff most teams ship in
            their first commit.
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
                    Before · ValueSERP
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

      {/* ── When ValueSERP might still win ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Honest take</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            When ValueSERP might still <span className="blue">win</span>.
          </h2>
          <p>
            ValueSERP has been around a long time and earned its reputation. Here&apos;s when
            it&apos;s genuinely the right call.
          </p>
        </div>

        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>You don&apos;t care about AI tooling.</b> If you have your own LLM pipeline and just
              need clean Google SERPs, ValueSERP&apos;s no-frills approach is fine. We bundle more,
              but you&apos;d be paying for things you won&apos;t use.
            </li>
            <li>
              <b>You&apos;re happy with REST-only.</b> If your stack is curl and bash scripts,
              ValueSERP&apos;s simplicity is a feature, not a bug.
            </li>
            <li>
              <b>You already have CSV batch exports working.</b> Their batch system is mature; ours
              works but the file format will need a one-time mapping.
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
          <p>50K SERPs/month — typical ValueSERP plan vs DataBlue Starter.</p>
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
              $70<span style={{ fontSize: 14, color: "var(--fg-3)" }}>/mo</span>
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
              ValueSERP · 50K plan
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
            <strong style={{ fontSize: 18 }}>$41/mo · $492/year</strong>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "rgba(255,255,255,.55)" }}>
              same volume · AI tooling included · 5K free credits forever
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
            5,000 free credits every month, no credit card. Cheaper than ValueSERP, with AI
            extraction and an MCP server included.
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
