"use client"

import * as React from "react"
import type { ApiField } from "@/lib/scraper-pool-apis"

export function ApiFieldRenderer({
  field,
  value,
  onChange,
  error,
}: {
  field: ApiField
  value: string
  onChange: (v: string) => void
  error?: string | null
}) {
  const id = `field-${field.key}`
  const helperId = `${id}-helper`
  const inputCls =
    "h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none motion-safe:transition-all motion-safe:duration-200 focus:border-ring focus:ring-3 focus:ring-ring/30"

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {field.label}
        {field.required && <span aria-hidden className="text-destructive ml-0.5">*</span>}
      </label>
      {field.type === "select" ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={field.required}
          aria-required={field.required}
          aria-invalid={error ? true : undefined}
          aria-describedby={field.helper || error ? helperId : undefined}
          className={`${inputCls} appearance-none bg-[linear-gradient(45deg,transparent_50%,currentColor_50%),linear-gradient(135deg,currentColor_50%,transparent_50%)] bg-[length:5px_5px,5px_5px] bg-[position:calc(100%-18px)_17px,calc(100%-13px)_17px] bg-no-repeat pr-10`}
        >
          {(field.options ?? []).map((option) => (
            <option key={`${field.key}-${option.value || "auto"}`} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.type === "number" ? "number" : "text"}
          inputMode={field.type === "number" ? "numeric" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          min={field.min}
          max={field.max}
          aria-required={field.required}
          aria-invalid={error ? true : undefined}
          aria-describedby={field.helper || error ? helperId : undefined}
          className={inputCls}
        />
      )}
      {error ? (
        <p id={helperId} className="text-xs text-destructive">{error}</p>
      ) : field.helper ? (
        <p id={helperId} className="text-xs text-muted-foreground">{field.helper}</p>
      ) : null}
    </div>
  )
}
