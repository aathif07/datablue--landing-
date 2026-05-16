"use client"

import * as React from "react"
import { logoutBackend } from "@/lib/dashboard-api"

const ROLE_COOKIE = "wh_role"
const LEGACY_LS = "datablue_auth"

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"))
  return m ? decodeURIComponent(m[1]) : null
}

function isLoggedInNow(): boolean {
  if (typeof window === "undefined") return false
  try {
    if (readCookie(ROLE_COOKIE)) return true
    if (window.localStorage.getItem(LEGACY_LS)) return true
    return false
  } catch {
    return false
  }
}

export function useAuth() {
  const [loggedIn, setLoggedIn] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const read = () => setLoggedIn(isLoggedInNow())
    read()
    window.addEventListener("storage", read)
    window.addEventListener("datablue-auth-change", read)
    return () => {
      window.removeEventListener("storage", read)
      window.removeEventListener("datablue-auth-change", read)
    }
  }, [])

  return { isLoggedIn: mounted && loggedIn, mounted }
}

type CredentialsPayload = { email: string; password: string; callbackUrl?: string }
type OAuthOpts = { callbackUrl?: string }

export async function signIn(
  provider: "google" | "github" | "credentials",
  payload?: CredentialsPayload | OAuthOpts
): Promise<void> {
  const callbackUrl = payload?.callbackUrl || "/overview"

  if (provider === "google" || provider === "github") {
    window.location.href = `/api/v1/auth/${provider}?callbackUrl=${encodeURIComponent(callbackUrl)}`
    return
  }

  const cred = payload as CredentialsPayload
  const res = await fetch("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: cred?.email, password: cred?.password }),
  })

  if (!res.ok) {
    let msg = res.status === 401 ? "Invalid email or password." : `Sign in failed (${res.status})`
    try {
      const data = await res.json()
      if (data?.detail && typeof data.detail === "string") msg = data.detail
      else if (data?.message) msg = data.message
    } catch {}
    throw new Error(msg)
  }

  window.dispatchEvent(new Event("datablue-auth-change"))
  window.location.href = callbackUrl
}

export async function signOut(redirectTo: string = "/"): Promise<void> {
  try { await logoutBackend() } catch {}
  try {
    window.localStorage.removeItem(LEGACY_LS)
  } catch {}
  clearCookie(TOKEN_COOKIE)
  clearCookie(ROLE_COOKIE)
  window.dispatchEvent(new Event("datablue-auth-change"))
  if (typeof window !== "undefined") window.location.href = redirectTo
}
