"use client"

const TREE = [
  { x: 50, y: 14, parent: -1, delay: 0 },
  { x: 22, y: 42, parent: 0, delay: 200 },
  { x: 50, y: 42, parent: 0, delay: 320 },
  { x: 78, y: 42, parent: 0, delay: 440 },
  { x: 12, y: 76, parent: 1, delay: 600 },
  { x: 32, y: 76, parent: 1, delay: 720 },
  { x: 42, y: 76, parent: 2, delay: 840 },
  { x: 58, y: 76, parent: 2, delay: 960 },
  { x: 68, y: 76, parent: 3, delay: 1080 },
  { x: 88, y: 76, parent: 3, delay: 1200 },
]

export function MapLoader() {
  return (
    <div aria-hidden className="flex items-center justify-center p-6">
      <svg viewBox="0 0 100 90" className="h-44 w-full max-w-md text-foreground">
        {TREE.map((n, i) =>
          n.parent >= 0 ? (
            <line
              key={`l${i}`}
              x1={TREE[n.parent].x}
              y1={TREE[n.parent].y}
              x2={n.x}
              y2={n.y}
              stroke="currentColor"
              strokeWidth="0.4"
              strokeOpacity="0.4"
              className="motion-safe:animate-[map-fade_2.4s_ease-out_infinite]"
              style={{ animationDelay: `${n.delay}ms` }}
            />
          ) : null
        )}
        {TREE.map((n, i) => (
          <rect
            key={`r${i}`}
            x={n.x - 3}
            y={n.y - 2}
            width="6"
            height="4"
            rx="1"
            fill="currentColor"
            className="motion-safe:animate-[map-fade_2.4s_ease-out_infinite]"
            style={{ animationDelay: `${n.delay}ms` }}
          />
        ))}
      </svg>
      <style>{`
        @keyframes map-fade {
          0% { opacity: 0; transform: translateY(-2px); }
          25% { opacity: 1; transform: translateY(0); }
          75% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0.2; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
