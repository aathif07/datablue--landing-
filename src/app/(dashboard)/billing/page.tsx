"use client"

import * as React from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Check } from "lucide-react"
import {
  DashCard,
  SectionHeader,
  Chip,
  Segmented,
  Skeleton,
} from "@/components/dashboard/primitives"
import {
  getPlans,
  getQuota,
  getSubscription,
  type Plan,
  type Quota,
  type Subscription,
} from "@/lib/dashboard-api"
import { getMe, subscribeToPlan, type Me } from "@/lib/dashboard-api"
import {
  invalidatePlans,
  invalidateProfile,
  useDashboardEvent,
  DASHBOARD_EVENT,
} from "@/lib/dashboard-events"
import { cn } from "@/lib/utils"
import { PlanDetailModal } from "@/components/dashboard/plan-detail-modal"
import { openRazorpayCheckout } from "@/lib/razorpay-checkout"
import { useToast } from "@/lib/use-toast"
import { QuotaBanner } from "@/components/dashboard/quota-banner"
import { COUNTRIES } from "@/lib/country-currency"

type BillingProfile = {
  fullName: string
  companyName: string
  billingEmail: string
  taxId: string
  addressLine1: string
  city: string
  state: string
  postalCode: string
  countryCode: string
}

type BillingField = keyof BillingProfile

type BillingInvoice = {
  id: string
  number: string
  invoiceType: string
  status: string
  currency: string
  total: number
  taxAmount: number
  issuedAt: string
  hostedUrl?: string
  downloadUrl?: string
}

type CreditPack = {
  id: string
  name: string
  displayName: string
  credits: number
  price: number
  currency: string
}

type CreditPackCheckout = {
  purchaseId: string
  packId: string
  razorpayOrderId: string
  razorpayKeyId: string
  amount: number
  currency: string
}

type CreditPackConfirmResult = {
  purchaseId: string
  status: string
  creditsAdded: number
  paygBalance: number
  invoiceNumber?: string
}

const EMPTY_BILLING_PROFILE: BillingProfile = {
  fullName: "",
  companyName: "",
  billingEmail: "",
  taxId: "",
  addressLine1: "",
  city: "",
  state: "",
  postalCode: "",
  countryCode: "",
}

const REQUIRED_FIELD_ORDER: BillingField[] = [
  "fullName",
  "billingEmail",
  "countryCode",
  "addressLine1",
  "city",
  "state",
  "postalCode",
  "taxId",
]

const FIELD_CLASS_NAME =
  "mt-1 w-full rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 focus:bg-background"
const FIELD_ERROR_CLASS_NAME = "border-accent/50 bg-accent/5 focus:border-accent"

function trimField(value: string | null | undefined): string {
  return String(value ?? "").trim()
}

function formatMoney(
  amount: number,
  currency: string = "INR",
  cadence?: "monthly" | "yearly",
): string {
  if (amount === 0) return "Free"
  const symbol = currency === "USD" ? "$" : currency === "INR" ? "₹" : `${currency} `
  const suffix = cadence === "monthly" ? "/mo" : cadence === "yearly" ? "/yr" : ""
  return `${symbol}${amount.toLocaleString()}${suffix}`
}

function formatDate(value?: string): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function normalizeBillingProfile(raw: any): BillingProfile {
  return {
    fullName: String(raw?.full_name ?? raw?.fullName ?? ""),
    companyName: String(raw?.company_name ?? raw?.companyName ?? ""),
    billingEmail: String(raw?.billing_email ?? raw?.billingEmail ?? ""),
    taxId: String(raw?.tax_id ?? raw?.taxId ?? ""),
    addressLine1: String(raw?.address_line1 ?? raw?.addressLine1 ?? ""),
    city: String(raw?.city ?? ""),
    state: String(raw?.state ?? ""),
    postalCode: String(raw?.postal_code ?? raw?.postalCode ?? ""),
    countryCode: String(raw?.country_code ?? raw?.countryCode ?? "").toUpperCase(),
  }
}

function comparableBillingProfile(profile: BillingProfile): BillingProfile {
  return {
    fullName: trimField(profile.fullName),
    companyName: trimField(profile.companyName),
    billingEmail: trimField(profile.billingEmail).toLowerCase(),
    taxId: trimField(profile.taxId),
    addressLine1: trimField(profile.addressLine1),
    city: trimField(profile.city),
    state: trimField(profile.state),
    postalCode: trimField(profile.postalCode),
    countryCode: trimField(profile.countryCode).toUpperCase(),
  }
}

async function parseApiError(res: Response): Promise<Error> {
  try {
    const data = await res.json()
    if (typeof data?.detail === "string") return new Error(data.detail)
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
      return new Error(String(data.detail[0].msg))
    }
    if (typeof data?.message === "string") return new Error(data.message)
  } catch {}
  return new Error(`Request failed (${res.status})`)
}

