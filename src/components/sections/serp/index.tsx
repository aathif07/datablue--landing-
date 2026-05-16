"use client"

import * as React from "react"

import { LiveDemo } from "./live-demo"
import { SocialProof } from "./social-proof"
import { PersonaPaths } from "./persona-paths"
import { Features } from "./features"
import { SdkShowcase } from "./sdk-showcase"
import { UseCases } from "./use-cases"
import { Principles } from "./principles"
import { Integrations } from "./integrations"
import { PricingPreview } from "./pricing-preview"
import { SerpFaq } from "./serp-faq"
import { FinalCta } from "./final-cta"
import { CompareModal } from "./compare-modal"

/**
 * SerpSections — composition root for the GTM landing-page content
 * shown beneath the existing Hero.
 *
 * Owns:
 *  - cross-section state for the Compare modal
 *  - the IntersectionObserver that toggles `.in` on .reveal / .reveal-stagger / .feat-vis
 */
export function SerpSections() {
  const [compareOpen, setCompareOpen] = React.useState(false)

  /* Allow other sections (e.g. the Hero "Compare vs Competitors" CTA) to open the modal. */
  React.useEffect(() => {
    const onOpen = () => setCompareOpen(true)
    window.addEventListener("serp:open-compare", onOpen as EventListener)
    return () => window.removeEventListener("serp:open-compare", onOpen as EventListener)
  }, [])

  /* Reveal-on-scroll observer — runs once per element.
     Marks elements with data-serp-reveal so CSS can hide them, then adds .in
     when they intersect. If JS/observer fails for any reason, elements stay
     visible (safe default — no opacity:0 without the data attribute). */
  React.useEffect(() => {
    const targets = document.querySelectorAll(
      ".serp-reveal, .reveal, .serp-reveal-stagger, .reveal-stagger, .feat-vis"
    )
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"))
      return
    }
    targets.forEach((el) => el.setAttribute("data-serp-reveal", ""))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in")
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: "0px 0px 50px 0px" }
    )
    targets.forEach((el) => io.observe(el))

    // Safety net: after 2s, force-reveal anything still hidden (e.g. observer
    // never fired because element was never intersected).
    const safetyId = window.setTimeout(() => {
      targets.forEach((el) => el.classList.add("in"))
    }, 2000)

    return () => {
      io.disconnect()
      window.clearTimeout(safetyId)
    }
  }, [])

  return (
    <>
      <LiveDemo />
      <SocialProof />
      <PersonaPaths onOpenCompare={() => setCompareOpen(true)} />
      <Features />
      <SdkShowcase />
      <UseCases />
      <Principles />
      <Integrations />
      <PricingPreview />
      <SerpFaq />
      <FinalCta />
      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} />
    </>
  )
}
