import Image from "next/image"
import { ScrollReveal } from "@/components/scroll-reveal"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/*  Testimonial data                                                   */
/* ------------------------------------------------------------------ */

const testimonials = [
  {
    name: "Palani B",
    company: "Valar Digital",
    title: "BEST REPLACEMENT EVER",
    text: "We were spending 6 hours a week manually pulling competitor pricing. DataBlue replaced all of that with one API call on a cron job. Our pricing team gets fresh data every morning before standup.",
    avatar: "/landing/avatars/palani.jpg",
    logo: "/partners/logo3.png",
  },
  {
    name: "Arun Andiselvam",
    company: "AppKodes",
    title: "SUCCESS AT IT'S PEAK",
    text: "We tried three scraping tools before DataBlue. Two broke on Cloudflare sites, one charged us per failed request. DataBlue\u2019s stealth mode just works, and we only pay for successful scrapes. Switched in an afternoon.",
    avatar: "/landing/avatars/arun.jpg",
    logo: "/partners/logo2.png",
  },
  {
    name: "Rajesh Muthumari",
    company: "Digimaxx",
    title: "EASY EXPORT",
    text: "The trainpack export is what sold me. I was writing custom ETL scripts to clean and chunk scraped content for our RAG pipeline. Now I just hit the export endpoint and get PII-scrubbed, chunked NDJSON ready to ingest.",
    avatar: "/landing/avatars/rajesh.jpg",
    logo: "/partners/logo7.png",
  },
  {
    name: "Shaik MD Ali",
    company: "Localhost",
    title: "TECHNICAL STACK",
    text: "The Node.js SDK is the cleanest API client I\u2019ve used this year. Full TypeScript types, async/await everywhere, and the error classes actually tell you what went wrong. Built a client\u2019s entire scraping pipeline in a weekend.",
    avatar: "/landing/avatars/shaik.jpg",
    logo: "/partners/logo5.png",
  },
  {
    name: "Ashok Kumar",
    company: "PickMyCareer",
    title: "BEST DATA QUALITY",
    text: "I\u2019m not a developer. I opened the dashboard, pasted a URL, hit scrape, and had clean markdown in two seconds. Showed it to our engineering team and they had the SDK integrated by end of day.",
    avatar: "/landing/avatars/ashok.jpg",
    logo: "/logo.png",
  },
  {
    name: "Kirubakaran Kiran",
    company: "TasX SEO",
    title: "SEO AUDIT",
    text: "We run site audits for 40+ clients a month. The map API finds every URL on a domain faster than any crawler we\u2019ve used, and the crawl API pulls content and metadata in one pass. Cut our audit prep time in half.",
    avatar: "/landing/avatars/kirubakaran.jpg",
    logo: "/partners/logo6.png",
  },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function FramerTestimonials() {
  return (
    <section
      className="relative overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(53,234,158,0.16),_transparent_35%),linear-gradient(180deg,_rgba(255,255,255,0.98),_rgba(241,254,248,0.94)_45%,_rgba(255,255,255,0.98))] py-24 md:py-32 dark:bg-[radial-gradient(circle_at_top,_rgba(53,234,158,0.12),_transparent_35%),linear-gradient(180deg,_rgba(4,32,24,0.96),_rgba(10,77,59,0.9)_45%,_rgba(4,32,24,0.98))]"
      style={{
        backgroundPosition: "center top",
      }}
    >
      {/* Overlay for readability */}
      <div className="pointer-events-none absolute inset-0 bg-white/30 dark:bg-background/60" />

      <div className="relative mx-auto max-w-6xl px-6">
        {/* Badge */}
        <ScrollReveal>
          <div className="mb-5 text-center">
            <span className="inline-block rounded-full border border-border/40 bg-white/80 px-5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground shadow-sm backdrop-blur-md dark:bg-card/80">
              Loved By 200+ Teams Worldwide
            </span>
          </div>
        </ScrollReveal>

        {/* Title */}
        <ScrollReveal stagger={1}>
          <h2
            className="mb-5 text-center font-[family-name:var(--font-dot)] uppercase leading-[1.1] tracking-normal text-foreground"
            style={{ fontSize: "clamp(28px, 3.5vw, 48px)" }}
          >
            What People Are Saying
          </h2>
        </ScrollReveal>

        {/* Subtitle */}
        <ScrollReveal stagger={2}>
          <p className="mx-auto mb-12 max-w-[640px] text-center text-base leading-relaxed text-muted-foreground">
            See how startups and creators are using DataBlue to move faster,
            perform better, and convert more users.
          </p>
        </ScrollReveal>

        {/* Testimonial grid — 3x2 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <ScrollReveal key={t.name} stagger={i + 3}>
              <div
                className={cn(
                  "rounded-xl border border-border/30 bg-card p-5 md:p-6",
                  "shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:border-border/60",
                  "dark:bg-card/90 dark:backdrop-blur-sm"
                )}
              >
                {/* Top row: avatar + name/company + company logo */}
                <div className="mb-4 flex items-center gap-3">
                  {/* Avatar */}
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={40}
                    height={40}
                    className="h-10 w-10 flex-shrink-0 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
                  />

                  {/* Name + company */}
                  <div className="min-w-0 flex-1">
                    <p className="font-[family-name:var(--font-dot)] text-[13px] uppercase tracking-wide text-foreground">
                      {t.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.company}
                    </p>
                  </div>

                  {/* Company logo */}
                  <Image
                    src={t.logo}
                    alt={t.company}
                    width={30}
                    height={30}
                    className="h-[30px] w-[30px] flex-shrink-0 rounded-full object-contain"
                  />
                </div>

                {/* Review title */}
                <h3 className="mb-2 font-[family-name:var(--font-dot)] text-[13px] uppercase tracking-wide text-muted-foreground/70">
                  {t.title}
                </h3>

                {/* Review body */}
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  {t.text}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