async function fetchBillingProfile(): Promise<BillingProfile> {
  const res = await fetch("/api/v1/billing/profile", {
    cache: "no-store",
    credentials: "include",
  })
  if (!res.ok) throw await parseApiError(res)
  return normalizeBillingProfile(await res.json())
}

async function patchBillingProfile(profile: BillingProfile): Promise<BillingProfile> {
  const payload = comparableBillingProfile(profile)
  const res = await fetch("/api/v1/billing/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      full_name: payload.fullName,
      company_name: payload.companyName,
      billing_email: payload.billingEmail,
      tax_id: payload.taxId,
      address_line1: payload.addressLine1,
      city: payload.city,
      state: payload.state,
      postal_code: payload.postalCode,
      country_code: payload.countryCode,
    }),
  })
  if (!res.ok) throw await parseApiError(res)
  return normalizeBillingProfile(await res.json())
}

function normalizeBillingInvoice(raw: any): BillingInvoice {
  return {
    id: String(raw?.id ?? ""),
    number: String(raw?.number ?? ""),
    invoiceType: String(raw?.invoice_type ?? raw?.invoiceType ?? ""),
    status: String(raw?.status ?? "paid"),
    currency: String(raw?.currency ?? "USD"),
    total: Number(raw?.total ?? 0) / 100,
    taxAmount: Number(raw?.tax_amount ?? raw?.taxAmount ?? 0) / 100,
    issuedAt: String(raw?.issued_at ?? raw?.issuedAt ?? ""),
    hostedUrl: raw?.hosted_url ?? raw?.hostedUrl ?? undefined,
    downloadUrl: raw?.download_url ?? raw?.downloadUrl ?? undefined,
  }
}

function normalizeCreditPack(raw: any): CreditPack {
  return {
    id: String(raw?.id ?? ""),
    name: String(raw?.name ?? ""),
    displayName: String(raw?.display_name ?? raw?.displayName ?? raw?.name ?? ""),
    credits: Number(raw?.credits ?? 0),
    price: Number(raw?.price ?? 0) / 100,
    currency: String(raw?.currency ?? "USD"),
  }
}

async function fetchInvoices(limit = 12): Promise<BillingInvoice[]> {
  const res = await fetch(`/api/v1/billing/invoices?limit=${limit}&offset=0`, {
    cache: "no-store",
    credentials: "include",
  })
  if (!res.ok) throw await parseApiError(res)
  const raw = await res.json()
  const list = Array.isArray(raw?.invoices) ? raw.invoices : []
  return list.map(normalizeBillingInvoice)
}

async function fetchCreditPacks(): Promise<CreditPack[]> {
  const res = await fetch("/api/v1/billing/credit-packs", {
    cache: "no-store",
    credentials: "include",
  })
  if (!res.ok) throw await parseApiError(res)
  const raw = await res.json()
  const list = Array.isArray(raw) ? raw : []
  return list.map(normalizeCreditPack)
}

async function createCreditPackCheckout(packId: string): Promise<CreditPackCheckout> {
  const res = await fetch(`/api/v1/billing/credit-packs/${packId}/checkout`, {
    method: "POST",
    credentials: "include",
  })
  if (!res.ok) throw await parseApiError(res)
  const raw = await res.json()
  return {
    purchaseId: String(raw?.purchase_id ?? raw?.purchaseId ?? ""),
    packId: String(raw?.pack_id ?? raw?.packId ?? ""),
    razorpayOrderId: String(raw?.razorpay_order_id ?? raw?.razorpayOrderId ?? ""),
    razorpayKeyId: String(raw?.razorpay_key_id ?? raw?.razorpayKeyId ?? ""),
    amount: Number(raw?.amount ?? 0),
    currency: String(raw?.currency ?? "USD"),
  }
}

