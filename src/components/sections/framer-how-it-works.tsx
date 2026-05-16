"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { ScrollReveal } from "@/components/scroll-reveal"

/* Exact Phosphor filled icons used by prod Framer site */
function UserFocusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" fill="currentColor">
      <path d="M84,120a44,44,0,1,1,44,44A44,44,0,0,1,84,120Zm126.16,57.18a8.21,8.21,0,0,0-10.86,2.41,87.42,87.42,0,0,1-5.52,6.85A79.76,79.76,0,0,0,172,165.1a4,4,0,0,0-4.84.32,59.8,59.8,0,0,1-78.26,0A4,4,0,0,0,84,165.1a79.71,79.71,0,0,0-21.79,21.31A87.66,87.66,0,0,1,40.37,136h15.4a8.2,8.2,0,0,0,6.69-3.28,8,8,0,0,0-.8-10.38l-24-24a8,8,0,0,0-11.32,0l-24,24a8,8,0,0,0-.8,10.38A8.2,8.2,0,0,0,8.23,136H24.3a104,104,0,0,0,188.18,52.67A8,8,0,0,0,210.16,177.18Zm45.23-52.24A8,8,0,0,0,248,120H231.7A104,104,0,0,0,43.52,67.33a8,8,0,0,0,13,9.34A88,88,0,0,1,215.63,120H200a8,8,0,0,0-5.66,13.66l24,24a8,8,0,0,0,11.32,0l24-24A8,8,0,0,0,255.39,124.94Z" />
    </svg>
  )
}
function MagicWandIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" fill="currentColor">
      <path d="M88.57,35A8,8,0,0,1,103.43,29l8,20A8,8,0,0,1,96.57,55ZM29,103.43l20,8A8,8,0,1,0,55,96.57l-20-8A8,8,0,0,0,29,103.43ZM227,152.57l-20-8A8,8,0,1,0,201,159.43l20,8A8,8,0,0,0,227,152.57ZM159.43,201A8,8,0,0,0,144.57,207l8,20A8,8,0,1,0,167.43,221ZM237.91,18.52a8,8,0,0,0-11.5-.18L174,70.75l-5.38-5.38a32,32,0,0,0-45.28,0L106.14,82.54a4,4,0,0,0,0,5.66l61.7,61.66a4,4,0,0,0,5.66,0l16.74-16.74a32.76,32.76,0,0,0,9.81-22.52,31.82,31.82,0,0,0-9.37-23.17l-5.38-5.37,52.2-52.17A8.22,8.22,0,0,0,237.91,18.52ZM85.64,90.34a8,8,0,0,0-11.49.18,8.22,8.22,0,0,0,.41,11.37L80.67,108,65.34,123.31A31.82,31.82,0,0,0,56,146.47,32.75,32.75,0,0,0,65.77,169l5,4.94L18.49,226.13a8.21,8.21,0,0,0-.61,11.1,8,8,0,0,0,11.72.43L82,185.25l5.37,5.38a32.1,32.1,0,0,0,45.29,0L148,175.31l6.34,6.35a8,8,0,0,0,11.32-11.32Z" />
    </svg>
  )
}
function GitBranchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" fill="currentColor">
      <path d="M104,64A32,32,0,1,0,64,95v66a32,32,0,1,0,16,0V95A32.06,32.06,0,0,0,104,64ZM88,192a16,16,0,1,1-16-16A16,16,0,0,1,88,192Zm144,0a32,32,0,1,1-40-31V110.63a8,8,0,0,0-2.34-5.66L152,67.31V96a8,8,0,0,1-16,0V48a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H163.31L201,93.66a23.85,23.85,0,0,1,7,17V161A32.06,32.06,0,0,1,232,192Z" />
    </svg>
  )
}

const steps = [
  {
    id: 0,
    label: "Sign Up",
    icon: UserFocusIcon,
    number: "01.",
    title: "CREATE\nACCOUNT",
    description:
      "Create an account in 30 seconds. 500 free credits per month. No card required. Get an API key immediately.",
    cta: { text: "Get Started", href: "/signup" },
  },
  {
    id: 1,
    label: "Configure",
    icon: MagicWandIcon,
    number: "02.",
    title: "CONFIGURE YOUR\nREQUEST",
    description:
      "REST or Python SDK — your pick. Specify URL, output format, schema, or crawl depth. The platform handles proxies, retries, anti-bot detection, and result caching.",
    cta: null,
  },
  {
    id: 2,
    label: "Get data",
    icon: GitBranchIcon,
    number: "03.",
    title: "RECEIVE\nCLEAN DATA",
    description:
      "Clean JSON, Markdown, or HTML back in under a second. Real-time SSE for async jobs, webhooks for production pipelines, NDJSON streaming for crawls.",
    cta: { text: "Get Started", href: "/signup" },
  },
]

