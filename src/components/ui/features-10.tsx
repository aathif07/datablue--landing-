"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Calendar, LucideIcon, MapIcon } from "lucide-react"
import { ReactNode } from "react"

export function Features10() {
  return (
    <section className="bg-[#0b0b0e] py-16 md:py-32 text-white">
      <div className="mx-auto max-w-2xl px-6 lg:max-w-5xl">
        {/* Section Header for Integrations as requested */}
        <div className="text-center mb-12 flex flex-col items-center gap-3">
          <span className="inline-block border border-zinc-800 bg-zinc-900 px-3 py-1 rounded-md font-mono text-[10.5px] text-zinc-400 tracking-[0.18em] uppercase">
            // Integrations
          </span>
          <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-white font-normal">
            Connect with your favorite tools
          </h2>
          <p className="max-w-[620px] text-zinc-400 text-[15px] leading-[1.6]">
            Seamlessly integrate DataBlue with your existing workflow and stack.
          </p>
        </div>

        <div className="mx-auto grid gap-4 lg:grid-cols-2">
          {/* Card 1 */}
          <FeatureCard>
            <CardHeader className="pb-3">
              <CardHeading
                icon={MapIcon}
                title="Real time location tracking"
                description="Advanced tracking system, Instantly locate all your assets."
              />
            </CardHeader>

            <div className="relative mb-6 border-t border-dashed border-zinc-800 sm:mb-0">
              {/* Improved blue glow at the bottom matching the user's screenshot */}
              <div className="absolute inset-0 [background:radial-gradient(100%_100%_at_50%_100%,rgba(26,60,255,0.3),transparent_70%)]"></div>
              <div className="aspect-[76/59] p-1 px-6">
                <DualModeImage
                  darkSrc="https://tailark.com/_next/image?url=%2Fpayments.png&w=3840&q=75"
                  lightSrc="https://tailark.com/_next/image?url=%2Fpayments-light.png&w=3840&q=75"
                  alt="payments illustration"
                  width={1207}
                  height={929}
                />
              </div>
            </div>
          </FeatureCard>

          {/* Card 2 */}
          <FeatureCard>
            <CardHeader className="pb-3">
              <CardHeading
                icon={Calendar}
                title="Advanced Scheduling"
                description="Scheduling system, Instantly locate all your assets."
              />
            </CardHeader>

            <CardContent>
              <div className="relative mb-6 sm:mb-0">
                <div className="absolute -inset-6 [background:radial-gradient(50%_50%_at_75%_50%,transparent,hsl(var(--background))_100%)]"></div>
                <div className="aspect-[76/59] border border-zinc-800">
                  <DualModeImage
                    darkSrc="https://tailark.com/_next/image?url=%2Forigin-cal-dark.png&w=3840&q=75"
                    lightSrc="https://tailark.com/_next/image?url=%2Forigin-cal.png&w=3840&q=75"
                    alt="calendar illustration"
                    width={1207}
                    height={929}
                  />
                </div>
              </div>
            </CardContent>
          </FeatureCard>

          {/* Card 3 (Full width) */}
          <FeatureCard className="p-6 lg:col-span-2">
            <p className="mx-auto my-6 max-w-md text-balance text-center text-2xl font-semibold text-white">
              Smart scheduling with automated reminders for maintenance.
            </p>

            <div className="flex justify-center gap-6 overflow-hidden">
              <CircularUI
                label="Inclusion"
                circles={[{ pattern: "border" }, { pattern: "border" }]}
              />

              <CircularUI
                label="Inclusion"
                circles={[{ pattern: "none" }, { pattern: "primary" }]}
              />

              <CircularUI
                label="Join"
                circles={[{ pattern: "blue" }, { pattern: "none" }]}
              />

              <CircularUI
                label="Exclusion"
                circles={[{ pattern: "primary" }, { pattern: "none" }]}
                className="hidden sm:block"
              />
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  )
}

interface FeatureCardProps {
  children: ReactNode
  className?: string
}

const FeatureCard = ({ children, className }: FeatureCardProps) => (
  <Card className={cn("group relative rounded-none border-zinc-800 bg-zinc-900 shadow-zinc-950/5", className)}>
    <CardDecorator />
    {children}
  </Card>
)

const CardDecorator = () => (
    <>
        <span className="border-blue-600 absolute -left-px -top-px block size-2 border-l-2 border-t-2"></span>
        <span className="border-blue-600 absolute -right-px -top-px block size-2 border-r-2 border-t-2"></span>
        <span className="border-blue-600 absolute -bottom-px -left-px block size-2 border-b-2 border-l-2"></span>
        <span className="border-blue-600 absolute -bottom-px -right-px block size-2 border-b-2 border-r-2"></span>
    </>
)

interface CardHeadingProps {
  icon: LucideIcon
  title: string
  description: string
}

const CardHeading = ({ icon: Icon, title, description }: CardHeadingProps) => (
  <div className="p-6">
    <span className="text-zinc-400 flex items-center gap-2 text-sm">
      <Icon className="size-4" />
      {title}
    </span>
    <p className="mt-4 text-xl font-semibold text-white">{description}</p>
  </div>
)

interface DualModeImageProps {
  darkSrc: string
  lightSrc: string
  alt: string
  width: number
  height: number
  className?: string
}

const DualModeImage = ({ darkSrc, lightSrc, alt, width, height, className }: DualModeImageProps) => (
  <>
    <img
      src={darkSrc}
      className={cn("hidden dark:block", className)}
      alt={`${alt} dark`}
      width={width}
      height={height}
    />
    <img
      src={lightSrc}
      className={cn("shadow dark:hidden", className)}
      alt={`${alt} light`}
      width={width}
      height={height}
    />
  </>
)

interface CircleConfig {
  pattern: "none" | "border" | "primary" | "blue"
}

interface CircularUIProps {
  label: string
  circles: CircleConfig[]
  className?: string
}

const CircularUI = ({ label, circles, className }: CircularUIProps) => (
  <div className={className}>
    <div className="bg-gradient-to-b from-zinc-700 size-fit rounded-2xl to-transparent p-px">
      <div className="bg-gradient-to-b from-zinc-900 to-zinc-800 relative flex aspect-square w-fit items-center -space-x-4 rounded-[15px] p-4">
        {circles.map((circle, i) => (
          <div
            key={i}
            className={cn("size-7 rounded-full border sm:size-8", {
              "border-blue-600": circle.pattern === "none",
              "border-zinc-700 bg-[repeating-linear-gradient(-45deg,hsl(var(--border)),hsl(var(--border))_1px,transparent_1px,transparent_4px)]": circle.pattern === "border",
              "border-blue-600 bg-zinc-900 bg-[repeating-linear-gradient(-45deg,rgba(26,60,255,0.5),rgba(26,60,255,0.5)_1px,transparent_1px,transparent_4px)]": circle.pattern === "primary",
              "bg-zinc-900 z-1 border-blue-500 bg-[repeating-linear-gradient(-45deg,theme(colors.blue.500),theme(colors.blue.500)_1px,transparent_1px,transparent_4px)]": circle.pattern === "blue",
            })}></div>
        ))}
      </div>
    </div>
    <span className="text-zinc-500 mt-1.5 block text-center text-sm">{label}</span>
  </div>
)
