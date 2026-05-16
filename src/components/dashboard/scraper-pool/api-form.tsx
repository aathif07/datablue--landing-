"use client"

import * as React from "react"
import type { ApiSpec, ApiField } from "@/lib/scraper-pool-apis"
import { ApiFieldRenderer } from "./api-field"

export type FormValues = Record<string, string>
export type FormErrors = Record<string, string | null>

function defaultValues(spec: ApiSpec): FormValues {
  const v: FormValues = {}
  for (const f of spec.fields) v[f.key] = f.defaultValue ?? ""
  return v
}

export function buildPayload(spec: ApiSpec, values: FormValues): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  for (const f of spec.fields) {
    const raw = values[f.key]?.trim() ?? ""
    if (raw === "") continue
    if (f.type === "number") {
      const n = Number(raw)
      if (!Number.isNaN(n)) body[f.key] = n
    } else {
      body[f.key] = raw
    }
  }
  return body
}

function validate(spec: ApiSpec, values: FormValues): FormErrors {
  const errs: FormErrors = {}
  for (const f of spec.fields) {
    const raw = values[f.key]?.trim() ?? ""
    if (f.required && raw === "") {
      errs[f.key] = "Required"
      continue
    }
    if (raw === "") {
      errs[f.key] = null
      continue
    }
    if (f.type === "number") {
      const n = Number(raw)
      if (Number.isNaN(n)) {
        errs[f.key] = "Must be a number"
        continue
      }
      if (f.min !== undefined && n < f.min) {
        errs[f.key] = `Must be ≥ ${f.min}`
        continue
      }
      if (f.max !== undefined && n > f.max) {
        errs[f.key] = `Must be ≤ ${f.max}`
        continue
      }
    }
    errs[f.key] = null
  }
  return errs
}

export function useApiForm(spec: ApiSpec) {
  const [values, setValues] = React.useState<FormValues>(() => defaultValues(spec))
  const [touched, setTouched] = React.useState<Record<string, boolean>>({})

  React.useEffect(() => {
    setValues(defaultValues(spec))
    setTouched({})
  }, [spec])

  const errors = React.useMemo(() => validate(spec, values), [spec, values])

  const isValid = spec.fields.every((f) => !f.required || (values[f.key]?.trim() ?? "") !== "")

  function setValue(k: string, v: string) {
    setValues((prev) => ({ ...prev, [k]: v }))
    setTouched((prev) => ({ ...prev, [k]: true }))
  }

  function reset() {
    setValues(defaultValues(spec))
    setTouched({})
  }

  return { values, errors, touched, isValid, setValue, reset }
}

export function ApiForm({
  spec,
  values,
  errors,
  touched,
  onChange,
}: {
  spec: ApiSpec
  values: FormValues
  errors: FormErrors
  touched: Record<string, boolean>
  onChange: (key: string, value: string) => void
}) {
  const grouped = React.useMemo(() => {
    const m = new Map<string, ApiField[]>()
    for (const f of spec.fields) {
      const g = f.group ?? "Parameters"
      if (!m.has(g)) m.set(g, [])
      m.get(g)!.push(f)
    }
    return Array.from(m.entries())
  }, [spec])

  if (spec.fields.length === 0) {
    return <p className="text-sm text-muted-foreground">No configurable inputs.</p>
  }

  return (
    <form
      role="form"
      aria-labelledby="api-card-heading"
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-6"
    >
      {grouped.map(([group, fields]) => (
        <fieldset key={group} className="flex flex-col gap-3">
          <div>
            <legend className="text-[11px] font-mono uppercase tracking-wider text-foreground">{group}</legend>
            <div className="mt-2 border-t border-border" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fields.map((f) => (
              <ApiFieldRenderer
                key={f.key}
                field={f}
                value={values[f.key] ?? ""}
                onChange={(v) => onChange(f.key, v)}
                error={touched[f.key] ? errors[f.key] : null}
              />
            ))}
          </div>
        </fieldset>
      ))}
    </form>
  )
}
