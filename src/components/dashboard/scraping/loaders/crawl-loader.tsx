"use client"

const NODES: Array<{ x: number; y: number; from?: number }> = [
  { x: 50, y: 50 },
  { x: 30, y: 30, from: 0 },
  { x: 70, y: 30, from: 0 },
  { x: 20, y: 65, from: 1 },
  { x: 40, y: 75, from: 1 },
  { x: 60, y: 75, from: 2 },
  { x: 80, y: 65, from: 2 },
  { x: 50, y: 90, from: 4 },
]

export function CrawlLoader() {
  return (
    <div aria-hidden className="flex items-center justify-center p-6">
      <svg viewBox="0 0 100 100" className="h-44 w-full max-w-md text-foreground">
        {NODES.map((n, i) =>
          n.from !== undefined ? (
            <line
              key={`l${i}`}
              x1={NODES[n.from].x}
              y1={NODES[n.from].y}
              x2={n.x}
              y2={n.y}
              stroke="currentColor"
              strokeWidth="0.4"
              strokeOpacity="0.3"
              strokeDasharray="20"
              strokeDashoffset="20"
              className="motion-safe:animate-[crawl-line_2.4s_ease-out_infinite]"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ) : null
        )}
        {NODES.map((n, i) => (
          <circle
            key={`n${i}`}
            cx={n.x}
            cy={n.y}
            r="2.2"
            fill="currentColor"
            className="motion-safe:animate-[crawl-pulse_2.4s_ease-out_infinite]"
            style={{ animationDelay: `${i * 200}ms`, transformOrigin: `${n.x}px ${n.y}px` }}
          />
        ))}
      </svg>
      <style>{`
        @keyframes crawl-pulse {
          0% { opacity: 0; transform: scale(0.5); }
          15% { opacity: 1; transform: scale(1.4); }
          30%, 75% { opacity: 1; transform: scale(1); }
          100% { opacity: 0.15; transform: scale(0.9); }
        }
        @keyframes crawl-line {
          0% { stroke-dashoffset: 20; opacity: 0.1; }
          25% { stroke-dashoffset: 0; opacity: 0.55; }
          75% { stroke-dashoffset: 0; opacity: 0.55; }
          100% { stroke-dashoffset: 0; opacity: 0.15; }
        }
      `}</style>
    </div>
  )
}
