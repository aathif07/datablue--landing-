"use client"

import { useState, FormEvent } from "react"
import { ArrowRight, Check } from "lucide-react"

export function NewsletterSignup() {
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting || success) return
    setSubmitting(true)
    // Placeholder: wire real backend later
    setTimeout(() => {
      setSubmitting(false)
      setSuccess(true)
    }, 600)
  }

  return (
    <div className="mb-12">
      <div className="border border-border rounded-2xl bg-card p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <h3
            className="font-[family-name:var(--font-dot)] text-[18px] leading-[1.2] tracking-tight text-foreground"
          >
            Get the migration guide + monthly SERP API tips
          </h3>
          <p
            className="text-muted-foreground"
            style={{ fontFamily: "Geist, sans-serif", fontSize: "13.5px", lineHeight: 1.5 }}
          >
            One short email a month. Migration cheatsheets, query patterns, no spam.
          </p>
        </div>

        {success ? (
          <div
            className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400"
            style={{ fontFamily: "Geist, sans-serif", fontSize: "14px", fontWeight: 500 }}
            role="status"
            aria-live="polite"
          >
            <Check className="w-4 h-4" strokeWidth={2.5} />
            Check your inbox for the guide
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="flex flex-col sm:flex-row items-stretch gap-2 w-full md:w-auto md:min-w-[420px]"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              aria-label="Email address"
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-foreground/15 focus:border-foreground/40 transition-all"
              style={{ fontFamily: "Geist, sans-serif", fontSize: "13.5px" }}
            />
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex items-center justify-center gap-2 px-[18px] py-3 rounded-lg text-[13.5px] font-medium bg-foreground text-background hover:bg-[#1a1a1a] dark:hover:bg-white transition-all whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Subscribing…" : "Subscribe"}
              {!submitting && <ArrowRight className="w-4 h-4 transition-transform duration-[250ms] group-hover:translate-x-[3px]" strokeWidth={2} />}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
