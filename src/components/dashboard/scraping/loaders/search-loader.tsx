"use client"

const ROWS = [0, 1, 2, 3]

export function SearchLoader() {
  return (
    <div aria-hidden className="flex flex-col gap-3 p-6">
      {ROWS.map((i) => (
        <div
          key={i}
          className="flex flex-col gap-1.5 rounded-md border border-border bg-card px-3 py-2.5 motion-safe:animate-[search-row_1.6s_ease-out_infinite] opacity-0"
          style={{ animationDelay: `${i * 200}ms` }}
        >
          <div className="h-3 w-2/3 rounded bg-foreground/70 motion-safe:animate-[search-shimmer_1.2s_linear_infinite]" />
          <div className="h-2.5 w-full rounded bg-muted" />
          <div className="h-2.5 w-5/6 rounded bg-muted" />
        </div>
      ))}
      <style>{`
        @keyframes search-row {
          0% { opacity: 0; transform: translateY(8px); }
          25% { opacity: 1; transform: translateY(0); }
          75% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0.4; transform: translateY(0); }
        }
        @keyframes search-shimmer {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </div>
  )
}
