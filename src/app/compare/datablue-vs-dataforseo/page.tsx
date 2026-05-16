import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { CompareClient } from "./client"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "DataBlue vs DataForSEO — Cheaper SERP API Alternative",
  description:
    "Compare DataBlue and DataForSEO for Google SERP scraping. Simpler pricing, faster responses, AI-ready JSON, and credits that never expire.",
}

export default function CompareDataBlueVsDataForSeoPage() {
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
