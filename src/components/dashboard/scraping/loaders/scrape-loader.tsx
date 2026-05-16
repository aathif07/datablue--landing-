"use client"

import { cn } from "@/lib/utils"

const ROWS = [
  { w: "w-1/2", delay: "0ms" },
  { w: "w-full", delay: "120ms" },
  { w: "w-11/12", delay: "240ms" },
  { w: "w-10/12", delay: "360ms" },
  { w: "w-2/3", delay: "480ms" },
]

export function ScrapeLoader() {
  return (
    <div aria-hidden className="flex flex-col gap-3 p-6">
      <div className="h-6 w-1/3 rounded-md bg-muted overflow-hidden">
        <div className="h-full w-1/3 motion-safe:animate-[scrape-fill_1.6s_ease-in-out_infinite] bg-foreground/80 rounded-md" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {ROWS.map((r, i) => (
          <div
            key={i}
            className={cn(
              "h-3 rounded-md bg-muted overflow-hidden",
              i === 4 ? "col-span-3" : i === 3 ? "col-span-2" : "col-span-1",
              r.w
            )}
          >
            <div
              className="h-full w-0 motion-safe:animate-[scrape-fill_1.6s_ease-in-out_infinite] bg-foreground/70"
              style={{ animationDelay: r.delay }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-3 gap-3">
        <div className="col-span-2 h-24 rounded-md bg-muted overflow-hidden">
          <div className="h-full w-0 motion-safe:animate-[scrape-fill_1.6s_ease-in-out_infinite] bg-foreground/60" style={{ animationDelay: "600ms" }} />
        </div>
        <div className="h-24 rounded-md bg-muted overflow-hidden">
          <div className="h-full w-0 motion-safe:animate-[scrape-fill_1.6s_ease-in-out_infinite] bg-foreground/60" style={{ animationDelay: "720ms" }} />
        </div>
      </div>
      <style>{`
        @keyframes scrape-fill {
          0% { width: 0%; opacity: 0.6; }
          70% { width: 100%; opacity: 1; }
          100% { width: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  )
}
