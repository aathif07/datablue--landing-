"use client"

type Props = {
  onOpenCompare: () => void
}

export function PersonaPaths({ onOpenCompare }: Props) {
  return (
    <section className="w-full pt-12 pb-8 bg-white dark:bg-serp-bg">
      <div className="mx-auto max-w-[1280px] px-7">
        <div className="serp-reveal reveal flex flex-col items-center gap-[18px] text-center mb-[18px]">
          <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
            // Pick your path
          </span>
          <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none font-normal text-foreground">
            We&apos;ll get you to <span className="text-serp-blue">SERP data</span> fast.
          </h2>
          <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
            Visitors arrive with very different contexts. Self-select the on-ramp that fits where you are
            today.
          </p>
        </div>

        <div className="serp-reveal-stagger reveal-stagger mt-9 grid grid-cols-1 lg:grid-cols-3 gap-0 border border-serp-line rounded-2xl bg-white dark:bg-serp-bg-2 overflow-hidden">
          {/* Card 1 */}
          <div className="group relative flex flex-col gap-3 p-[24px_22px] border-b lg:border-b-0 lg:border-r border-serp-line overflow-hidden cursor-default transition-[background,transform] duration-[250ms] hover:bg-serp-bg-2 dark:hover:bg-serp-bg-3 before:content-[''] before:absolute before:left-0 before:right-0 before:top-0 before:h-0.5 before:bg-serp-blue before:scale-x-0 before:origin-left before:transition-transform before:duration-[400ms] before:ease-[cubic-bezier(.16,1,.3,1)] hover:before:scale-x-100">
            <div className="flex items-center justify-between">
              <div className="w-[38px] h-[38px] border border-serp-line rounded-lg flex items-center justify-center text-serp-blue bg-white dark:bg-serp-bg-3 transition-[background,color,transform] duration-[250ms] group-hover:bg-serp-blue group-hover:text-white group-hover:-translate-y-0.5 animate-serp-bob">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M5 12l4-9 6 21 4-12h4" />
                </svg>
              </div>
              <div className="font-[family-name:var(--font-dot)] text-serp-fg-4 text-2xl">01</div>
            </div>
            <h3 className="font-[family-name:var(--font-dot)] text-[26px] font-normal leading-none text-foreground">Just Starting</h3>
            <p className="text-[13.5px] text-serp-fg-2 leading-[1.6]">
              New to scraping Google? Build your first SERP tracker in 5 minutes. We handle proxies,
              CAPTCHAs, geolocation, and JS rendering.
            </p>
            <ul className="list-none flex flex-col gap-2 mt-1.5 text-[13px] text-serp-fg-2 p-0">
              {["1,000 free SERP credits monthly — never expire", "No credit card required to start", "Quickstart tutorial + complete API reference", "All AI-ready features on the free tier"].map((item) => (
                <li key={item} className="flex gap-2 items-start leading-[1.45] before:content-[''] before:w-3.5 before:h-3.5 before:flex-shrink-0 before:mt-[3px] before:bg-no-repeat before:bg-center before:bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22none%22%20stroke=%22%231a3cff%22%20stroke-width=%222%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22><path%20d=%22M3%208.5l3%203%207-7%22/></svg>')]">
                  {item}
                </li>
              ))}
            </ul>
            <div className="font-mono text-[10.5px] tracking-[0.14em] text-serp-fg-3 uppercase border-t border-dashed border-serp-line pt-[14px] mt-auto">
              Perfect for<b className="text-foreground font-medium normal-case tracking-normal font-sans text-[13px] block mt-1">indie hackers · weekend SEO projects</b>
            </div>
            <a className="inline-flex items-center gap-2 px-[18px] py-3 rounded-lg text-[13.5px] font-medium bg-foreground text-background hover:bg-[#1a1a1a] dark:hover:bg-white transition-all whitespace-nowrap mt-3.5 self-start" href="/signup">
              Start Free <span className="transition-transform duration-[250ms] group-hover:translate-x-[3px]">→</span>
            </a>
          </div>

          {/* Card 2 — featured with gradient bg */}
          <div className="group relative flex flex-col gap-3 p-[24px_22px] border-b lg:border-b-0 lg:border-r border-serp-line overflow-hidden cursor-default transition-[background,transform] duration-[250ms] bg-[linear-gradient(180deg,rgba(26,60,255,.025),transparent_40%)] dark:bg-[linear-gradient(180deg,rgba(106,130,255,.06),transparent_40%)] hover:bg-[linear-gradient(180deg,rgba(26,60,255,.04),var(--serp-bg-2)_60%)] dark:hover:bg-[linear-gradient(180deg,rgba(106,130,255,.12),var(--serp-bg-3)_60%)] before:content-[''] before:absolute before:left-0 before:right-0 before:top-0 before:h-0.5 before:bg-serp-blue before:scale-x-0 before:origin-left before:transition-transform before:duration-[400ms] before:ease-[cubic-bezier(.16,1,.3,1)] hover:before:scale-x-100">
            <div className="flex items-center justify-between">
              <div className="w-[38px] h-[38px] border border-serp-line rounded-lg flex items-center justify-center text-serp-blue bg-white dark:bg-serp-bg-3 transition-[background,color,transform] duration-[250ms] group-hover:bg-serp-blue group-hover:text-white group-hover:-translate-y-0.5 animate-serp-bob [animation-delay:0.9s]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />
                </svg>
              </div>
              <div className="font-[family-name:var(--font-dot)] text-serp-fg-4 text-2xl">02</div>
            </div>
            <h3 className="font-[family-name:var(--font-dot)] text-[26px] font-normal leading-none text-foreground">Already Scraping</h3>
            <p className="text-[13.5px] text-serp-fg-2 leading-[1.6]">
              Switching from SerpAPI, DataForSEO, or ValueSERP? Migrate in under 10 minutes — drop-in
              compatible response shape.
            </p>
            <ul className="list-none flex flex-col gap-2 mt-1.5 text-[13px] text-serp-fg-2 p-0">
              {["SerpAPI-style response schema", "Save up to 60% vs your current provider", "Cleaner output, ready for LLM ingestion", "Credits roll over — never vanish"].map((item) => (
                <li key={item} className="flex gap-2 items-start leading-[1.45] before:content-[''] before:w-3.5 before:h-3.5 before:flex-shrink-0 before:mt-[3px] before:bg-no-repeat before:bg-center before:bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22none%22%20stroke=%22%231a3cff%22%20stroke-width=%222%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22><path%20d=%22M3%208.5l3%203%207-7%22/></svg>')]">
                  {item}
                </li>
              ))}
            </ul>
            <div className="font-mono text-[10.5px] tracking-[0.14em] text-serp-fg-3 uppercase border-t border-dashed border-serp-line pt-[14px] mt-auto">
              Perfect for<b className="text-foreground font-medium normal-case tracking-normal font-sans text-[13px] block mt-1">cost-conscious growth teams</b>
            </div>
            <button className="inline-flex items-center gap-2 px-[18px] py-3 rounded-lg text-[13.5px] font-medium bg-foreground text-background hover:bg-[#1a1a1a] dark:hover:bg-white transition-all whitespace-nowrap mt-3.5 self-start" onClick={onOpenCompare}>
              Compare My Provider <span className="transition-transform duration-[250ms] group-hover:translate-x-[3px]">→</span>
            </button>
          </div>

          {/* Card 3 */}
          <div className="group relative flex flex-col gap-3 p-[24px_22px] overflow-hidden cursor-default transition-[background,transform] duration-[250ms] hover:bg-serp-bg-2 dark:hover:bg-serp-bg-3 before:content-[''] before:absolute before:left-0 before:right-0 before:top-0 before:h-0.5 before:bg-serp-blue before:scale-x-0 before:origin-left before:transition-transform before:duration-[400ms] before:ease-[cubic-bezier(.16,1,.3,1)] hover:before:scale-x-100">
            <div className="flex items-center justify-between">
              <div className="w-[38px] h-[38px] border border-serp-line rounded-lg flex items-center justify-center text-serp-blue bg-white dark:bg-serp-bg-3 transition-[background,color,transform] duration-[250ms] group-hover:bg-serp-blue group-hover:text-white group-hover:-translate-y-0.5 animate-serp-bob [animation-delay:1.6s]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M3 17l6-6 4 4 8-8M21 8h-5M21 8v5" />
                </svg>
              </div>
              <div className="font-[family-name:var(--font-dot)] text-serp-fg-4 text-2xl">03</div>
            </div>
            <h3 className="font-[family-name:var(--font-dot)] text-[26px] font-normal leading-none text-foreground">Running at Scale</h3>
            <p className="text-[13.5px] text-serp-fg-2 leading-[1.6]">
              Need enterprise reliability for millions of SERP queries with strict uptime, dedicated
              capacity, and custom contracts.
            </p>
            <ul className="list-none flex flex-col gap-2 mt-1.5 text-[13px] text-serp-fg-2 p-0">
              {["99.9% uptime SLA · real-time monitoring", "Priority support + private Slack", "Volume discounts · annual contracts", "Dedicated infrastructure & IPs"].map((item) => (
                <li key={item} className="flex gap-2 items-start leading-[1.45] before:content-[''] before:w-3.5 before:h-3.5 before:flex-shrink-0 before:mt-[3px] before:bg-no-repeat before:bg-center before:bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22none%22%20stroke=%22%231a3cff%22%20stroke-width=%222%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22><path%20d=%22M3%208.5l3%203%207-7%22/></svg>')]">
                  {item}
                </li>
              ))}
            </ul>
            <div className="font-mono text-[10.5px] tracking-[0.14em] text-serp-fg-3 uppercase border-t border-dashed border-serp-line pt-[14px] mt-auto">
              Perfect for<b className="text-foreground font-medium normal-case tracking-normal font-sans text-[13px] block mt-1">Series A+ · agencies · enterprise</b>
            </div>
            <a className="inline-flex items-center gap-2 px-[18px] py-3 rounded-lg text-[13.5px] font-medium bg-foreground text-background hover:bg-[#1a1a1a] dark:hover:bg-white transition-all whitespace-nowrap mt-3.5 self-start" href="/contact">
              Contact Sales <span className="transition-transform duration-[250ms] group-hover:translate-x-[3px]">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