export function FramerHowItWorks() {
  const [active, setActive] = useState(0)
  const step = steps[active]

  return (
    <section className="bg-background py-16 md:py-20">
      <div className="mx-auto max-w-[1100px] px-6">
        {/* Badge */}
        <ScrollReveal>
          <div className="mb-3 text-center">
            <span className="inline-block rounded-md border border-border px-4 py-1.5 font-[family-name:var(--font-dot)] text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Easy Onboarding
            </span>
          </div>
        </ScrollReveal>

        {/* Heading */}
        <ScrollReveal stagger={1}>
          <h2
            className="mb-10 text-center font-[family-name:var(--font-dot)] leading-[1.1] text-foreground md:mb-12"
            style={{ fontSize: "clamp(32px, 4vw, 48px)", letterSpacing: "-0.025em" }}
          >
            How it works?
          </h2>
        </ScrollReveal>

        {/* Tabs — floating pill design (matches prod) */}
        <ScrollReveal stagger={2}>
          <div className="mx-auto mb-12 max-w-4xl md:mb-16">
            <div className="relative flex">
              {steps.map((s) => {
                const Icon = s.icon
                const isActive = s.id === active
                return (
                  <button
                    key={s.id}
                    onClick={() => setActive(s.id)}
                    className="group relative z-10 flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-2xl px-5 py-4 text-left md:px-6 md:py-5"
                  >
                    {/* Sliding pill — shared layoutId animates it between tabs */}
                    {isActive && (
                      <motion.span
                        layoutId="how-it-works-pill"
                        className="absolute inset-0 -z-10 rounded-2xl bg-muted"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <div className="flex items-center gap-2.5 md:gap-3">
                      <Icon
                        className={cn(
                          "h-5 w-5 flex-shrink-0 transition-colors duration-300",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground/70"
                        )}
                      />
                      <span
                        className={cn(
                          "hidden text-[18px] font-medium tracking-[-0.02em] transition-colors duration-300 sm:inline",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground/70"
                        )}
                      >
                        {s.label}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-[18px] tabular-nums tracking-[-0.02em] transition-colors duration-300",
                        isActive
                          ? "font-medium text-foreground"
                          : "text-muted-foreground group-hover:text-foreground/70"
                      )}
                    >
                      0{s.id + 1}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Content area — two columns */}
        <div className="mx-auto grid max-w-4xl grid-cols-1 items-start gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
          {/* Left: Step detail */}
          <div className="flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {/* Large faded dot-matrix number */}
                <span
                  className="block font-[family-name:var(--font-dot)] leading-none text-muted-foreground/20"
                  style={{ fontSize: "clamp(40px, 5vw, 60px)" }}
                >
                  {step.number}
                </span>

                {/* Title */}
                <h3
                  className="mt-2 whitespace-pre-line font-[family-name:var(--font-dot)] uppercase leading-[1.05] text-foreground"
                  style={{ fontSize: "clamp(28px, 3vw, 36px)", letterSpacing: "-0.025em" }}
                >
                  {step.title}
                </h3>

                {/* Description */}
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                {/* CTA Button */}
                {step.cta && (
                  <a
                    href={step.cta.href}
                    className="mt-6 inline-flex items-center rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all duration-200 hover:scale-[1.03] hover:opacity-90"
                  >
                    {step.cta.text}
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Login form mockup */}
          <ScrollReveal variant="right" stagger={3}>
            <div className="rounded-2xl bg-background p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_rgba(0,0,0,0.06)] md:p-7">
              {/* Status bars */}
              <div className="mb-5 flex items-center gap-1">
                <span className="h-4 w-1 rounded-full bg-blue-500" />
                <span className="h-4 w-1 rounded-full bg-blue-400" />
                <span className="h-4 w-1 rounded-full bg-blue-300" />
                <span className="h-3 w-1 rounded-full bg-blue-200" />
              </div>

              <h4 className="text-lg font-semibold text-foreground">
                Welcome back
              </h4>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Enter your credentials to continue.
              </p>

              {/* OAuth buttons */}
              <div className="mt-4 flex gap-2">
                <div className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-[11px] text-muted-foreground">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </div>
                <div className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-[11px] text-muted-foreground">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  Continue with GitHub
                </div>
              </div>

              {/* Divider */}
              <div className="my-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="font-[family-name:var(--font-dot)] text-[8px] uppercase tracking-[0.15em] text-muted-foreground/60">
                  or continue with email
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              {/* Email */}
              <div className="mb-3">
                <label className="mb-1 block font-[family-name:var(--font-dot)] text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  Email
                </label>
                <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-[13px] text-muted-foreground/50">
                  you@company.com
                </div>
              </div>

              {/* Password */}
              <div className="mb-5">
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-[family-name:var(--font-dot)] text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                    Password
                  </label>
                  <span className="text-[10px] text-muted-foreground/60">Forgot?</span>
                </div>
                <div className="flex items-center rounded-lg border border-border bg-muted/40 px-3 py-2">
                  <span className="flex-1 text-[13px] text-muted-foreground/50">••••••••</span>
                  <svg className="h-3.5 w-3.5 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>

              {/* Sign in button */}
              <div className="rounded-lg bg-foreground py-2.5 text-center text-sm font-medium text-background">
                Sign in &nbsp;&rarr;
              </div>
            </div>
          </ScrollReveal>
        </div>

      </div>
    </section>
  )
}
