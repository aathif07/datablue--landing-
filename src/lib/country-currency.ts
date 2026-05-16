"use client"

import * as React from "react"

export interface Country {
  code: string    // ISO 3166-1 alpha-2
  name: string
  currency: string // ISO 4217
  symbol: string
}

// Curated list: 50 most active SaaS markets + all G20 + a broad geo spread.
// Sorted alphabetically by name for the dropdown.
export const COUNTRIES: Country[] = [
  { code: "AR", name: "Argentina", currency: "ARS", symbol: "$" },
  { code: "AU", name: "Australia", currency: "AUD", symbol: "A$" },
  { code: "AT", name: "Austria", currency: "EUR", symbol: "€" },
  { code: "BD", name: "Bangladesh", currency: "BDT", symbol: "৳" },
  { code: "BE", name: "Belgium", currency: "EUR", symbol: "€" },
  { code: "BR", name: "Brazil", currency: "BRL", symbol: "R$" },
  { code: "BG", name: "Bulgaria", currency: "BGN", symbol: "лв" },
  { code: "CA", name: "Canada", currency: "CAD", symbol: "C$" },
  { code: "CL", name: "Chile", currency: "CLP", symbol: "$" },
  { code: "CN", name: "China", currency: "CNY", symbol: "¥" },
  { code: "CO", name: "Colombia", currency: "COP", symbol: "$" },
  { code: "HR", name: "Croatia", currency: "EUR", symbol: "€" },
  { code: "CZ", name: "Czech Republic", currency: "CZK", symbol: "Kč" },
  { code: "DK", name: "Denmark", currency: "DKK", symbol: "kr" },
  { code: "EG", name: "Egypt", currency: "EGP", symbol: "E£" },
  { code: "FI", name: "Finland", currency: "EUR", symbol: "€" },
  { code: "FR", name: "France", currency: "EUR", symbol: "€" },
  { code: "DE", name: "Germany", currency: "EUR", symbol: "€" },
  { code: "GR", name: "Greece", currency: "EUR", symbol: "€" },
  { code: "HK", name: "Hong Kong", currency: "HKD", symbol: "HK$" },
  { code: "HU", name: "Hungary", currency: "HUF", symbol: "Ft" },
  { code: "IS", name: "Iceland", currency: "ISK", symbol: "kr" },
  { code: "IN", name: "India", currency: "INR", symbol: "₹" },
  { code: "ID", name: "Indonesia", currency: "IDR", symbol: "Rp" },
  { code: "IE", name: "Ireland", currency: "EUR", symbol: "€" },
  { code: "IL", name: "Israel", currency: "ILS", symbol: "₪" },
  { code: "IT", name: "Italy", currency: "EUR", symbol: "€" },
  { code: "JP", name: "Japan", currency: "JPY", symbol: "¥" },
  { code: "KE", name: "Kenya", currency: "KES", symbol: "KSh" },
  { code: "MY", name: "Malaysia", currency: "MYR", symbol: "RM" },
  { code: "MX", name: "Mexico", currency: "MXN", symbol: "$" },
  { code: "NL", name: "Netherlands", currency: "EUR", symbol: "€" },
  { code: "NZ", name: "New Zealand", currency: "NZD", symbol: "NZ$" },
  { code: "NG", name: "Nigeria", currency: "NGN", symbol: "₦" },
  { code: "NO", name: "Norway", currency: "NOK", symbol: "kr" },
  { code: "PK", name: "Pakistan", currency: "PKR", symbol: "Rs" },
  { code: "PE", name: "Peru", currency: "PEN", symbol: "S/" },
  { code: "PH", name: "Philippines", currency: "PHP", symbol: "₱" },
  { code: "PL", name: "Poland", currency: "PLN", symbol: "zł" },
  { code: "PT", name: "Portugal", currency: "EUR", symbol: "€" },
  { code: "QA", name: "Qatar", currency: "QAR", symbol: "﷼" },
  { code: "RO", name: "Romania", currency: "RON", symbol: "lei" },
  { code: "RU", name: "Russia", currency: "RUB", symbol: "₽" },
  { code: "SA", name: "Saudi Arabia", currency: "SAR", symbol: "﷼" },
  { code: "SG", name: "Singapore", currency: "SGD", symbol: "S$" },
  { code: "ZA", name: "South Africa", currency: "ZAR", symbol: "R" },
  { code: "KR", name: "South Korea", currency: "KRW", symbol: "₩" },
  { code: "ES", name: "Spain", currency: "EUR", symbol: "€" },
  { code: "LK", name: "Sri Lanka", currency: "LKR", symbol: "Rs" },
  { code: "SE", name: "Sweden", currency: "SEK", symbol: "kr" },
  { code: "CH", name: "Switzerland", currency: "CHF", symbol: "CHF" },
  { code: "TW", name: "Taiwan", currency: "TWD", symbol: "NT$" },
  { code: "TH", name: "Thailand", currency: "THB", symbol: "฿" },
  { code: "TR", name: "Turkey", currency: "TRY", symbol: "₺" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", symbol: "د.إ" },
  { code: "GB", name: "United Kingdom", currency: "GBP", symbol: "£" },
  { code: "US", name: "United States", currency: "USD", symbol: "$" },
  { code: "VN", name: "Vietnam", currency: "VND", symbol: "₫" },
]

export const DEFAULT_COUNTRY = "IN"
const STORAGE_KEY = "datablue_country"
const RATES_KEY = "datablue_fx_rates_inr"
const RATES_TTL_MS = 24 * 60 * 60 * 1000 // 24h

export function getCountry(): string {
  if (typeof window === "undefined") return DEFAULT_COUNTRY
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_COUNTRY
  } catch {
    return DEFAULT_COUNTRY
  }
}

