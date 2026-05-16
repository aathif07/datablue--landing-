"use client"

import { ApiError } from "@/lib/dashboard-api"

/**
 * Canonical user-facing copy for error codes returned by the API,
 * plus per-operation fallbacks. Never returns "Something went wrong".
 */
export interface TranslatedError {
  title: string
  description?: string
  code?: string
  retryAfterSeconds?: number
  upgradeCta?: boolean
}

const STATUS_COPY: Record<number, string> = {
  400: "The request was rejected",
  401: "Your session has expired",
  403: "This action requires a higher plan",
  404: "We couldn't find that resource",
  409: "A conflict prevented this change",
  422: "Some fields didn't pass validation",
  429: "Rate limit reached",
  500: "Our server hit an error",
  502: "Upstream service unavailable",
  503: "Service temporarily unavailable",
  504: "Request timed out upstream",
}

const DOMAIN_CODE_COPY: Record<string, { title: string; description?: string; upgradeCta?: boolean }> = {
  quota_exceeded: { title: "Plan quota reached", description: "Upgrade to keep running jobs this period.", upgradeCta: true },
  quota_exhausted: { title: "Plan quota reached", description: "Upgrade to keep running jobs this period.", upgradeCta: true },
  api_keys_limit: { title: "API key limit reached", description: "Your plan limits the number of active API keys.", upgradeCta: true },
  concurrency_limit: { title: "Too many jobs in flight", description: "Wait for a running job to finish, then retry." },
  per_operation_limit: { title: "Monthly operation limit reached", description: "This operation is capped on your plan.", upgradeCta: true },
  payment_required: { title: "Subscription inactive", description: "Update payment to continue.", upgradeCta: true },
  blocked_domain: { title: "This site blocks scraping", description: "The target returned a robots-disallow or hard block." },
  robots_disallow: { title: "Blocked by robots.txt", description: "Disable robots enforcement in Config, or pick another URL." },
  captcha: { title: "Captcha challenge detected", description: "Try again with the stealth engine or a different proxy." },
  selector_not_found: { title: "Selector didn't match", description: "The page loaded but the selector returned nothing." },
  timeout: { title: "Job timed out", description: "Try again with a smaller scope or higher timeout." },
  unreachable: { title: "Site unreachable", description: "We couldn't connect to the target URL." },
}

function extractCode(err: ApiError): string | undefined {
  const d = err.detail as any
  return (
    (typeof d?.code === "string" && d.code) ||
    (typeof d?.detail?.code === "string" && d.detail.code) ||
    undefined
  )
}

export function translateError(
  err: unknown,
  fallback: { operation?: string; title?: string } = {}
): TranslatedError {
  if (err instanceof ApiError) {
    const code = extractCode(err)
    if (code && DOMAIN_CODE_COPY[code]) {
      return { ...DOMAIN_CODE_COPY[code], code, retryAfterSeconds: readRetryAfter(err) }
    }
    const statusTitle = STATUS_COPY[err.status]
    if (err.status === 401) {
      return { title: "Session expired", description: "Please sign in again.", code: "session_expired" }
    }
    if (err.status === 403) {
      return { title: statusTitle ?? "Access denied", description: err.message || undefined, upgradeCta: true }
    }
    if (err.status === 429) {
      const sec = readRetryAfter(err)
      const desc = sec ? `Try again in ${sec}s.` : "Try again in a moment."
      return { title: "Rate limit reached", description: desc, retryAfterSeconds: sec, code: "rate_limit" }
    }
    const desc = err.message && err.message !== `Request failed (${err.status})` ? err.message : undefined
    return { title: statusTitle ?? (fallback.title ?? "Request failed"), description: desc, code: code ?? `http_${err.status}` }
  }
  if (err instanceof Error) {
    // DOMException AbortError — caller decides to ignore
    if (err.name === "AbortError") return { title: "Cancelled", description: undefined, code: "aborted" }
    return { title: fallback.title ?? "Request failed", description: err.message, code: "client_error" }
  }
  return {
    title: fallback.title ?? "Request failed",
    description: fallback.operation
      ? `We couldn't complete your ${fallback.operation}. Retry, or contact support if it keeps happening.`
      : "We couldn't determine the cause. Retry, or contact support.",
    code: "unknown",
  }
}

function readRetryAfter(err: ApiError): number | undefined {
  const d = err.detail as any
  const v =
    (typeof d?.retry_after === "number" && d.retry_after) ||
    (typeof d?.retryAfter === "number" && d.retryAfter) ||
    (typeof d?.detail?.retry_after === "number" && d.detail.retry_after) ||
    undefined
  return typeof v === "number" && v > 0 ? Math.round(v) : undefined
}
