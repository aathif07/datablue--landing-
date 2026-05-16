"use client"

import * as React from "react"

const FAQ: [string, string][] = [
  [
    "Do you offer volume discounts?",
    "Yes. Scale plans qualify automatically once you commit to 12 months. Above 10M credits/month we move you to a custom enterprise contract with negotiated per-credit pricing.",
  ],
  [
    "What is your refund policy?",
    "Monthly plans are pro-rated and refundable in the first 7 days, no questions asked. Yearly plans are refundable in the first 30 days. Top-up credit packs are non-refundable but never expire.",
  ],
  [
    "Can I downgrade mid-cycle?",
    "Yes. Downgrades take effect at the next billing cycle so you keep the credits you already paid for. Unused credits roll into your next plan; they never disappear.",
  ],
  [
    "What happens if I run out of credits?",
    "Requests stop cleanly when your current plan or credit balance is exhausted. You can upgrade your plan or buy additional credits from the billing surface instead of getting a surprise overage bill.",
  ],
  [
    "Which currencies do you support?",
    "The live catalog currently prices plans in INR. Billing identity and invoice details are handled inside the app so the checkout and invoice trail use the same source of truth.",
  ],
  [
    "What are the billing terms?",
    "Monthly and yearly prices come directly from the active plan catalog. Enterprise remains a custom sales motion, while self-serve plans can be managed from the billing page.",
  ],
]

export function PricingFaq() {
  const [openIdx, setOpenIdx] = React.useState<number>(0)

  return (
    <section className="faq full" id="faq" style={{ marginTop: 72 }}>
      <div className="eyebrow reveal" style={{ textAlign: "center" }}>
        <span className="label">// FAQ</span>
        <h2 className="dotfont">
          Pricing <span className="blue">questions</span>.
        </h2>
        <p>Six common ones, answered straight.</p>
      </div>

      <div className="faq-list">
        {FAQ.map(([q, a], i) => (
          <div className={`faq-item ${openIdx === i ? "open" : ""}`} key={q}>
            <button
              className="faq-q"
              onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
              aria-expanded={openIdx === i}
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
  )
}
