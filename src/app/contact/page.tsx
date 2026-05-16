import type { Metadata } from "next"
import { Calendar, MessageSquare, Mail, Github } from "lucide-react"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"
import { ContactForm } from "./ContactForm"

export const metadata: Metadata = {
  title: "Contact Sales",
  description:
    "Get a custom quote for the DataBlue Google SERP API. Volume discounts, dedicated infra, and SLA available for teams shipping at scale.",
}

const ALT_CHANNELS: {
  icon: React.ReactNode
  title: string
  body: string
  cta: string
  href: string
  external?: boolean
}[] = [
  {
    icon: <Calendar size={18} strokeWidth={1.6} />,
    title: "Book a 30-min demo",
    body: "Live walkthrough of the API, pricing, and migration plan. No slides.",
    cta: "cal.com/datablue/demo",
    href: "https://cal.com/datablue/demo",
    external: true,
  },
  {
    icon: <MessageSquare size={18} strokeWidth={1.6} />,
    title: "Discord community",
    body: "Get answers from our engineers and other devs in real time.",
    cta: "discord.gg/datablue",
    href: "https://discord.gg/datablue",
    external: true,
  },
  {
    icon: <Mail size={18} strokeWidth={1.6} />,
    title: "Email",
    body: "Prefer email? We reply within 4 business hours (IST).",
    cta: "sales@datablue.dev",
    href: "mailto:sales@datablue.dev",
  },
  {
    icon: <Github size={18} strokeWidth={1.6} />,
    title: "GitHub issues",
    body: "Bug reports, feature requests, or SDK questions — file it on GitHub.",
    cta: "github.com/datablue",
    href: "https://github.com/datablue",
    external: true,
  },
]

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 96 }}>
        <SerpRevealMount />

        {/* ── Hero ── */}
        <section className="full" style={{ padding: "48px 28px 28px" }}>
          <div className="eyebrow">
            <span className="label">// Talk to us</span>
            <h1
              className="dotfont"
              style={{
                fontSize: "clamp(28px, 3.6vw, 44px)",
                lineHeight: 1,
                textAlign: "center",
                maxWidth: 880,
              }}
            >
              Get a quote for your <span className="blue">team</span>
            </h1>
            <p>
              Building at scale, switching from another provider, or evaluating for enterprise?
              Let&apos;s chat.
            </p>
          </div>
        </section>

        {/* ── Two-column: alt channels + form ── */}
        <section className="full" style={{ padding: "12px 28px 80px" }}>
          <div
            className="contact-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 28,
              maxWidth: 1080,
              margin: "0 auto",
              alignItems: "start",
            }}
          >
            {/* Left: alt-contact cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {ALT_CHANNELS.map((c) => (
                <a
                  key={c.title}
                  href={c.href}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "44px 1fr",
                    gap: 14,
                    alignItems: "flex-start",
                    padding: "18px 20px",
                    border: "1px solid var(--line)",
                    borderRadius: 12,
                    background: "var(--bg-2)",
                    color: "inherit",
                    textDecoration: "none",
                    transition: "border-color .2s, transform .2s",
                  }}
                  className="contact-card"
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 8,
                      border: "1px solid var(--line)",
                      background: "var(--bg)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--blue)",
                    }}
                  >
                    {c.icon}
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span
                      style={{
                        fontFamily: "var(--sans)",
                        fontSize: 15,
                        fontWeight: 500,
                        color: "var(--fg)",
                      }}
                    >
                      {c.title}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.55 }}>
                      {c.body}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: 11,
                        letterSpacing: ".08em",
                        color: "var(--blue)",
                        marginTop: 4,
                      }}
                    >
                      {c.cta} →
                    </span>
                  </span>
                </a>
              ))}
            </div>

            {/* Right: the form */}
            <div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <SerpFooter />
    </>
  )
}
