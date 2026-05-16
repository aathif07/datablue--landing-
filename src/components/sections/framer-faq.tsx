"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Plus, X } from "lucide-react"

const faqs = [
  {
    question: "What is DataBlue?",
    answer:
      "DataBlue is a web scraping and data extraction platform with 24+ APIs. You send a URL or a search query, and we return clean, structured data as markdown, HTML, JSON, or training-ready JSON.",
  },
  {
    question: "Do I need technical skills to use it?",
    answer:
      "No. The dashboard lets anyone paste a URL and get results visually. For automation, we offer Python and Node.js SDKs, plus a standard REST API that works with any language or no-code tool.",
  },
  {
    question: "What sites does DataBlue work on?",
    answer:
      "Almost any publicly accessible site. Our 5-tier scraping engine includes HTTP racing, stealth browsers, anti-bot bypass, and proxy rotation. We handle Cloudflare, DataDome, PerimeterX, and more.",
  },
  {
    question: "How is pricing structured?",
    answer:
      "Credit-based. 1 credit = 1 API call. Free tier gives you 1,000 credits per month. Paid plans start at \u20B92,499/month (~$30) for 25,000 credits. Credits never expire on paid plans.",
  },
  {
    question: "Can I use DataBlue for AI training and RAG?",
    answer:
      "Yes. Export any scrape or crawl as training-ready NDJSON \u2014 chunked, deduplicated, PII-scrubbed, with a manifest. Pipe directly into LangChain, LlamaIndex, or your custom RAG pipeline.",
  },
]

export function FramerFaq() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-6">
        {/* Badge */}
        <ScrollReveal>
          <div className="mb-4 text-center">
            <span className="inline-block rounded-full border border-border bg-card px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              FAQ
            </span>
          </div>
        </ScrollReveal>

        {/* Heading */}
        <ScrollReveal stagger={1}>
          <h2
            className="mb-3 text-center font-[family-name:var(--font-dot)] uppercase leading-[1.1] tracking-normal"
            style={{ fontSize: "clamp(26px, 3.3vw, 44px)" }}
          >
            Frequently Asked Questions
          </h2>
        </ScrollReveal>

        {/* Subtitle */}
        <ScrollReveal stagger={2}>
          <p className="mx-auto mb-12 max-w-lg text-center text-sm leading-relaxed text-muted-foreground md:mb-16 md:text-base">
            Do you want to learn more about us, let&apos;s go the blog page.
          </p>
        </ScrollReveal>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i
            return (
              <ScrollReveal key={i} stagger={i + 3}>
                <div
                  className="rounded-2xl bg-muted transition-colors duration-300"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? -1 : i)}
                    className="flex w-full items-center justify-between px-6 py-5 text-left"
                  >
                    <span className="pr-4 text-sm font-medium text-foreground md:text-base">
                      {faq.question}
                    </span>
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center text-muted-foreground">
                      {isOpen ? (
                        <X className="h-5 w-5" strokeWidth={1.8} />
                      ) : (
                        <Plus className="h-5 w-5" strokeWidth={1.8} />
                      )}
                    </span>
                  </button>

                  <div
                    className={cn(
                      "grid transition-all duration-300 ease-in-out",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )
          })}
        </div>

        {/* CTA */}
        <ScrollReveal stagger={8}>
          <div className="mt-10 text-center md:mt-14">
            <a
              href="/contact"
              className="inline-flex items-center rounded-full bg-foreground px-7 py-3 text-sm font-medium text-background transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.97]"
            >
              Help Center
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
