import { Clock, Coins, Cpu, ShieldCheck } from "lucide-react"
import type { LucideIcon } from "lucide-react"

type Principle = {
  Icon: LucideIcon
  title: string
  lead: string
  body: string
  why: string
  pulseDelay: string
}

const PRINCIPLES: Principle[] = [
  {
    Icon: Clock,
    title: "Credits never expire.",
    lead: "Every credit you pay for is yours to keep.",
    body:
      "We don't take back unused credits at month-end. Your money, your timeline. Buy a year of credits in January and use them in November — works the same.",
    why:
      "Every other Google SERP API treats unused credits like hotel points. That's not how infrastructure should work.",
    pulseDelay: "0s",
  },
  {
    Icon: Coins,
    title: "1 request = 1 credit.",
    lead: "No multipliers. No stacked charges.",
    body:
      "No \"Google SERP costs 25× because it's a protected site\" surprise. What you see on the pricing page is what you pay on the invoice.",
    why: "Predictable costs let you budget with confidence and forecast unit economics.",
    pulseDelay: "1s",
  },
  {
    Icon: Cpu,
    title: "AI-ready by default.",
    lead: "Structured JSON · LLM extraction · MCP support — every plan.",
    body: 'No "AI tier" upsell. No feature gates between you and clean data.',
    why:
      "2026 is the AI-native era. Your SERP API should be built for agents, not 2014-era scrapers.",
    pulseDelay: "2s",
  },
  {
    Icon: ShieldCheck,
    title: "Pay for success.",
    lead: "Only successful responses consume credits.",
    body:
      "Timeouts, CAPTCHA blocks, and 429s are retried for free until they succeed. You only pay when you get data.",
    why: "Zero-risk trials. No surprise bills from failed requests.",
    pulseDelay: "3s",
  },
]

export function Principles() {
  return (
    <section className="mx-auto max-w-[1280px] px-7 py-12" id="principles">
      <div className="serp-reveal reveal flex flex-col items-center gap-[18px] text-center mb-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          Our Principles
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none font-normal text-foreground">
          Infrastructure for the <span className="text-serp-blue">AI era</span>.
        </h2>
        <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
          Four things we do differently — and why they matter for your stack.
        </p>
      </div>

      <div className="serp-reveal-stagger reveal-stagger mt-10 grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        {PRINCIPLES.map((p, i) => {
          const isLast = i === PRINCIPLES.length - 1
          return (
            <article
              key={p.title}
              className={`group relative rounded-[16px] border border-serp-line bg-white p-[22px] transition-all duration-300 hover:border-serp-blue-soft hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-serp-bg-2 ${
                isLast ? "" : "mb-0"
              }`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-serp-blue-soft/20">
                <p.Icon className="w-6 h-6 text-serp-blue" />
              </div>
              <h3 className="font-[family-name:var(--font-dot)] text-lg text-foreground mb-2">
                {p.title}
              </h3>
              <p className="text-sm font-medium text-serp-fg-2 mb-3">{p.lead}</p>
              <p className="text-sm leading-[1.6] text-serp-fg-2 mb-4">{p.body}</p>
              <div className="rounded-md bg-serp-bg-1 p-3 text-xs text-serp-fg-3 dark:bg-serp-bg-3">
                <span className="font-medium text-foreground">Why: </span>
                {p.why}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}