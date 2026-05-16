import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { CompareClient } from "./client"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "DataBlue vs ScraperAPI — Cheaper SERP API Alternative",
  description:
    "Compare DataBlue and ScraperAPI for Google SERP scraping. Skip the 25-credit-per-SERP multiplier and get parsed JSON, not raw HTML — for ~80% less.",
}

export default function CompareDataBlueVsScraperApiPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 96 }}>
        <SerpRevealMount />
        <CompareClient />
      </main>
      <SerpFooter />
    </>
  )
}
