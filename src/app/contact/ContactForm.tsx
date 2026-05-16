"use client"

import * as React from "react"

const VOLUME_OPTIONS = [
  "<50K",
  "50K-500K",
  "500K-5M",
  "5M+",
  "Not sure",
] as const

const PROVIDER_OPTIONS = [
  "SerpAPI",
  "DataForSEO",
  "ScraperAPI",
  "Bright Data",
  "ValueSERP",
  "Oxylabs",
  "Other",
  "None",
] as const

type FormState = {
  full_name: string
  work_email: string
  company: string
  monthly_volume: string
  current_provider: string
  message: string
}

const INITIAL: FormState = {
  full_name: "",
  work_email: "",
  company: "",
  monthly_volume: "",
  current_provider: "",
  message: "",
}

const fieldStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid var(--line)",
  borderRadius: 8,
  background: "var(--bg)",
  fontSize: 13,
  fontFamily: "var(--mono)",
  color: "var(--fg)",
  outline: "none",
  width: "100%",
  transition: "border-color .2s, box-shadow .2s",
}

export function ContactForm() {
  const [values, setValues] = React.useState<FormState>(INITIAL)
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)

  const handleChange = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 800))
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div
        data-testid="contact-success"
        style={{
          border: "1px solid var(--line)",
          borderRadius: 14,
          background: "var(--bg-2)",
          padding: "28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "var(--mono)",
            fontSize: 11,
            letterSpacing: ".16em",
            textTransform: "uppercase",
            color: "var(--blue)",
          }}
        >
          <span
            aria-hidden
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "var(--blue)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              lineHeight: 1,
            }}
          >
            ✓
          </span>
          Message received
        </div>
        <h3
          className="dotfont"
          style={{ fontSize: 24, lineHeight: 1.1, color: "var(--fg)", fontWeight: 400 }}
        >
          Got it. We&apos;ll reply within 4 hours during business hours (IST).
        </h3>
        <p style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.6 }}>
          In the meantime, you can{" "}
          <a href="/signup" style={{ color: "var(--blue)" }}>
            grab 5,000 free credits
          </a>{" "}
          to start testing — no card required.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid var(--line)",
        borderRadius: 14,
        background: "var(--bg-2)",
        padding: "26px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span
          style={{
            fontFamily: "var(--mono)",
            fontSize: 10.5,
            letterSpacing: ".18em",
            textTransform: "uppercase",
            color: "var(--fg-3)",
          }}
        >
          // Sales · enterprise
        </span>
        <h2
          className="dotfont"
          style={{ fontSize: 22, lineHeight: 1.1, color: "var(--fg)", fontWeight: 400 }}
        >
          Tell us about your project
        </h2>
      </div>

      <div className="req-row">
        <label htmlFor="full_name">Full name</label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          value={values.full_name}
          onChange={handleChange("full_name")}
          autoComplete="name"
          style={fieldStyle}
        />
      </div>

      <div className="req-row">
        <label htmlFor="work_email">Work email *</label>
        <input
          id="work_email"
          name="work_email"
          type="email"
          required
          value={values.work_email}
          onChange={handleChange("work_email")}
          autoComplete="email"
          style={fieldStyle}
        />
      </div>

      <div className="req-row">
        <label htmlFor="company">Company</label>
        <input
          id="company"
          name="company"
          type="text"
          value={values.company}
          onChange={handleChange("company")}
          autoComplete="organization"
          style={fieldStyle}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
        }}
      >
        <div className="req-row">
          <label htmlFor="monthly_volume">Monthly volume</label>
          <select
            id="monthly_volume"
            name="monthly_volume"
            value={values.monthly_volume}
            onChange={handleChange("monthly_volume")}
            style={fieldStyle}
          >
            <option value="">Select…</option>
            {VOLUME_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="req-row">
          <label htmlFor="current_provider">Current provider</label>
          <select
            id="current_provider"
            name="current_provider"
            value={values.current_provider}
            onChange={handleChange("current_provider")}
            style={fieldStyle}
          >
            <option value="">Select…</option>
            {PROVIDER_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="req-row">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          value={values.message}
          onChange={handleChange("message")}
          placeholder="Tell us about your use case"
          style={{
            ...fieldStyle,
            fontFamily: "var(--sans)",
            fontSize: 13.5,
            lineHeight: 1.55,
            resize: "vertical",
            minHeight: 110,
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{
            padding: "12px 20px",
            opacity: submitting ? 0.7 : 1,
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Sending…" : "Submit"} <span className="arrow">→</span>
        </button>
        <span
          style={{
            fontFamily: "var(--mono)",
            fontSize: 11,
            letterSpacing: ".08em",
            color: "var(--fg-3)",
          }}
        >
          We reply in &lt; 4h (IST)
        </span>
      </div>
    </form>
  )
}
