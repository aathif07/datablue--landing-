"use client";

import { ChevronRightIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { FlickeringGrid, useMediaQuery } from "@/components/ui/flickering-footer";

// DataBlue-adapted footer link data
const footerLinks = [
  {
    title: "Product",
    links: [
      { id: 1, title: "Google SERP API", url: "/" },
      { id: 2, title: "Pricing", url: "/pricing" },
      { id: 3, title: "Documentation", url: "/docs" },
      { id: 4, title: "API Reference", url: "/docs/api" },
      { id: 5, title: "Changelog", url: "/changelog" },
    ],
  },
  {
    title: "Compare",
    links: [
      { id: 6, title: "DataBlue vs SerpAPI", url: "/compare/serpapi" },
      { id: 7, title: "DataBlue vs ScraperAPI", url: "/compare/scraperapi" },
      { id: 8, title: "DataBlue vs Bright Data", url: "/compare/brightdata" },
      { id: 9, title: "DataBlue vs Oxylabs", url: "/compare/oxylabs" },
    ],
  },
  {
    title: "Resources",
    links: [
      { id: 10, title: "Blog", url: "/blog" },
      { id: 11, title: "Use cases", url: "/use-cases" },
      { id: 12, title: "Best practices", url: "/best-practices" },
      { id: 13, title: "Support center", url: "/support" },
    ],
  },
  {
    title: "Company",
    links: [
      { id: 14, title: "About", url: "/about" },
      { id: 15, title: "Careers", url: "/careers" },
      { id: 16, title: "Contact", url: "/contact" },
      { id: 17, title: "Press kit", url: "/press" },
    ],
  },
  {
    title: "Legal",
    links: [
      { id: 18, title: "Privacy Policy", url: "/legal/privacy-policy" },
      { id: 19, title: "Terms of Service", url: "/legal/terms" },
      { id: 20, title: "Cookie Policy", url: "/legal/cookie-policy" },
      { id: 21, title: "DPA", url: "/legal/dpa" },
    ],
  },
  {
    title: "Connect",
    links: [
      { id: 22, title: "GitHub: @datablue", url: "https://github.com/datablue-dev" },
      { id: 23, title: "Twitter: @datablue_ai", url: "https://x.com/databluedev" },
      { id: 24, title: "LinkedIn: DataBlue", url: "https://linkedin.com/company/datablue" },
      { id: 25, title: "hello@datablue.com", url: "mailto:hello@datablue.com" },
    ],
  },
];

// SOC 2 Badge
function Soc2Badge({ dark = false }: { dark?: boolean }) {
  return dark ? (
    <svg width="46" height="45" viewBox="0 0 46 45" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-12">
      <g>
        <rect x="3" y="0.863281" width="40" height="40" rx="20" fill="url(#soc2-dark-grad0)" />
        <g>
          <rect x="6.1579" y="4.021" width="33.6842" height="33.6842" rx="16.8421" fill="url(#soc2-dark-grad1)" />
          <path d="M15.0441 29.6233C14.6118 29.6233 14.2385 29.5496 13.9241 29.4022C13.6097 29.2499 13.3617 29.0362 13.1799 28.7612C12.9982 28.4861 12.8925 28.1668 12.8631 27.8033L13.8357 27.7443C13.9348 28.4222 14.3401 28.798 15.0622 28.798C15.6812 28.798 16.0348 28.5696 16.0348 28.1201C16.0348 27.7148 15.8285 27.4717 14.7601 27.2212C13.4633 26.9264 12.977 26.558 12.977 25.7033C12.977 24.7896 13.6917 24.1559 14.8633 24.1559C16.1159 24.1559 16.8012 24.8854 16.9191 25.8948L15.9538 25.9391C15.8875 25.3717 15.5117 24.9812 14.8485 24.9812C14.2959 24.9812 13.957 25.2612 13.957 25.6664C13.957 26.0938 14.2001 26.2559 15.1359 26.4696C16.5433 26.7717 17.0148 27.2875 17.0148 28.0685C17.0148 29.0264 16.2338 29.6233 15.0441 29.6233ZM19.9881 29.6233C18.4367 29.6233 17.5009 28.5843 17.5009 26.897C17.5009 25.2096 18.4367 24.1559 19.9881 24.1559C21.5536 24.1559 22.486 25.2096 22.486 26.897C22.486 28.5843 21.5536 29.6233 19.9881 29.6233ZM19.9881 28.7906C20.942 28.7906 21.502 28.0906 21.502 26.897C21.502 25.7033 20.942 24.9885 19.9881 24.9885C19.0557 24.9885 18.4883 25.7033 18.4883 26.897C18.4883 28.0906 19.0557 28.7906 19.9881 28.7906ZM25.3276 29.6233C23.8945 29.6233 22.8997 28.6064 22.8997 26.897C22.8997 25.2169 23.865 24.1559 25.3313 24.1559C26.665 24.1559 27.3797 24.8559 27.6082 26.0422L26.6061 26.0938C26.4734 25.4085 26.0534 24.9885 25.3313 24.9885C24.4397 24.9885 23.8871 25.7327 23.8871 26.897C23.8871 28.0759 24.4545 28.7906 25.324 28.7906C26.105 28.7906 26.5176 28.3412 26.6355 27.5896L27.6376 27.6412C27.4313 28.8717 26.6429 29.6233 25.3276 29.6233ZM29.6598 29.5054C29.6598 28.238 30.1205 27.5085 31.5573 26.7569C32.2721 26.3812 32.53 26.1748 32.53 25.7327C32.53 25.298 32.2426 24.9885 31.6826 24.9885C31.0858 24.9885 30.7321 25.3348 30.651 25.9685L29.6745 25.9096C29.7668 24.8191 30.4889 24.1559 31.6826 24.1559C32.8395 24.1559 33.5173 24.7896 33.5173 25.718C33.5173 26.5212 33.1416 26.897 32.1173 27.4422C31.2479 27.9064 30.8279 28.3485 30.7984 28.6727H33.5173V29.5054H29.6598Z" fill="#F4F4F5"/>
          <path d="M14.883 12.6566H15.5462L17.4546 17.8882H16.9094L16.3494 16.3187H14.0873L13.5273 17.8882H12.982L14.883 12.6566ZM16.1799 15.8324L15.2146 13.1061L14.2567 15.8324H16.1799ZM18.0764 12.6566H18.5775V17.8882H18.0764V12.6566ZM21.6147 18.0061C20.755 18.0061 20.0624 17.6819 19.6031 16.7313C19.4115 16.3187 19.3157 15.8349 19.3157 15.2798C19.3157 14.7247 19.4115 14.2408 19.6031 13.8282C19.7947 13.4106 20.0624 13.0913 20.4062 12.8703C20.755 12.6492 21.1578 12.5387 21.6147 12.5387C22.2091 12.5387 22.6831 12.6959 23.0368 13.0103C23.3905 13.3247 23.6238 13.7643 23.7368 14.3292L23.2062 14.3661C23.1277 13.9485 22.9533 13.6219 22.6831 13.3861C22.4178 13.1503 22.0617 13.0324 21.6147 13.0324C21.261 13.0324 20.9491 13.1233 20.6789 13.305C20.4136 13.4819 20.2073 13.7398 20.0599 14.0787C19.9175 14.4177 19.8462 14.818 19.8462 15.2798C19.8462 15.7415 19.9175 16.1419 20.0599 16.4808C20.2073 16.8149 20.4136 17.0703 20.6789 17.2471C20.9491 17.424 21.261 17.5124 21.6147 17.5124C22.0862 17.5124 22.4596 17.3871 22.7347 17.1366C23.0098 16.8812 23.1817 16.5226 23.2505 16.0608L23.781 16.0977C23.6877 16.6871 23.4519 17.1538 23.0736 17.4977C22.7003 17.8366 22.214 18.0061 21.6147 18.0061ZM24.571 12.6566H26.4058C27.4904 12.6566 28.1683 13.2461 28.1683 14.2187C28.1683 15.1913 27.4904 15.7808 26.4058 15.7808H25.0721V17.8882H24.571V12.6566ZM26.4058 15.2945C27.1957 15.2945 27.6378 14.9187 27.6378 14.2187C27.6378 13.5113 27.1957 13.1429 26.4058 13.1429H25.0721V15.2945H26.4058ZM29.923 12.6566H30.5861L32.4945 17.8882H31.9493L31.3893 16.3187H29.1272L28.5672 17.8882H28.0219L29.923 12.6566ZM31.2198 15.8324L30.2545 13.1061L29.2967 15.8324H31.2198Z" fill="#D4D4D8"/>
          <line x1="10.4938" y1="21.2488" x2="34.9881" y2="21.2488" stroke="#E4E4E7" strokeWidth="0.263158"/>
        </g>
      </g>
      <defs>
        <linearGradient id="soc2-dark-grad0" x1="9.888" y1="6.554" x2="36.045" y2="35.577" gradientUnits="userSpaceOnUse">
          <stop stopColor="#27272A"/><stop offset="1" stopColor="#52525C"/>
        </linearGradient>
        <linearGradient id="soc2-dark-grad1" x1="11.958" y1="8.813" x2="33.985" y2="33.254" gradientUnits="userSpaceOnUse">
          <stop stopColor="#52525C"/><stop offset="1" stopColor="#27272A"/>
        </linearGradient>
      </defs>
    </svg>
  ) : (
    <svg width="46" height="45" viewBox="0 0 46 45" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-12">
      <g>
        <rect x="3" y="0.863281" width="40" height="40" rx="20" fill="url(#soc2-light-grad0)"/>
        <g>
          <rect x="6.15784" y="4.021" width="33.6842" height="33.6842" rx="16.8421" fill="url(#soc2-light-grad1)"/>
          <path d="M15.0475 29.6233C13.7506 29.6233 12.9548 28.8938 12.8738 27.8033L13.8464 27.7443C13.9348 28.4222 14.3401 28.798 15.0622 28.798C15.6812 28.798 16.0348 28.5696 16.0348 28.1201C16.0348 27.7148 15.8285 27.4717 14.7601 27.2212C13.4633 26.9264 12.977 26.558 12.977 25.7033C12.977 24.7896 13.6917 24.1559 14.8633 24.1559C16.1159 24.1559 16.8012 24.8854 16.9191 25.8948L15.9538 25.9391C15.8875 25.3717 15.5117 24.9812 14.8485 24.9812C14.2959 24.9812 13.957 25.2612 13.957 25.6664C13.957 26.0938 14.2001 26.2559 15.1359 26.4696C16.5433 26.7717 17.0148 27.2875 17.0148 28.0685C17.0148 29.0264 16.2338 29.6233 15.0475 29.6233ZM19.9915 29.6233C18.4367 29.6233 17.5009 28.5843 17.5009 26.897C17.5009 25.2096 18.4367 24.1559 19.9915 24.1559C21.5536 24.1559 22.4894 25.2096 22.4894 26.897C22.4894 28.5843 21.5536 29.6233 19.9915 29.6233ZM19.9915 28.7906C20.942 28.7906 21.502 28.0906 21.502 26.897C21.502 25.7033 20.942 24.9885 19.9915 24.9885C19.0557 24.9885 18.4883 25.7033 18.4883 26.897C18.4883 28.0906 19.0557 28.7906 19.9915 28.7906ZM25.324 29.6233C23.8945 29.6233 22.8997 28.6064 22.8997 26.897C22.8997 25.2169 23.865 24.1559 25.3313 24.1559C26.665 24.1559 27.3797 24.8559 27.6082 26.0422L26.6061 26.0938C26.4734 25.4085 26.0534 24.9885 25.3313 24.9885C24.4397 24.9885 23.8871 25.7327 23.8871 26.897C23.8871 28.0759 24.4545 28.7906 25.324 28.7906C26.105 28.7906 26.5176 28.3412 26.6355 27.5896L27.6376 27.6412C27.4313 28.8717 26.6429 29.6233 25.324 29.6233ZM29.6489 29.5054C29.6489 28.238 30.1205 27.5085 31.5573 26.7569C32.2721 26.3812 32.53 26.1748 32.53 25.7327C32.53 25.298 32.2426 24.9885 31.6826 24.9885C31.0858 24.9885 30.7321 25.3348 30.651 25.9685L29.6637 25.9096C29.7668 24.8191 30.4889 24.1559 31.6826 24.1559C32.8395 24.1559 33.5173 24.7896 33.5173 25.718C33.5173 26.5212 33.1416 26.897 32.1173 27.4422C31.2479 27.9064 30.8279 28.3485 30.7984 28.6727H33.5173V29.5054H29.6489Z" fill="#101828"/>
          <line x1="10.4938" y1="21.2488" x2="34.988" y2="21.2488" stroke="#E5E7EB" strokeWidth="0.263158"/>
        </g>
      </g>
      <defs>
        <linearGradient id="soc2-light-grad0" x1="9.888" y1="6.554" x2="36.045" y2="35.577" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F9FAFB"/><stop offset="1" stopColor="#E5E7EB"/>
        </linearGradient>
        <linearGradient id="soc2-light-grad1" x1="11.958" y1="8.813" x2="33.985" y2="33.254" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E5E7EB"/><stop offset="1" stopColor="#F9FAFB"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// GDPR Badge (simplified)
function GdprBadge({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`size-12 rounded-full flex items-center justify-center text-[9px] font-bold tracking-wider border ${dark ? "border-zinc-600 bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-300" : "border-gray-200 bg-gradient-to-br from-gray-100 to-gray-50 text-gray-600"}`}>
      GDPR
    </div>
  );
}

// HIPAA Badge (simplified)
function HipaaBadge({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`size-12 rounded-full flex items-center justify-center text-[8px] font-bold tracking-wider border ${dark ? "border-zinc-600 bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-300" : "border-gray-200 bg-gradient-to-br from-gray-100 to-gray-50 text-gray-600"}`}>
      HIPAA
    </div>
  );
}

export function Footer() {
  const tablet = useMediaQuery("(max-width: 1024px)");

  return (
    <footer id="footer" className="w-full pb-0 border-t border-foreground/10">
      {/* Main footer content — matches the Component layout exactly */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between p-8 lg:p-10 gap-10">

        {/* Left: Logo + description + compliance badges */}
        <div className="flex flex-col items-start justify-start gap-y-5 max-w-xs mx-0 shrink-0">
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-dark.png" alt="DataBlue" className="h-7 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-light.png" alt="DataBlue" className="h-7 w-auto hidden dark:block" />
          </Link>

          <p className="tracking-tight text-muted-foreground font-medium text-sm leading-relaxed">
            The Google SERP API built for the AI era. Clean structured data, transparent pricing, global coverage.
          </p>

          {/* Compliance badges – light mode */}
          <div className="flex items-center gap-2 dark:hidden">
            <Soc2Badge dark={false} />
            <HipaaBadge dark={false} />
            <GdprBadge dark={false} />
          </div>
          {/* Compliance badges – dark mode */}
          <div className="dark:flex items-center gap-2 hidden">
            <Soc2Badge dark={true} />
            <HipaaBadge dark={true} />
            <GdprBadge dark={true} />
          </div>
        </div>

        {/* Right: Link columns */}
        <div className="flex-1 md:pl-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-8">
            {footerLinks.map((column, columnIndex) => (
              <ul key={columnIndex} className="flex flex-col gap-y-2">
                <li className="mb-2 text-xs font-semibold text-primary uppercase tracking-wider">
                  {column.title}
                </li>
                {column.links.map((link) => (
                  <li
                    key={link.id}
                    className="group inline-flex cursor-pointer items-center justify-start gap-1 text-[13px] text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    <Link
                      href={link.url}
                      target={link.url.startsWith("http") || link.url.startsWith("mailto") ? "_blank" : undefined}
                      rel={link.url.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {link.title}
                    </Link>
                    <div className="flex size-4 items-center justify-center border border-border rounded translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 shrink-0">
                      <ChevronRightIcon className="h-3 w-3" />
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="mx-8 lg:mx-10 border-t border-foreground/10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          © 2026 DataBlue · SQUADCUBE SOLUTIONS PRIVATE LIMITED
        </p>
        <p className="text-xs text-muted-foreground">
          Built in Madurai, India 🇮🇳
        </p>
      </div>

      {/* ── Flickering Grid Banner — exact same as Component ── */}
      <div className="w-full h-48 md:h-64 relative mt-6 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-background z-10" style={{ backgroundImage: "linear-gradient(to bottom, hsl(var(--background)) 0%, transparent 40%)" }} />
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
  );
}
