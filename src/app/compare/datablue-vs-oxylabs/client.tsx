"use client"

import * as React from "react"

/* ─────────────────────────────────────────────────────────────────
   Compare table data
   ─────────────────────────────────────────────────────────────── */
const COMPARE_ROWS: { label: string; db: string; comp: string }[] = [
  { label: "Price for 50K SERPs / month", db: "$29", comp: "$300+ (enterprise)" },
  { label: "Pricing model", db: "Public, self-serve", comp: "Sales call + commit" },
  { label: "Time to first API key", db: "60 seconds", comp: "Days (KYC + onboarding)" },
  { label: "Credit expiry", db: "Never", comp: "Monthly commit" },
  { label: "Structured People Also Ask", db: "Yes", comp: "Yes" },
  { label: "AI extraction built-in", db: "Yes", comp: "Add-on (OxyCopilot)" },
  { label: "MCP server", db: "Yes", comp: "No" },
  { label: "Free tier", db: "5,000 / mo", comp: "7-day trial" },
  { label: "SLA tier", db: "99.9% (Growth+)", comp: "99.9% enterprise SLA" },
  { label: "Avg response time", db: "1.2s", comp: "2–3s" },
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
    body: "Oxylabs typically wants a sales call, KYC, and committed monthly spend. DataBlue: sign up, copy key, ship.",
    before: (
      <>
        <span className="c"># Oxylabs SERP Scraper API</span>
        {"\n"}
        <span className="c"># 1. Schedule sales call</span>
        {"\n"}
        <span className="c"># 2. Sign contract + KYC</span>
        {"\n"}
        <span className="c"># 3. Get account credentials</span>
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
    title: "Replace basic-auth POST with one SDK call",
    body: "Oxylabs uses HTTP basic auth + a JSON job body. DataBlue uses a Bearer token and a typed SDK method.",
    before: (
      <>
        <span className="k">import</span> requests{"\n"}
        payload = {"{"}<span className="s">"source"</span>: <span className="s">"google_search"</span>, <span className="s">"query"</span>: <span className="s">"running shoes"</span>, <span className="s">"parse"</span>: <span className="k">True</span>{"}"}{"\n"}
        r = requests.post(<span className="s">"https://realtime.oxylabs.io/v1/queries"</span>,{"\n"}
        {"  "}auth=(<span className="s">"user"</span>, <span className="s">"pass"</span>), json=payload)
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
    title: "Unwrap the results envelope",
    body: "Oxylabs wraps results in a results[].content envelope. DataBlue returns parsed SERP at the top level.",
    before: (
      <>
        data = r.json(){"\n"}
        content = data[<span className="s">"results"</span>][0][<span className="s">"content"</span>]{"\n"}
        organic = content[<span className="s">"results"</span>][<span className="s">"organic"</span>]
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
    "Oxylabs has SOC 2, ISO 27001, and a strong enterprise SLA. Does DataBlue?",
    "GDPR yes. ISO 27001 and SOC 2 Type II are on our roadmap with public status updates. If your procurement requires those certifications today, Oxylabs has them and we don't yet — that's a fair reason to wait. For most growth-stage teams, it's not a blocker.",
  ],
  [
    "Will I get the same uptime guarantee?",
    "Our Growth and Scale plans ship a 99.9% SLA with credits for breach. Oxylabs offers similar SLAs at the enterprise tier. For 99% of SERP workloads the practical reliability is the same.",
  ],
  [
    "What happens to my dedicated account manager?",
    "DataBlue Growth+ plans include priority support (Slack channel + 30-min median first response). It's not the same as a named CSM, but it's faster than typical enterprise support escalation paths. If you genuinely need a named human on speed-dial, Oxylabs is built for that and we're not.",
  ],
  [
    "How fast can I migrate end-to-end?",
    "The code change is under 10 minutes. The full cutover (running both in parallel, diffing responses, flipping read traffic) usually takes a single afternoon. Most teams break even on cost in week one.",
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
          <span className="label">// Compare · DataBlue vs Oxylabs</span>
          <h1
            className="dotfont"
            style={{
              fontSize: "clamp(28px, 3.6vw, 40px)",
              lineHeight: 1,
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            DataBlue vs Oxylabs — which SERP API <span className="blue">wins in 2026</span>?
          </h1>
          <p>
            Oxylabs has the strongest enterprise SLA in the SERP business. DataBlue has self-serve
            pricing, sub-second responses, AI tooling, and credits that never expire — for around
            10% of the cost. Honest head-to-head below.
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
              <b>~90% cheaper at the same volume.</b> Oxylabs SERP enterprise contracts start
              around $300/month minimum. DataBlue is $29 for the same 50K SERPs.
            </li>
            <li>
              <b>Self-serve, no sales call.</b> Sign up, copy key, ship the same day. Oxylabs needs
              KYC and a contract before you can run a single query.
            </li>
            <li>
              <b>AI extraction + MCP server included.</b> Oxylabs sells these as separate add-ons
              (OxyCopilot). We bundle them.
            </li>
            <li>
              <b>Credits never expire.</b> No monthly commit, no use-it-or-lose-it. PAYG fallback
              kicks in at the same per-credit rate, no overage surcharge.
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
                <th>Oxylabs</th>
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
            Drop the contract negotiation, drop the auth=(user,pass) pattern. Below is the diff
            most teams ship in their first commit.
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
                    Before · Oxylabs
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

      {/* ── When Oxylabs might still win ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Honest take</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            When Oxylabs might still <span className="blue">win</span>.
          </h2>
          <p>
            Oxylabs has built one of the most enterprise-ready data stacks in the industry. Here&apos;s
            when they&apos;re genuinely the better choice.
          </p>
        </div>

        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>Your procurement requires SOC 2 Type II + ISO 27001 today.</b> Oxylabs has the full
              compliance binder. We&apos;re working on it. If audit checkboxes are blocking
              purchase, that&apos;s a real reason to stay.
            </li>
            <li>
              <b>You need a named CSM and 24/7 phone support.</b> Oxylabs ships proper enterprise
              support. We have priority Slack support but not a named human at 3am.
            </li>
            <li>
              <b>You&apos;re using their full proxy + scraper + unblocker stack.</b> Splitting just
              the SERP piece across vendors adds friction. We replace SERP, not the whole stack.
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
          <p>50K SERPs/month — typical Oxylabs commit vs DataBlue Starter.</p>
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
              $300<span style={{ fontSize: 14, color: "var(--fg-3)" }}>+/mo</span>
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
              Oxylabs · enterprise commit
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
            <strong style={{ fontSize: 18 }}>$271/mo · $3,252/year</strong>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "rgba(255,255,255,.55)" }}>
              same volume · self-serve · 5K free credits forever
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
            Skip the contract — <span style={{ color: "#7dd3fc" }}>ship today</span>.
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
            5,000 free credits every month, no credit card. Self-serve pricing, parsed JSON, AI
            tooling included.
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
