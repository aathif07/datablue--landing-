"use client"

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, handler: (resp: { error?: { description?: string; reason?: string } }) => void) => void
    }
  }
}

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js"

let scriptLoaded = false
let scriptLoading: Promise<void> | null = null

function loadRazorpayScript(): Promise<void> {
  if (scriptLoaded) return Promise.resolve()
  if (scriptLoading) return scriptLoading

  scriptLoading = new Promise<void>((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("Cannot load Razorpay in non-browser environment"))
      return
    }
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`)
    if (existing) {
      scriptLoaded = true
      resolve()
      return
    }
    const script = document.createElement("script")
    script.src = RAZORPAY_SCRIPT_URL
    script.async = true
    script.onload = () => { scriptLoaded = true; resolve() }
    script.onerror = () => { scriptLoading = null; reject(new Error("Failed to load Razorpay checkout script")) }
    document.head.appendChild(script)
  })

  return scriptLoading
}

export interface RazorpayCheckoutOptions {
  subscriptionId: string
  keyId: string
  userName?: string
  userEmail?: string
  userPhone?: string
  onSuccess: (response: {
    razorpay_payment_id: string
    razorpay_subscription_id: string
    razorpay_signature: string
  }) => void
  onFailure?: (error: Error | { code?: string; description?: string; reason?: string }) => void
}

export async function openRazorpayCheckout(options: RazorpayCheckoutOptions): Promise<void> {
  await loadRazorpayScript()
  const Razorpay = window.Razorpay
  if (!Razorpay) {
    options.onFailure?.(new Error("Razorpay SDK not available"))
    return
  }

  const rzpOptions = {
    key: options.keyId,
    subscription_id: options.subscriptionId,
    name: "DataBlue",
    description: "Subscription Payment",
    theme: { color: "#2563eb", backdrop_color: "rgba(10, 11, 13, 0.85)" },
    modal: {
      confirm_close: true,
      ondismiss: () => options.onFailure?.({ reason: "Payment modal closed" }),
    },
    prefill: {
      name: options.userName || "",
      email: options.userEmail || "",
      contact: options.userPhone || "",
    },
    handler: (response: {
      razorpay_payment_id: string
      razorpay_subscription_id: string
      razorpay_signature: string
    }) => options.onSuccess(response),
  }

  try {
    const rzp = new Razorpay(rzpOptions)
    rzp.on("payment.failed", (resp) => {
      options.onFailure?.({
        reason: resp?.error?.description || resp?.error?.reason || "Payment failed",
      })
    })
    rzp.open()
  } catch (err) {
    options.onFailure?.(err instanceof Error ? err : new Error(String(err)))
  }
}

export interface RazorpayOrderCheckoutOptions {
  orderId: string
  keyId: string
  amount: number
  currency: string
  userName?: string
  userEmail?: string
  userPhone?: string
  description?: string
  onSuccess: (response: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) => void
  onFailure?: (error: Error | { code?: string; description?: string; reason?: string }) => void
}

export async function openRazorpayOrderCheckout(
  options: RazorpayOrderCheckoutOptions
): Promise<void> {
  await loadRazorpayScript()
  const Razorpay = window.Razorpay
  if (!Razorpay) {
    options.onFailure?.(new Error("Razorpay SDK not available"))
    return
  }

  const rzpOptions = {
    key: options.keyId,
    order_id: options.orderId,
    amount: options.amount,
    currency: options.currency,
    name: "DataBlue",
    description: options.description || "Credit Pack Purchase",
    theme: { color: "#2563eb", backdrop_color: "rgba(10, 11, 13, 0.85)" },
    modal: {
      confirm_close: true,
      ondismiss: () => options.onFailure?.({ reason: "Payment modal closed" }),
    },
    prefill: {
      name: options.userName || "",
      email: options.userEmail || "",
      contact: options.userPhone || "",
    },
    handler: (response: {
      razorpay_payment_id: string
      razorpay_order_id: string
      razorpay_signature: string
    }) => options.onSuccess(response),
  }

  try {
    const rzp = new Razorpay(rzpOptions)
    rzp.on("payment.failed", (resp) => {
      options.onFailure?.({
        reason: resp?.error?.description || resp?.error?.reason || "Payment failed",
      })
    })
    rzp.open()
  } catch (err) {
    options.onFailure?.(err instanceof Error ? err : new Error(String(err)))
  }
}
