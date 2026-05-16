"use client"

import * as React from "react"
import WorldMap from "@/components/ui/world-map"

const CODE_SAMPLE = `<span class="c"># pull mobile SERP for biryani in Madurai, in Tamil</span>
<span class="b">result</span> = datablue.<span class="k">serp</span>(
    query=<span class="s">"best biryani"</span>,
    location=<span class="s">"Madurai, Tamil Nadu, India"</span>,
    google_domain=<span class="s">"google.co.in"</span>,
    hl=<span class="s">"ta"</span>,    <span class="c"># interface language</span>
    gl=<span class="s">"in"</span>,    <span class="c"># country</span>
    device=<span class="s">"mobile"</span>
)`

export function FeatureWorldMapVisual() {
  return (
    <div
      className="feat-vis border border-serp-line rounded-xl bg-white dark:bg-serp-bg-2 overflow-hidden min-h-[340px] relative min-w-0 flex flex-col"
      style={{ direction: "ltr" }}
    >
      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-serp-line bg-[#fafafa] dark:bg-serp-bg-3 font-mono text-[10.5px] text-serp-fg-3 uppercase tracking-[0.14em]">
        <span>// global connectivity</span>
        <span>195 countries · 50 languages</span>
      </div>
      
      <div className="flex-1 p-2 flex items-center justify-center bg-[#fafafa] dark:bg-black/20">
        <WorldMap
          lineColor="#1a3cff"
        dots={[
          {
            start: { lat: 64.2008, lng: -149.4937 }, // Alaska
            end: { lat: 34.0522, lng: -118.2437 }, // LA
          },
          {
            start: { lat: 64.2008, lng: -149.4937 }, // Alaska
            end: { lat: -15.7975, lng: -47.8919 }, // Brazil
          },
          {
            start: { lat: 9.9252, lng: 78.1198 }, // Madurai, India
            end: { lat: 35.6762, lng: 139.6503 }, // Tokyo
          },
          {
            start: { lat: 9.9252, lng: 78.1198 }, // Madurai, India
            end: { lat: 51.5074, lng: -0.1278 }, // London
          },
          {
            start: { lat: 38.7223, lng: -9.1393 }, // Lisbon
            end: { lat: -15.7975, lng: -47.8919 }, // Brazil
          },
          {
            start: { lat: 51.5074, lng: -0.1278 }, // London
            end: { lat: 28.6139, lng: 77.209 }, // New Delhi
          },
        ]}
        />
      </div>

      <div className="p-4 border-t border-serp-line bg-white dark:bg-serp-bg-2">
        <div className="grid grid-cols-4 max-[640px]:grid-cols-2 gap-2.5">
          {[
            { v: "195+", l: "Countries" },
            { v: "50+", l: "Languages" },
            { v: "3", l: "Devices" },
            { v: "city", l: "Granularity" },
          ].map((s) => (
            <div
              key={s.l}
              className="px-3 py-2 border border-serp-line rounded-lg bg-[#fafafa] dark:bg-serp-bg-3"
            >
              <div className="font-[family-name:var(--font-dot)] text-[20px] text-serp-fg leading-none">
                {s.v}
              </div>
              <div className="font-mono text-[9px] text-serp-fg-3 tracking-[0.12em] uppercase mt-1">
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .codebox .k { color: #a855f7; }
        .codebox .s { color: #15803d; }
        .codebox .c { color: #9a9a92; }
        .codebox .n { color: #ea580c; }
        .codebox .b { color: var(--serp-blue); }
        :is(.dark) .codebox .k { color: #c084fc; }
        :is(.dark) .codebox .s { color: #4ade80; }
        :is(.dark) .codebox .n { color: #fb923c; }
        :is(.dark) .codebox .c { color: #555550; }
      `}</style>
    </div>
  )
}

export function FeatureWorldMapText() {
  return (
    <div className="flex flex-col gap-3.5 min-w-0" style={{ direction: "ltr" }}>
      <h3 className="font-[family-name:var(--font-dot)] text-[34px] font-normal leading-none text-serp-fg max-[640px]:text-[clamp(36px,9vw,48px)]">
        Localized Google,
        <br />
        worldwide.
      </h3>
      <p className="text-[15px] leading-[1.7] text-serp-fg-2">
        Set any location down to the city, any language, any device. The Google SERP API returns the
        exact results a real user in that location would see — critical for accurate rank tracking,
        local SEO, and international competitor research.
      </p>
      <pre
        className="codebox font-mono text-[12.5px] leading-[1.7] text-[#1a1a1a] dark:text-serp-fg bg-[#fafafa] dark:bg-serp-bg-2 border border-serp-line rounded-[10px] p-3.5 whitespace-pre overflow-auto mt-1.5 max-w-full min-w-0 transition-shadow duration-300 hover:shadow-[0_0_0_1px_var(--serp-blue),0_8px_24px_-8px_rgba(26,60,255,0.2)] max-[640px]:text-[11.5px]"
        dangerouslySetInnerHTML={{ __html: CODE_SAMPLE }}
      />
    </div>
  )
}
