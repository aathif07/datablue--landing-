"use client"

import * as React from "react"
import { ArrowRightMd } from "react-coolicons"
import { signIn } from "@/lib/use-auth"
import { GoogleIcon, GitHubIcon } from "@/components/auth/brand-icons"

type Provider = "google" | "github"

function Spinner({ className = "" }: { className?: string }) {
  return (
                <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`animate-spin ${className}`}
      fill="none"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.25"
        opacity="0.2"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function LoginPage() {
  const [loading, setLoading] = React.useState<Provider | "email" | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)

  async function handleSignIn(provider: Provider) {
    if (loading) return
    setError(null)
    setLoading(provider)
    try {
      await signIn(provider)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
      setLoading(null)
    }
  }

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(null)
    if (!email || !password) {
      setError("Enter your email and password.")
      return
    }
    setLoading("email")
    try {
      await signIn("credentials", { email, password })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.")
      setLoading(null)
    }
  }

  return (
    <main className="relative min-h-[100dvh] flex flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-0 h-[520px] w-[1100px] -translate-x-1/2 rounded-full opacity-[0.22] blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, #1a3cff 0%, transparent 70%)",
          }}
        />
      </div>

      <header className="flex items-center justify-between px-6 pt-6 sm:px-10">
        <a href="/" className="flex-shrink-0 select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-dark.png"
            alt="DataBlue"
            className="h-7 w-auto dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-light.png"
            alt="DataBlue"
            className="h-7 w-auto hidden dark:block"
          />
        </a>
        <a
          href="/"
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground rounded-lg hover:text-foreground hover:bg-muted transition-all duration-150"
        >
          Back to home
        </a>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">
          <div className="rounded-2xl border border-border bg-card px-7 py-9 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] sm:px-9 sm:py-11">
            <div className="flex flex-col items-center text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-foreground gentle-pulse" />
                Sign in to DataBlue
              </span>

              <h1
                className="mt-5 font-[family-name:var(--font-dot)] leading-[1.1] tracking-tight text-foreground"
                style={{ fontSize: "clamp(28px, 3.2vw, 38px)" }}
              >
                Welcome back
              </h1>

              <p className="mt-3 max-w-[320px] text-sm leading-relaxed text-muted-foreground sm:text-base">
                Continue with your provider to access your dashboard and API keys.
              </p>
            </div>

            <div
              role="alert"
              aria-live="polite"
              className={[
                "overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                error ? "mt-6 max-h-24 opacity-100" : "mt-0 max-h-0 opacity-0",
              ].join(" ")}
            >
              {error && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}
            </div>

            <form onSubmit={handleEmailSignIn} className="mt-7 flex flex-col gap-3">
              <div>
                <label
                  htmlFor="email"
                  className="block mb-1.5 text-xs font-medium text-muted-foreground"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading !== null}
                  placeholder="you@company.com"
                  className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-foreground/15 focus:border-ring focus:ring-3 focus:ring-ring/30 disabled:opacity-60"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Password
                  </label>
                  <a
                    href="/forgot-password"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading !== null}
                    placeholder="••••••••"
                    className="w-full h-11 rounded-xl border border-border bg-card px-4 pr-12 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-foreground/15 focus:border-ring focus:ring-3 focus:ring-ring/30 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading !== null}
                className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {loading === "email" ? (
                  <Spinner className="size-5" />
                ) : (
                  <>
                    Sign in
                    <ArrowRightMd className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center gap-3" aria-hidden>
              <span className="h-px flex-1 bg-border" />
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                or continue with
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleSignIn("google")}
                disabled={loading !== null}
                aria-label="Continue with Google"
                className="group relative inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-muted hover:border-foreground/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring"
              >
                {loading === "google" ? (
                  <Spinner className="size-5 text-foreground/70" />
                ) : (
                  <GoogleIcon className="size-5" />
                )}
                <span>
                  {loading === "google" ? "Connecting…" : "Continue with Google"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSignIn("github")}
                disabled={loading !== null}
                aria-label="Continue with GitHub"
                className="group relative inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-muted hover:border-foreground/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring"
              >
                {loading === "github" ? (
                  <Spinner className="size-5 text-foreground/70" />
                ) : (
                  <GitHubIcon className="size-5" />
                )}
                <span>
                  {loading === "github" ? "Connecting…" : "Continue with GitHub"}
                </span>
              </button>
            </div>

            <div className="mt-7 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <span>New to DataBlue?</span>
              <a
                href="/signup"
                className="inline-flex items-center gap-1 text-foreground hover:opacity-80 transition-opacity duration-150"
              >
                Create account
                <ArrowRightMd className="size-3" />
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground/80">
            By continuing you agree to our{" "}
            <a
              href="/legal/terms"
              className="text-foreground/70 hover:text-foreground underline-offset-4 hover:underline transition-colors"
            >
              Terms
            </a>{" "}
            and{" "}
            <a
              href="/legal/privacy-policy"
              className="text-foreground/70 hover:text-foreground underline-offset-4 hover:underline transition-colors"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  )
}
