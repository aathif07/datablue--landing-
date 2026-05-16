import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { CompareClient } from "./client"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "DataBlue vs SerpAPI — Cheaper SERP API Alternative",
  description:
    "Compare DataBlue and SerpAPI for Google SERP scraping. Lower cost, credits that never expire, and AI-ready JSON. Migrate in under 10 minutes.",
}

export default function CompareDataBlueVsSerpApiPage() {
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
