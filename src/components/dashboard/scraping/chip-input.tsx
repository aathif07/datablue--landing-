"use client"

import * as React from "react"
import { X, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export function ChipInput({
  id,
  label,
  placeholder,
  chips,
  onChange,
  mono = true,
}: {
  id: string
  label: string
  placeholder: string
  chips: string[]
  onChange: (next: string[]) => void
  mono?: boolean
}) {
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  function commit(value: string) {
    const v = value.trim()
    if (!v) return
    if (chips.includes(v)) return
    onChange([...chips, v])
    setDraft("")
  }

  function remove(value: string) {
    onChange(chips.filter((c) => c !== value))
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      commit(draft)
      return
    }
    if (e.key === "Backspace" && draft === "" && chips.length > 0) {
      e.preventDefault()
      onChange(chips.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card px-2 py-1.5 motion-safe:transition-all motion-safe:duration-200 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
      >
        {chips.map((c) => (
          <span
            key={c}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-xs text-foreground",
              mono && "font-mono"
            )}
          >
            {c}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                remove(c)
              }}
              aria-label={`Remove ${c}`}
              className="-mr-0.5 flex size-4 items-center justify-center rounded-sm hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={chips.length === 0 ? placeholder : ""}
          className={cn(
            "min-w-[120px] flex-1 bg-transparent px-1.5 py-0.5 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none",
            mono && "font-mono"
          )}
        />
        <button
          type="button"
          onClick={() => commit(draft)}
          disabled={!draft.trim()}
          aria-label={`Add ${label.toLowerCase()}`}
          className="flex size-6 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Plus className="size-3" />
        </button>
      </div>
    </div>
  )
}
