"use client"

import * as React from "react"

/* ─────────────────────────────────────────────────────────────────
   Compare table data
   ─────────────────────────────────────────────────────────────── */
const COMPARE_ROWS: { label: string; db: string; comp: string }[] = [
  { label: "Price for 50K SERPs / month", db: "$29", comp: "~$60" },
  { label: "Pricing model", db: "1 SERP = 1 credit", comp: "Tiered task types" },
  { label: "Credit expiry", db: "Never", comp: "Account balance, but task tiers vary" },
  { label: "Live (sync) Google SERP cost", db: "1 credit", comp: "Higher tier — premium task" },
  { label: "Time-to-first-result", db: "1.2s sync", comp: "30s–2 min (queued tasks)" },
  { label: "AI extraction built-in", db: "Yes", comp: "No" },
  { label: "MCP server", db: "Yes", comp: "No" },
  { label: "Free tier", db: "5,000 / mo", comp: "$1 trial credit" },
  { label: "Response shape", db: "Clean, typed JSON", comp: "Nested task wrapper" },
  { label: "Success rate on Google", db: "99.9%", comp: "99.5%" },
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
    title: "Swap the client",
    body: "DataForSEO ships REST + a heavy client wrapper. DataBlue gives you one typed SDK with a single call.",
    before: (
      <>
        <span className="c"># DataForSEO</span>
        {"\n"}
        <span className="k">pip</span> install dataforseo-client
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
    title: "Replace task-post + task-get with one call",
    body: "DataForSEO uses async task posting (post → poll → get). DataBlue returns SERP data inline in ~1.2s.",
    before: (
      <>
        <span className="k">from</span> client <span className="k">import</span> RestClient{"\n"}
        c = RestClient(<span className="s">"login"</span>, <span className="s">"pass"</span>){"\n"}
        post = c.post(<span className="s">"/v3/serp/google/organic/task_post"</span>, [...]){"\n"}
        result = c.get(<span className="s">"/v3/serp/google/organic/task_get/regular/"</span> + id)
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
    title: "Flatten the response",
    body: "DataForSEO wraps results in tasks[0].result[0].items. DataBlue gives you organic, paa, ads at the top level.",
    before: (
      <>
        items = result[<span className="s">"tasks"</span>][0][<span className="s">"result"</span>][0][<span className="s">"items"</span>]{"\n"}
        organic = [i <span className="k">for</span> i <span className="k">in</span> items <span className="k">if</span> i[<span className="s">"type"</span>] == <span className="s">"organic"</span>]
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
    "Do I have to deal with task-post and task-get callbacks?",
    "No. DataBlue is sync by default — call serp() and you get the parsed JSON back in about a second. No queue, no polling, no callback URL setup. If you want webhooks, those exist for long-running crawls, not single SERPs.",
  ],
  [
    "DataForSEO has Bing, Yandex, Naver — does DataBlue?",
    "DataBlue is Google-first. We focus on the engine 92% of search traffic actually uses, and ship Google verticals (Maps, Shopping, News, Jobs, Images, Flights, Finance) faster than anyone. If you genuinely need Yandex coverage today, DataForSEO has it and we don't.",
  ],
  [
    "How does pricing compare at scale?",
    "DataForSEO's per-task pricing rewards heavy mixed-vertical usage. For pure Google SERP volume — which is most teams — DataBlue's flat 1-credit-per-SERP and never-expiring credits work out around 50% cheaper at 50K SERPs/month and even better at higher volumes.",
  ],
  [
    "Will my existing DataForSEO data structure break?",
    "Field names and nesting differ — we publish a side-by-side mapping in the docs. Most teams write a 30-line adapter once and keep their downstream pipeline untouched.",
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
          <span className="label">// Compare · DataBlue vs DataForSEO</span>
          <h1
            className="dotfont"
            style={{
              fontSize: "clamp(28px, 3.6vw, 40px)",
              lineHeight: 1,
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            DataBlue vs DataForSEO — which Google SERP API <span className="blue">wins in 2026</span>?
          </h1>
          <p>
            DataForSEO is powerful but task-based and complex. DataBlue is sync, flat-priced, and
            ships with AI extraction. Here&apos;s an honest head-to-head — including where DataForSEO
            still has the edge.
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
              <b>Sync calls, ~1.2s response.</b> Skip DataForSEO&apos;s task-post / task-get
              roundtrip. Get parsed JSON inline.
            </li>
            <li>
              <b>Flat 1 credit per Google SERP.</b> No tiered task types, no surprise pricing on
              Maps, Shopping, or PAA — they&apos;re included.
            </li>
            <li>
              <b>AI-ready output.</b> Schema-guided extraction and an MCP server ship built-in.
              DataForSEO leaves that to you.
            </li>
            <li>
              <b>Credits never expire.</b> Top up once, use them whenever — no monthly reset, no
              account-balance gymnastics.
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
                <th>DataForSEO</th>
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
            Drop the task wrapper, drop the polling loop. Below is the diff most teams ship in their
            first commit.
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
                    Before · DataForSEO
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

      {/* ── When DataForSEO might still win ── */}
      <section className="full" style={{ padding: "48px 28px" }}>
        <div className="eyebrow">
          <span className="label">// Honest take</span>
          <h2
            className="dotfont"
            style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1, textAlign: "center" }}
          >
            When DataForSEO might still <span className="blue">win</span>.
          </h2>
          <p>
            We built DataBlue because we wanted a faster SERP API — but we&apos;ll be the first to
            tell you when DataForSEO is the right call.
          </p>
        </div>

        <div className="feat-text" style={{ maxWidth: 760, margin: "0 auto" }}>
          <ul className="feat-bullets">
            <li>
              <b>You need Bing, Yandex, Naver, or Baidu coverage.</b> DataForSEO covers a long list
              of search engines beyond Google. We focus on Google.
            </li>
            <li>
              <b>You rely on their full SEO data stack.</b> If you&apos;re using their backlinks,
              keywords-for-site, or domain analytics endpoints alongside SERP, we don&apos;t replace
              that — we replace the SERP piece.
            </li>
            <li>
              <b>You actually prefer async task queues.</b> Some pipelines are built for fire-and-poll
              and DataForSEO fits that model natively.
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
          <p>50K Google SERPs/month, mixed organic + PAA + Maps.</p>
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
              $60<span style={{ fontSize: 14, color: "var(--fg-3)" }}>/mo</span>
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
              DataForSEO · mixed tasks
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
            <strong style={{ fontSize: 18 }}>$31/mo · $372/year</strong>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "rgba(255,255,255,.55)" }}>
              same volume · sync responses · 5K free credits forever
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
            5,000 free credits every month, no credit card. Sync calls, clean JSON, credits that
            never expire.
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
