import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"
import { CompareClient } from "./client"
import { SerpRevealMount } from "@/components/sections/serp/use-serp-reveal"

export const metadata: Metadata = {
  title: "DataBlue vs ValueSERP — Cheaper SERP API Alternative",
  description:
    "Compare DataBlue and ValueSERP for Google SERP scraping. Similar prices but with built-in AI extraction, MCP server, and credits that never expire.",
}

export default function CompareDataBlueVsValueSerpPage() {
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