export function setCountryStored(code: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, code)
    window.dispatchEvent(new Event("datablue-country-changed"))
  } catch {}
}

export function countryByCode(code: string): Country {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES.find((c) => c.code === DEFAULT_COUNTRY)!
}

interface RatesCache {
  fetched_at: number
  base: string
  rates: Record<string, number>
}

async function fetchRates(): Promise<RatesCache | null> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/INR", { cache: "no-store" })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data?.rates) throw new Error("no rates")
    const cache: RatesCache = {
      fetched_at: Date.now(),
      base: "INR",
      rates: data.rates as Record<string, number>,
    }
    try {
      localStorage.setItem(RATES_KEY, JSON.stringify(cache))
    } catch {}
    return cache
  } catch (err) {
    console.warn("[currency] fetch rates failed:", err)
    return null
  }
}

function readCachedRates(): RatesCache | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(RATES_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as RatesCache
    if (!parsed?.rates) return null
    return parsed
  } catch {
    return null
  }
}

// useCurrency: reads country preference, fetches fx rates, exposes convert()
export function useCurrency() {
  const [country, setCountryState] = React.useState<string>(DEFAULT_COUNTRY)
  const [rates, setRates] = React.useState<Record<string, number> | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    setCountryState(getCountry())
    const onChange = () => setCountryState(getCountry())
    window.addEventListener("datablue-country-changed", onChange)
    window.addEventListener("storage", onChange)
    return () => {
      window.removeEventListener("datablue-country-changed", onChange)
      window.removeEventListener("storage", onChange)
    }
  }, [])

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      const cached = readCachedRates()
      const fresh = cached && Date.now() - cached.fetched_at < RATES_TTL_MS
      if (cached) {
        setRates(cached.rates)
      }
      if (!fresh) {
        const r = await fetchRates()
        if (!cancelled && r) setRates(r.rates)
      }
      if (!cancelled) setLoading(false)
    })()
    return () => { cancelled = true }
  }, [])

  const c = countryByCode(country)
  const rate = rates?.[c.currency] ?? (c.currency === "INR" ? 1 : null)

  const convert = React.useCallback(
    (inr: number): number | null => {
      if (inr == null || isNaN(inr)) return null
      if (rate == null) return null
      return inr * rate
    },
    [rate]
  )

  const format = React.useCallback(
    (inr: number, cadence?: "monthly" | "yearly"): string => {
      const v = convert(inr)
      const suffix = cadence === "monthly" ? "/mo" : cadence === "yearly" ? "/yr" : ""
      if (v == null) return `${c.symbol}—${suffix}`
      // Round cleanly
      const rounded = v >= 100 ? Math.round(v) : Math.round(v * 100) / 100
      return `${c.symbol}${rounded.toLocaleString()}${suffix}`
    },
    [convert, c.symbol]
  )

  const setCountry = React.useCallback((code: string) => {
    setCountryStored(code)
    setCountryState(code)
  }, [])

  return {
    country,
    setCountry,
    currency: c.currency,
    symbol: c.symbol,
    rate,
    convert,
    format,
    loading,
    isINR: c.currency === "INR",
  }
}
