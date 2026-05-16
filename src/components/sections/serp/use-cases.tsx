import { Bot, TrendingUp, Target, Search } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { MagicText } from "@/components/ui/magic-text"

type UseCase = {
  num: string
  Icon: LucideIcon
  title: string
  description: string
  example: string
  popular: string
  why: string
  bobDelay: string
}

const USE_CASES: UseCase[] = [
  {
    num: "01",
    Icon: Bot,
    title: "AI Search Agents & Perplexity-style tools",
    description:
      "Build research agents that browse Google live, pull the top 10 results, and synthesize the findings with an LLM. Fresh, structured search data without HTML token overhead.",
    example:
      '"Find the top 5 AI coding assistants released in the last 90 days and summarize their pricing."',
    popular: "AI startups · research teams · internal knowledge tools",
    why: "Structured JSON cuts LLM input costs by ~80% vs raw HTML",
    bobDelay: "0s",
  },
  {
    num: "02",
    Icon: TrendingUp,
    title: "SEO Rank Tracking & SERP Monitoring",
    description:
      "Power your own rank tracker, internal SEO dashboard, or client reporting tool. Pull thousands of positions daily, monitor SERP feature changes, alert on competitor moves.",
    example: "Track 1,000 client keywords across 12 countries every morning at 6 AM.",
    popular: "SEO agencies · in-house SEO · affiliate marketers",
    why: "Credits never expire — perfect for irregular monitoring",
    bobDelay: "0.6s",
  },
  {
    num: "03",
    Icon: Target,
    title: "Competitor Intelligence & Pricing",
    description:
      "Monitor competitor product pages, pricing, inventory, and reviews at scale. Build alerts for stock-outs, price changes, or new product launches.",
    example: "Scrape 50,000 product pages every 6 hours across 8 competitor sites.",
    popular: "E-commerce · price intelligence firms · market researchers",
    why: "Stealth mode bypasses anti-bot without proxies",
    bobDelay: "1.2s",
  },
  {
    num: "04",
    Icon: Search,
    title: "Data for LLMs & RAG Pipelines",
    description:
      "Feed clean, chunked, PII-scrubbed content into your vector database. Training data, internal docs, or real-time web content — normalized to markdown or JSON.",
    example: "Ingest 500 blog posts, strip PII, chunk by semantic sections, store in Pinecone.",
    popular: "AI engineers · data teams · documentation tools",
    why: "Trainpack export gives you ready-to-use data, no cleanup needed",
    bobDelay: "1.8s",
  },
]

export function UseCases() {
  return (
    <section
      className="reveal-features mx-auto max-w-[1280px] px-7 py-12"
      id="use-cases"
    >
      <div className="serp-reveal reveal flex flex-col items-center gap-[18px] text-center mb-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          Use Cases
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none font-normal text-foreground">
          Built for <span className="text-serp-blue">real workflows</span>.
        </h2>
        <MagicText 
          text="From AI agents to SEO dashboards — here's how teams use DataBlue."
          className="justify-center"
          textClassName="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]"
        />
      </div>

      <div className="serp-reveal-stagger reveal-stagger mt-10 grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        {USE_CASES.map((u, i) => {
          const isLast = i === USE_CASES.length - 1
          return (
            <article
              key={u.num}
              className={`group relative rounded-[16px] border border-serp-line bg-white p-[22px] transition-all duration-300 hover:border-serp-blue-soft hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-serp-bg-2 ${
                isLast ? "" : "mb-0"
              }`}
            >
              <div className="flex items-center gap-3 mb-[14px]">
                <span className="font-mono text-xs text-serp-blue">
                  {u.num}
                </span>
                <u.Icon className="w-5 h-5 text-serp-fg-3" />
              </div>
              <h3 className="font-[family-name:var(--font-dot)] text-lg text-foreground mb-[10px]">
                {u.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-serp-fg-2 mb-[14px]">
                {u.description}
              </p>
              <div className="rounded-md bg-serp-bg-1 p-[14px] font-mono text-[11px] leading-[1.5] text-serp-fg-3 dark:bg-serp-bg-3">
                {u.example}
              </div>
              <div className="mt-4">
                <span className="inline-block rounded-full bg-serp-blue-soft/30 px-[10px] py-[4px] text-[10px] font-medium text-serp-blue">
                  {u.popular}
                </span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}