async function confirmCreditPackCheckout(
  purchaseId: string,
  payload: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  },
): Promise<CreditPackConfirmResult> {
  const res = await fetch(`/api/v1/billing/credit-purchases/${purchaseId}/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw await parseApiError(res)
  const raw = await res.json()
  return {
    purchaseId: String(raw?.purchase_id ?? raw?.purchaseId ?? ""),
    status: String(raw?.status ?? "completed"),
    creditsAdded: Number(raw?.credits_added ?? raw?.creditsAdded ?? 0),
    paygBalance: Number(raw?.payg_balance ?? raw?.paygBalance ?? 0),
    invoiceNumber: raw?.invoice_number ?? raw?.invoiceNumber ?? undefined,
  }
}

export default function BillingPage() {
  const [me, setMe] = React.useState<Me | null>(null)
  const [plans, setPlans] = React.useState<Plan[] | null>(null)
  const [creditPacks, setCreditPacks] = React.useState<CreditPack[] | null>(null)
  const [quota, setQuota] = React.useState<Quota | null>(null)
  const [sub, setSub] = React.useState<Subscription | null>(null)
  const [invoices, setInvoices] = React.useState<BillingInvoice[]>([])
  const [cadence, setCadence] = React.useState<"monthly" | "yearly">("monthly")
  const [billingProfile, setBillingProfile] =
    React.useState<BillingProfile>(EMPTY_BILLING_PROFILE)
  const [billingDraft, setBillingDraft] =
    React.useState<BillingProfile>(EMPTY_BILLING_PROFILE)
  const [billingLoaded, setBillingLoaded] = React.useState(false)
  const [billingSaving, setBillingSaving] = React.useState(false)
  const [showValidation, setShowValidation] = React.useState(false)
  const [touchedFields, setTouchedFields] = React.useState<
    Partial<Record<BillingField, boolean>>
  >({})
  const [upgrading, setUpgrading] = React.useState<string | null>(null)
  const [topUpBusy, setTopUpBusy] = React.useState<string | null>(null)
  const [detailPlan, setDetailPlan] = React.useState<Plan | null>(null)
  const [finalizing, setFinalizing] = React.useState<string | null>(null)

  const billingCardRef = React.useRef<HTMLDivElement | null>(null)
  const fieldRefs = React.useRef<
    Partial<Record<BillingField, HTMLInputElement | HTMLSelectElement | null>>
  >({})

  const { push } = useToast()
  const searchParams = useSearchParams()
  const router = useRouter()

  const refreshPage = React.useCallback(async () => {
    const [
      nextPlans,
      nextCreditPacks,
      nextQuota,
      nextSub,
      nextMe,
      nextProfile,
      nextInvoices,
    ] = await Promise.all([
      getPlans(),
      fetchCreditPacks().catch(() => []),
      getQuota(),
      getSubscription(),
      getMe(),
      fetchBillingProfile().catch(() => EMPTY_BILLING_PROFILE),
      fetchInvoices().catch(() => []),
    ])
    setPlans(nextPlans)
    setCreditPacks(nextCreditPacks)
    setQuota(nextQuota)
    setSub(nextSub)
    setMe(nextMe)
    setBillingProfile(nextProfile)
    setBillingDraft(nextProfile)
    setInvoices(nextInvoices)
    setBillingLoaded(true)
  }, [])

  useDashboardEvent(
    [DASHBOARD_EVENT.PROFILE, DASHBOARD_EVENT.PLANS],
    refreshPage,
    { alsoOnFocus: false },
  )

  React.useEffect(() => {
    void refreshPage()
  }, [refreshPage])

  React.useEffect(() => {
    const onFocus = () => {
      void refreshPage()
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshPage()
      }
    }
    window.addEventListener("focus", onFocus)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.removeEventListener("focus", onFocus)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [refreshPage])

  React.useEffect(() => {
    if (!me) return
    setBillingProfile((current) => ({
      ...current,
      fullName: current.fullName || me.name || "",
      billingEmail: current.billingEmail || me.email || "",
    }))
    setBillingDraft((current) => ({
      ...current,
      fullName: current.fullName || me.name || "",
      billingEmail: current.billingEmail || me.email || "",
    }))
  }, [me])

  React.useEffect(() => {
    const target =
      searchParams?.get("upgrade") === "pending" &&
      typeof sessionStorage !== "undefined"
        ? sessionStorage.getItem("datablue_pending_upgrade")
        : null
    if (!target) return

    setFinalizing(target)
    let tries = 0
    const interval = setInterval(async () => {
      tries += 1
      try {
        const [subNow, meNow] = await Promise.all([getSubscription(), getMe()])
        const onTarget =
          (meNow?.plan || "").toLowerCase() === target ||
          (subNow?.planSlug || "").toLowerCase() === target
        if (onTarget) {
          clearInterval(interval)
          try {
            sessionStorage.removeItem("datablue_pending_upgrade")
          } catch {}
          invalidateProfile()
          invalidatePlans()
          setFinalizing(null)
          router.replace("/billing")
        }
      } catch {}
      if (tries >= 30) {
        clearInterval(interval)
        try {
          sessionStorage.removeItem("datablue_pending_upgrade")
        } catch {}
        setFinalizing(null)
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [router, searchParams])

  const currentSlug = (me?.plan || sub?.planSlug || "free").toLowerCase()
  const currentPlan = plans?.find((plan) => plan.slug === currentSlug)
  const planCurrency = sub?.currency || currentPlan?.currency || "INR"
  const planAmount = sub?.amount ?? undefined
  const creditsIncluded = quota?.included ?? 0
  const creditsUsed = quota?.used ?? 0
  const hasUnlimitedCredits = Boolean(quota?.unlimited) || creditsIncluded === -1
  const creditsRemaining = hasUnlimitedCredits ? -1 : Math.max(0, creditsIncluded - creditsUsed)
  const paygBalance = quota?.paygBalance ?? 0
  const totalRemaining =
    hasUnlimitedCredits ? -1 : quota?.totalRemaining ?? (creditsRemaining + paygBalance)
  const usagePercent =
    !hasUnlimitedCredits && creditsIncluded > 0
      ? Math.min(100, Math.round((creditsUsed / creditsIncluded) * 100))
      : 0
  const currentStatus = currentSlug === "free" ? "FREE" : (sub?.status || "ACTIVE")
  const nextBillingDate = formatDate(sub?.nextBillingDate)
  const billingCycleLabel = sub?.billingCycle ? sub.billingCycle.toUpperCase() : null

  const normalizedCountry = trimField(billingDraft.countryCode).toUpperCase()
  const isIndianCompany =
    normalizedCountry === "IN" && !!trimField(billingDraft.companyName)
  const showGstField = normalizedCountry === "IN"
  const billingFullName = trimField(billingDraft.fullName)
  const billingEmail = trimField(billingDraft.billingEmail)
  const checkoutFullName = billingFullName || trimField(me?.name)
  const checkoutBillingEmail = billingEmail || trimField(me?.email)

  const fieldErrors: Partial<Record<BillingField, string>> = {
    fullName: billingFullName
      ? undefined
      : "Enter the name that should appear on invoices.",
    billingEmail: billingEmail
      ? undefined
      : "Enter the billing email for receipts and invoices.",
    countryCode: normalizedCountry ? undefined : "Select the billing country.",
    addressLine1: trimField(billingDraft.addressLine1)
      ? undefined
      : "Add the street address for billing.",
    city: trimField(billingDraft.city) ? undefined : "Enter the billing city.",
    state: trimField(billingDraft.state)
      ? undefined
      : "Enter the state or region.",
    postalCode: trimField(billingDraft.postalCode)
      ? undefined
      : "Enter the postal code.",
    taxId:
      isIndianCompany && !trimField(billingDraft.taxId)
        ? "GST number is required for Indian companies."
        : undefined,
  }

  const billingIssues = REQUIRED_FIELD_ORDER
    .map((field) => fieldErrors[field])
    .filter((issue): issue is string => Boolean(issue))
  const billingReady = billingIssues.length === 0
  const billingDirty =
    JSON.stringify(comparableBillingProfile(billingDraft)) !==
    JSON.stringify(comparableBillingProfile(billingProfile))
  const checkoutDisabledReason = !billingLoaded
    ? "Loading billing details..."
    : !billingReady
      ? "Complete billing details above to unlock checkout."
      : null
  const planTaxNote = normalizedCountry === "IN"
    ? "Prices below include 18% GST for Indian billing."
    : normalizedCountry
      ? "Prices below are billed in USD for non-Indian billing."
      : "Pricing locks to billing country after you complete the form above."
  const topUpTaxNote = normalizedCountry === "IN"
    ? "Top-up packs include 18% GST for Indian billing."
    : normalizedCountry
      ? "Top-up packs are billed in USD for non-Indian billing."
      : "Complete billing details above to unlock country-based top-up pricing."

  const statusLabel = !billingLoaded
    ? "LOADING"
    : !billingReady
      ? `${billingIssues.length} MISSING`
      : billingDirty
        ? "UNSAVED"
        : "READY"

  const statusTone = !billingReady || billingDirty ? "accent" : "success"

  function setFieldValue(field: BillingField, value: string) {
    setBillingDraft((current) => ({ ...current, [field]: value }))
  }

  function markTouched(field: BillingField) {
    setTouchedFields((current) => ({ ...current, [field]: true }))
  }

  function shouldShowError(field: BillingField): boolean {
    return Boolean(fieldErrors[field]) && (showValidation || touchedFields[field] === true)
  }

  function jumpToBillingProfile() {
    billingCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  function focusFirstIssue() {
    const firstIssueField = REQUIRED_FIELD_ORDER.find((field) => fieldErrors[field])
    jumpToBillingProfile()
    if (!firstIssueField) return
    window.setTimeout(() => {
      fieldRefs.current[firstIssueField]?.focus()
    }, 180)
  }

  async function saveBillingProfileAction(
    showSuccess = true,
  ): Promise<BillingProfile | null> {
    setBillingSaving(true)
    try {
      const saved = await patchBillingProfile(billingDraft)
      setBillingProfile(saved)
      setBillingDraft(saved)
      if (showSuccess) {
        push({
          title: "Billing details saved",
          description: "Checkout will use the latest billing information.",
        })
      }
      return saved
    } catch (err: any) {
      const msg = err?.message || "Could not save billing details."
      push({
        title: "Couldn't save billing details",
        description: String(msg),
        tone: "error",
      })
      return null
    } finally {
      setBillingSaving(false)
    }
  }

  async function ensureCheckoutReady(): Promise<boolean> {
    setShowValidation(true)

    if (!billingLoaded) {
      push({
        title: "Billing details are still loading",
        description: "Wait a second and try again.",
        tone: "error",
      })
      return false
    }

    if (!billingReady) {
      push({
        title: "Complete billing details first",
        description: "Fill the required fields above to continue with checkout.",
        tone: "error",
      })
      focusFirstIssue()
      return false
    }

    if (billingDirty) {
      const saved = await saveBillingProfileAction(false)
      if (!saved) {
        focusFirstIssue()
        return false
      }
    }

    return true
  }

  async function handleUpgrade(planSlug: string, planId: string) {
    setUpgrading(planSlug)
    if (!(await ensureCheckoutReady())) {
      setUpgrading(null)
      return
    }

    try {
      const resp: any = await subscribeToPlan(planId, cadence)
      const subId = resp?.razorpay_subscription_id
      const keyId = resp?.razorpay_key_id
      if (!subId || !keyId) {
        const hint =
          resp?.message || resp?.error || "Couldn't start Razorpay checkout."
        push({
          title: "Couldn't start checkout",
          description: String(hint),
          tone: "error",
        })
        setUpgrading(null)
        return
      }

      try {
        sessionStorage.setItem("datablue_pending_upgrade", planSlug.toLowerCase())
      } catch {}

      await openRazorpayCheckout({
        mode: "subscription",
        subscriptionId: subId,
        keyId,
        userName: checkoutFullName,
        userEmail: checkoutBillingEmail,
        onSuccess: () => {
          invalidateProfile()
          invalidatePlans()
          setUpgrading(null)
          setFinalizing(planSlug)
          let tries = 0
          const interval = setInterval(async () => {
            tries += 1
            try {
              const [nextSub, nextMe] = await Promise.all([
                getSubscription(),
                getMe(),
              ])
              const planNow = (
                nextMe?.plan || nextSub?.planSlug || ""
              ).toLowerCase()
              if (planNow === planSlug.toLowerCase()) {
                clearInterval(interval)
                try {
                  sessionStorage.removeItem("datablue_pending_upgrade")
                } catch {}
                setFinalizing(null)
                invalidateProfile()
                invalidatePlans()
              }
            } catch {}
            if (tries >= 30) {
              clearInterval(interval)
              setFinalizing(null)
            }
          }, 2000)
        },
        onFailure: (err: any) => {
          const reason = err?.reason || err?.message || "Payment was not completed."
          if (!String(reason).toLowerCase().includes("modal closed")) {
            push({
              title: "Payment failed",
              description: String(reason),
              tone: "error",
            })
          }
          setUpgrading(null)
        },
      })
    } catch (err: any) {
      const msg = err?.message || "Could not start upgrade. Please try again."
      push({
        title: "Couldn't start upgrade",
        description: String(msg),
        tone: "error",
      })
      if (String(msg).toLowerCase().includes("billing")) {
        focusFirstIssue()
      }
      setUpgrading(null)
    }
  }

  async function handleTopUp(pack: CreditPack) {
    if (checkoutDisabledReason) {
      focusFirstIssue()
      return
    }

    setTopUpBusy(pack.id)
    if (!(await ensureCheckoutReady())) {
      setTopUpBusy(null)
      return
    }

    try {
      const checkout = await createCreditPackCheckout(pack.id)
      await openRazorpayCheckout({
        mode: "order",
        orderId: checkout.razorpayOrderId,
        amount: checkout.amount,
        currency: checkout.currency,
        description: `${pack.displayName} credit top-up`,
        keyId: checkout.razorpayKeyId,
        userName: checkoutFullName,
        userEmail: checkoutBillingEmail,
        onSuccess: async (response) => {
          try {
            const confirmed = await confirmCreditPackCheckout(
              checkout.purchaseId,
              response,
            )
            await refreshPage()
            invalidateProfile()
            push({
              title: "Credits added",
              description: `${confirmed.creditsAdded.toLocaleString()} credits were added. PAYG balance is now ${confirmed.paygBalance.toLocaleString()}.`,
            })
          } catch (err: any) {
            const msg =
              err?.message ||
              "Payment succeeded, but credits are still finalizing. Refresh in a few seconds."
            push({
              title: "Top-up is still syncing",
              description: String(msg),
              tone: "error",
            })
          } finally {
            setTopUpBusy(null)
          }
        },
        onFailure: (err: any) => {
          const reason = err?.reason || err?.message || "Payment was not completed."
          if (!String(reason).toLowerCase().includes("modal closed")) {
            push({
              title: "Top-up failed",
              description: String(reason),
              tone: "error",
            })
          }
          setTopUpBusy(null)
        },
      })
    } catch (err: any) {
      const msg = err?.message || "Could not start the top-up checkout."
      push({
        title: "Couldn't start top-up",
        description: String(msg),
        tone: "error",
      })
      setTopUpBusy(null)
    }
  }

  return (
    <>
      {finalizing && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground"
        >
          <span className="mr-2 inline-block size-2 rounded-full bg-accent gentle-pulse align-middle" />
          Finalizing your upgrade to{" "}
          <span className="font-semibold capitalize">{finalizing}</span>...
        </div>
      )}

      <SectionHeader
        eyebrow="Billing"
        title="Billing & Plans"
        subtitle="Keep billing details clean, then choose the plan you want to run."
      />

      {sub?.status && ["past_due", "halted", "paused"].includes(String(sub.status).toLowerCase()) && (
        <QuotaBanner
          tone="block"
          title="Your subscription needs attention"
          description={`Razorpay reports the subscription is "${sub.status}". Update the payment method or contact support before the next billing date.`}
          ctaLabel="Billing details"
        />
      )}

      {!hasUnlimitedCredits && creditsIncluded > 0 && usagePercent >= 100 && (
        <QuotaBanner
          tone="block"
          title="Plan quota reached"
          description="You have used all available credits for this period. Choose a higher plan to continue without interruption."
        />
      )}

      <DashCard className="mb-8 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">
                Current plan
              </p>
              <Chip tone={currentSlug === "free" ? "muted" : "success"}>
                {currentStatus}
              </Chip>
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-dot)] text-3xl text-foreground">
              {currentPlan?.name || sub?.planDisplayName || "Free"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {planAmount != null
                ? formatMoney(planAmount, planCurrency, sub?.billingCycle)
                : "No active paid billing cycle"}
              {billingCycleLabel ? ` · ${billingCycleLabel}` : ""}
              {nextBillingDate ? ` · Next billing ${nextBillingDate}` : ""}
            </p>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-border bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">
                Credits left
              </p>
              <Chip tone={!hasUnlimitedCredits && usagePercent >= 100 ? "accent" : "muted"}>
                {hasUnlimitedCredits ? "∞" : `${usagePercent}%`}
              </Chip>
            </div>
            <p className="mt-3 font-[family-name:var(--font-dot)] text-3xl text-foreground">
              {hasUnlimitedCredits
                ? "Unlimited"
                : creditsIncluded > 0
                  ? creditsRemaining.toLocaleString()
                  : "—"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasUnlimitedCredits
                ? `${creditsUsed.toLocaleString()} subscription credits used this period`
                : creditsIncluded > 0
                  ? `${creditsUsed.toLocaleString()} used of ${creditsIncluded.toLocaleString()} this period`
                  : "Credits become available on a paid plan"}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-foreground transition-all duration-500"
                style={{ width: `${hasUnlimitedCredits ? 100 : usagePercent}%` }}
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>PAYG balance {paygBalance.toLocaleString()}</span>
              <span>
                Total available{" "}
                {hasUnlimitedCredits ? "Unlimited" : totalRemaining.toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Subscription credits burn first. PAYG only kicks in after plan credits are exhausted.
            </p>
          </div>
        </div>
      </DashCard>

      <div ref={billingCardRef} className="mb-8 scroll-mt-24">
        <DashCard className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">
                Billing details
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-dot)] text-2xl text-foreground">
                Complete this once, then checkout is unlocked
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Only the fields needed for paid checkout are shown here. GST is
                required only when the billing country is India and you are
                billing as a company.
              </p>
            </div>
            <Chip tone={statusTone}>{statusLabel}</Chip>
          </div>

          {!billingReady && (
            <div className="mt-4 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground">
              Complete these first:{" "}
              <span className="font-medium">{billingIssues.join(", ")}</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="block text-sm text-foreground">
              Full name <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.fullName = node
                }}
                value={billingDraft.fullName}
                onChange={(e) => setFieldValue("fullName", e.target.value)}
                onBlur={() => markTouched("fullName")}
                autoComplete="name"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("fullName") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="Jane Doe"
              />
              {shouldShowError("fullName") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.fullName}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              Billing email <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.billingEmail = node
                }}
                type="email"
                value={billingDraft.billingEmail}
                onChange={(e) => setFieldValue("billingEmail", e.target.value)}
                onBlur={() => markTouched("billingEmail")}
                autoComplete="email"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("billingEmail") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="billing@company.com"
              />
              {shouldShowError("billingEmail") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.billingEmail}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              Billing country <span className="text-accent">*</span>
              <select
                ref={(node) => {
                  fieldRefs.current.countryCode = node
                }}
                value={billingDraft.countryCode}
                onChange={(e) => setFieldValue("countryCode", e.target.value.toUpperCase())}
                onBlur={() => markTouched("countryCode")}
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("countryCode") && FIELD_ERROR_CLASS_NAME,
                )}
              >
                <option value="">Select country</option>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
              {shouldShowError("countryCode") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.countryCode}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              Company name
              <input
                value={billingDraft.companyName}
                onChange={(e) => setFieldValue("companyName", e.target.value)}
                autoComplete="organization"
                className={FIELD_CLASS_NAME}
                placeholder="Acme Pvt Ltd"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Leave this blank for individual billing.
              </p>
            </label>

            {showGstField && (
              <label className="block text-sm text-foreground">
                GST number{isIndianCompany ? " *" : ""}
                <input
                  ref={(node) => {
                    fieldRefs.current.taxId = node
                  }}
                  value={billingDraft.taxId}
                  onChange={(e) => setFieldValue("taxId", e.target.value)}
                  onBlur={() => markTouched("taxId")}
                  className={cn(
                    FIELD_CLASS_NAME,
                    shouldShowError("taxId") && FIELD_ERROR_CLASS_NAME,
                  )}
                  placeholder="29ABCDE1234F2Z5"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  {isIndianCompany
                    ? "Required because company billing is selected for India."
                    : "Only needed if the invoice should be issued to an Indian company."}
                </p>
                {shouldShowError("taxId") && (
                  <p className="mt-1 text-xs text-accent">{fieldErrors.taxId}</p>
                )}
              </label>
            )}

            <label className="block text-sm text-foreground md:col-span-2 xl:col-span-3">
              Address line 1 <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.addressLine1 = node
                }}
                value={billingDraft.addressLine1}
                onChange={(e) => setFieldValue("addressLine1", e.target.value)}
                onBlur={() => markTouched("addressLine1")}
                autoComplete="address-line1"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("addressLine1") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="Street address, building, unit"
              />
              {shouldShowError("addressLine1") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.addressLine1}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              City <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.city = node
                }}
                value={billingDraft.city}
                onChange={(e) => setFieldValue("city", e.target.value)}
                onBlur={() => markTouched("city")}
                autoComplete="address-level2"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("city") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="Bengaluru"
              />
              {shouldShowError("city") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.city}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              State / region <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.state = node
                }}
                value={billingDraft.state}
                onChange={(e) => setFieldValue("state", e.target.value)}
                onBlur={() => markTouched("state")}
                autoComplete="address-level1"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("state") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="Karnataka"
              />
              {shouldShowError("state") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.state}</p>
              )}
            </label>

            <label className="block text-sm text-foreground">
              Postal code <span className="text-accent">*</span>
              <input
                ref={(node) => {
                  fieldRefs.current.postalCode = node
                }}
                value={billingDraft.postalCode}
                onChange={(e) => setFieldValue("postalCode", e.target.value)}
                onBlur={() => markTouched("postalCode")}
                autoComplete="postal-code"
                className={cn(
                  FIELD_CLASS_NAME,
                  shouldShowError("postalCode") && FIELD_ERROR_CLASS_NAME,
                )}
                placeholder="560001"
              />
              {shouldShowError("postalCode") && (
                <p className="mt-1 text-xs text-accent">{fieldErrors.postalCode}</p>
              )}
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Required fields only. Save anytime; checkout auto-saves if the form
              is complete.
            </p>
            <button
              type="button"
              onClick={() => {
                void saveBillingProfileAction(true)
              }}
              disabled={billingSaving || (!billingDirty && billingLoaded)}
              className="inline-flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:pointer-events-none disabled:opacity-60"
            >
              {billingSaving ? "Saving..." : billingDirty ? "Save details" : "Saved"}
            </button>
          </div>
        </DashCard>
      </div>

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-dot)] text-2xl text-foreground">
            Choose a plan
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {checkoutDisabledReason || "Checkout is unlocked. Review a plan, then continue to payment."}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{planTaxNote}</p>
        </div>
        <Segmented
          value={cadence}
          onChange={(value) => setCadence(value as typeof cadence)}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly -20%" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {!plans
          ? Array.from({ length: 7 }).map((_, index) => (
              <Skeleton key={index} className="h-64" />
            ))
          : plans.map((plan) => {
              const price =
                cadence === "yearly" ? plan.priceYearly : plan.priceMonthly
              const isCurrent = plan.slug === currentSlug
              return (
                <DashCard
                  key={plan.slug}
                  className={cn(
                    "p-5 flex flex-col",
                    isCurrent && "border-foreground/30 ring-1 ring-foreground/10",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-[family-name:var(--font-dot)] text-lg text-foreground">
                      {plan.name}
                    </p>
                    {isCurrent && <Chip tone="solid">CURRENT</Chip>}
                  </div>

                  <p className="mt-3 font-[family-name:var(--font-dot)] text-2xl text-foreground">
                    {plan.isEnterprise
                      ? "Custom"
                      : formatMoney(price, plan.currency, cadence)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {plan.isEnterprise
                      ? "Best for very high volume or custom contracts."
                      : `${plan.credits.toLocaleString()} credits each month.`}
                  </p>

                  <ul className="mt-4 flex-1 space-y-1.5 text-xs text-foreground">
                    <li className="flex items-center gap-1.5">
                      <Check className="size-3 text-foreground" />
                      {plan.isEnterprise
                        ? "Unlimited or custom credit allocation"
                        : `${plan.credits.toLocaleString()} included credits`}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="size-3 text-foreground" />
                      All core APIs included
                    </li>
                  </ul>

                  {isCurrent ? (
                    <button
                      disabled
                      className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-muted text-sm font-medium text-foreground opacity-50 cursor-default"
                    >
                      Current plan
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDetailPlan(plan)}
                      disabled={!billingLoaded}
                      className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:pointer-events-none disabled:opacity-60"
                    >
                      Review plan
                    </button>
                  )}
                </DashCard>
              )
            })}
      </div>

      <div className="mt-8 mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-dot)] text-2xl text-foreground">
            One-time top-ups
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {checkoutDisabledReason || "Buy extra credits once. They never expire and sit behind your monthly plan as overflow."}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{topUpTaxNote}</p>
        </div>
        <Chip tone={paygBalance > 0 ? "success" : "muted"}>
          {paygBalance.toLocaleString()} PAYG credits
        </Chip>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {!creditPacks
          ? Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={`pack-${index}`} className="h-56" />
            ))
          : creditPacks.map((pack) => {
              const isBusy = topUpBusy === pack.id
              const locked = Boolean(checkoutDisabledReason)
              return (
                <DashCard key={pack.id} className="p-5 flex flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-[family-name:var(--font-dot)] text-lg text-foreground">
                      {pack.displayName}
                    </p>
                    <Chip tone="muted">Top-up</Chip>
                  </div>

                  <p className="mt-3 font-[family-name:var(--font-dot)] text-2xl text-foreground">
                    {formatMoney(pack.price, pack.currency)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {pack.credits.toLocaleString()} credits · One-time purchase
                  </p>

                  <ul className="mt-4 flex-1 space-y-1.5 text-xs text-foreground">
                    <li className="flex items-center gap-1.5">
                      <Check className="size-3 text-foreground" />
                      Credits never expire
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="size-3 text-foreground" />
                      Used only after plan credits run out
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={() => {
                      if (locked) {
                        focusFirstIssue()
                        return
                      }
                      void handleTopUp(pack)
                    }}
                    disabled={Boolean(topUpBusy)}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:pointer-events-none disabled:opacity-60"
                  >
                    {isBusy
                      ? "Processing..."
                      : locked
                        ? "Complete billing"
                        : "Buy now"}
                  </button>
                </DashCard>
              )
            })}
      </div>

      <DashCard className="mt-8 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">
              Invoices
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-dot)] text-2xl text-foreground">
              Download charges after payment succeeds
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Subscription and top-up invoices appear here automatically after a successful charge.
            </p>
          </div>
          <Chip tone={invoices.length > 0 ? "success" : "muted"}>
            {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"}
          </Chip>
        </div>

        {invoices.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-border bg-muted/15 px-4 py-5 text-sm text-muted-foreground">
            No invoices yet. Your first successful paid charge will appear here with hosted and downloadable copies.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Invoice</th>
                  <th className="pb-3 pr-4 font-medium">Type</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Total</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border/60 last:border-0">
                    <td className="py-4 pr-4">
                      <div className="font-medium text-foreground">{invoice.number}</div>
                      {invoice.taxAmount > 0 && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          Includes GST
                        </div>
                      )}
                    </td>
                    <td className="py-4 pr-4 capitalize text-muted-foreground">
                      {invoice.invoiceType.replace(/_/g, " ")}
                    </td>
                    <td className="py-4 pr-4 text-muted-foreground">
                      {formatDate(invoice.issuedAt) || "-"}
                    </td>
                    <td className="py-4 pr-4 text-foreground">
                      {formatMoney(invoice.total, invoice.currency)}
                    </td>
                    <td className="py-4 pr-4">
                      <Chip tone={invoice.status === "paid" ? "success" : "muted"}>
                        {invoice.status.toUpperCase()}
                      </Chip>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {invoice.hostedUrl ? (
                          <a
                            href={invoice.hostedUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center rounded-full border border-border px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          >
                            View
                          </a>
                        ) : null}
                        {invoice.downloadUrl ? (
                          <a
                            href={invoice.downloadUrl}
                            className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-85"
                          >
                            Download
                          </a>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashCard>

      <PlanDetailModal
        plan={detailPlan}
        cadence={cadence}
        isCurrent={Boolean(detailPlan && detailPlan.slug === currentSlug)}
        busy={upgrading !== null || billingSaving || !billingLoaded}
        checkoutDisabledReason={checkoutDisabledReason}
        onClose={() => setDetailPlan(null)}
        onBuy={(plan) => {
          setDetailPlan(null)
          void handleUpgrade(plan.slug, plan.id)
        }}
      />
    </>
  )
}
