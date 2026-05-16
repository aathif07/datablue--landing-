import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { CompareClient } from "./client"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "DataBlue vs Bright Data SERP — Cheaper SERP API Alternative",
  description:
    "Compare DataBlue and Bright Data SERP API. Self-serve pricing instead of enterprise quotes, sub-second responses, and AI-ready JSON for a fraction of the cost.",
}

export default function CompareDataBlueVsBrightDataSerpPage() {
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
