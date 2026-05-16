import { Navbar } from "@/components/layout/navbar"
import { HeroBg } from "@/components/hero-bg"
import { Hero } from "@/components/sections/hero"
import { SerpSections } from "@/components/sections/serp"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { StickyMobileCta } from "@/components/sections/serp/sticky-mobile-cta"
import { FAQ } from "@/components/sections/serp/_constants"
import { fetchPublicPlansServer } from "@/lib/public-pricing"

export default async function Home() {
  const plans = await fetchPublicPlansServer()
  const offers = plans
    .filter((plan) => plan.priceMonthly !== null || plan.isFree)
    .map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: plan.priceMonthly === null ? "0" : String(plan.priceMonthly),
      priceCurrency: plan.currency,
      description:
        plan.description ||
        (plan.creditsMonthly < 0
          ? "Unlimited monthly credits."
          : `${plan.creditsMonthly.toLocaleString()} monthly credits.`),
    }))

  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "DataBlue",
    description:
      "Real-time Google SERP results in clean JSON. Built for AI agents, SEO teams, and growth engineers with live plan pricing pulled from the active catalog.",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    offers,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "142",
      bestRating: "5",
      worstRating: "1",
    },
  }

  const faqPageSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageSchema),
        }}
      />
      <Navbar />
      <HeroBg />
      <Hero />
      <SerpSections />
      <SerpFooter />
      <StickyMobileCta />
    </>
  )
}
