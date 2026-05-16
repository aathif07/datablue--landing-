"use client"

import { ChevronRightIcon } from "@radix-ui/react-icons"
import Link from "next/link"
import { FlickeringGrid, useMediaQuery } from "@/components/ui/flickering-footer"

const footerLinks = [
  {
    title: "Product",
    links: [
      { id: 1, title: "Google SERP API", url: "/" },
      { id: 2, title: "Pricing", url: "/pricing" },
      { id: 3, title: "Documentation", url: "/docs" },
      { id: 4, title: "API Reference", url: "/docs" },
      { id: 5, title: "Status Page", url: "/status" },
      { id: 6, title: "Changelog", url: "/changelog" },
    ],
  },
  {
    title: "Compare",
    links: [
      { id: 7, title: "DataBlue vs SerpAPI", url: "/compare/datablue-vs-serpapi" },
      { id: 8, title: "DataBlue vs DataForSEO", url: "/compare/datablue-vs-dataforseo" },
      { id: 9, title: "DataBlue vs ScraperAPI", url: "/compare/datablue-vs-scraperapi" },
      { id: 10, title: "DataBlue vs Bright Data", url: "/compare/datablue-vs-bright-data-serp" },
      { id: 11, title: "DataBlue vs ValueSERP", url: "/compare/datablue-vs-valueserp" },
      { id: 12, title: "DataBlue vs Oxylabs", url: "/compare/datablue-vs-oxylabs" },
    ],
  },
  {
    title: "Resources",
    links: [
      { id: 13, title: "Blog", url: "/blog" },
      { id: 14, title: "SEO & SERP tutorials", url: "/blog" },
      { id: 15, title: "Use cases", url: "/use-cases" },
      { id: 16, title: "Best practices", url: "/best-practices" },
      { id: 17, title: "Community", url: "/community" },
      { id: 18, title: "Support center", url: "/support" },
    ],
  },
  {
    title: "Company",
    links: [
      { id: 19, title: "About", url: "/about" },
      { id: 20, title: "Careers", url: "/careers" },
      { id: 21, title: "Contact", url: "/contact" },
      { id: 22, title: "Press kit", url: "/press" },
      { id: 23, title: "Brand guidelines", url: "/brand" },
    ],
  },
  {
    title: "Legal",
    links: [
      { id: 24, title: "Privacy Policy", url: "/legal/privacy-policy" },
      { id: 25, title: "Terms of Service", url: "/legal/terms" },
      { id: 26, title: "DPA", url: "/legal/dpa" },
      { id: 27, title: "Cookie Policy", url: "/legal/cookie-policy" },
      { id: 28, title: "Security", url: "/security" },
    ],
  },
  {
    title: "Connect",
    links: [
      { id: 29, title: "GitHub: @datablue", url: "https://github.com/datablue-dev" },
      { id: 30, title: "Twitter: @datablue_ai", url: "https://x.com/databluedev" },
      { id: 31, title: "Discord", url: "https://discord.gg/datablue" },
      { id: 32, title: "LinkedIn: DataBlue", url: "https://linkedin.com/company/datablue" },
      { id: 33, title: "hello@datablue.com", url: "mailto:hello@datablue.com" },
    ],
  },
]

/* Compliance badges */
function Soc2Badge({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-[9px] font-bold tracking-wide border ${dark ? "border-zinc-600 bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-200" : "border-gray-200 bg-gradient-to-br from-white to-gray-100 text-gray-500"}`}>
      SOC 2
    </div>
  )
}

function HipaaBadge({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-[8px] font-bold tracking-wide border ${dark ? "border-zinc-600 bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-200" : "border-gray-200 bg-gradient-to-br from-white to-gray-100 text-gray-500"}`}>
      HIPAA
    </div>
  )
}

function GdprBadge({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-[9px] font-bold tracking-wide border ${dark ? "border-zinc-600 bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-200" : "border-gray-200 bg-gradient-to-br from-white to-gray-100 text-gray-500"}`}>
      GDPR
    </div>
  )
}

export function SerpFooter() {
  const tablet = useMediaQuery("(max-width: 1024px)")

  return (
    <footer id="footer" className="w-full pb-0 border-t border-serp-line">
      {/* Main footer content */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between p-8 lg:p-10 gap-10">

        {/* Left: Logo + description + compliance badges */}
        <div className="flex flex-col items-start justify-start gap-y-5 max-w-[260px] shrink-0">
          <Link href="/" className="inline-flex items-center select-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-dark.png" alt="DataBlue" className="h-7 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-light.png" alt="DataBlue" className="h-7 w-auto hidden dark:block" />
          </Link>

          <p className="text-[13px] leading-relaxed text-serp-fg-2">
            The Google SERP API built for the AI era. Clean structured data, transparent pricing, global coverage.
          </p>

          {/* Compliance badges — light */}
          <div className="flex items-center gap-2 dark:hidden">
            <Soc2Badge dark={false} />
            <HipaaBadge dark={false} />
            <GdprBadge dark={false} />
          </div>
          {/* Compliance badges — dark */}
          <div className="dark:flex items-center gap-2 hidden">
            <Soc2Badge dark={true} />
            <HipaaBadge dark={true} />
            <GdprBadge dark={true} />
          </div>
        </div>

        {/* Right: 6-column link grid */}
        <div className="flex-1 md:pl-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-8">
            {footerLinks.map((column, columnIndex) => (
              <ul key={columnIndex} className="flex flex-col gap-y-1.5">
                <li className="mb-2 text-[10.5px] font-semibold text-serp-fg uppercase tracking-[0.12em]">
                  {column.title}
                </li>
                {column.links.map((link) => (
                  <li
                    key={link.id}
                    className="group inline-flex cursor-pointer items-center justify-start gap-1 text-[12.5px] text-serp-fg-3 hover:text-serp-fg transition-colors duration-200"
                  >
                    <Link
                      href={link.url}
                      target={link.url.startsWith("http") || link.url.startsWith("mailto") ? "_blank" : undefined}
                      rel={link.url.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {link.title}
                    </Link>
                    <div className="flex size-3.5 items-center justify-center border border-serp-line rounded translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 shrink-0">
                      <ChevronRightIcon className="h-2.5 w-2.5" />
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="mx-8 lg:mx-10 border-t border-serp-line py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-[11px] text-serp-fg-3">
          © 2026 DataBlue · SQUADCUBE SOLUTIONS PRIVATE LIMITED
        </p>
        <div className="flex items-center gap-3 text-[11px] text-serp-fg-3">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" /> SOC 2 in progress</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" /> GDPR ready</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> 99.9% uptime</span>
        </div>
      </div>

      {/* ── Flickering Grid Banner ── */}
      <div className="w-full h-48 md:h-64 relative mt-6 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-background z-10 from-40%" />
        <div className="absolute inset-0 mx-6">
          <FlickeringGrid
            text="DataBlue"
            fontSize={tablet ? 100 : 140}
            className="h-full w-full"
            squareSize={2}
            gridGap={tablet ? 2 : 3}
            color="#1a3cff"
            maxOpacity={0.45}
            flickerChance={0.1}
          />
        </div>
      </div>
    </footer>
  )
}
