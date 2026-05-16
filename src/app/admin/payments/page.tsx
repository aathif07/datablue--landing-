"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatMinor(amountMinor: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((amountMinor || 0) / 100);
}

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  captured: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  completed: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  authorized: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  failed: "text-red-400 border-red-500/30 bg-red-500/10",
  refunded: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  created: "text-muted-foreground border-border bg-muted/20",
};

interface PaymentsData {
  items: Array<{
    id: string;
    user_email: string;
    user_name?: string;
    amount: number;
    currency: string;
    status: string;
    payment_method?: string;
    source_type?: string;
    pack_name?: string;
    invoice_number?: string;
    razorpay_payment_id?: string;
    razorpay_order_id?: string;
    created_at: string;
  }>;
  total: number;
  page: number;
  pages: number;
}

export default function AdminPaymentsPage() {
  const router = useRouter();
  const [data, setData] = useState<PaymentsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getAdminPayments({ page, limit: 20 });
      setData(response);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load payments";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  const items = data?.items ?? [];
  const totalPages = data?.pages ?? 1;
  const visibleCaptured = items.filter((payment) =>
    ["captured", "completed"].includes(payment.status?.toLowerCase())
  ).length;
  const visibleFailed = items.filter((payment) =>
    ["failed", "refunded"].includes(payment.status?.toLowerCase())
  ).length;
  const visibleInvoiceLinked = items.filter((payment) => Boolean(payment.invoice_number)).length;
  const visibleTotalValue = items.reduce((sum, payment) => sum + (payment.amount || 0), 0);

  return (
    <AdminLayout activePage="payments">
      <div className="mx-auto max-w-full px-6 pb-10 md:px-10">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="animate-gradient-text font-mono text-[36px] font-extrabold uppercase tracking-tight">
              Payments
            </h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">
              Subscription charges and PAYG purchases
              {data ? ` - ${data.total} total` : ""}
            </p>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 border border-border px-4 py-2 font-mono text-[12px] uppercase tracking-[0.15em] transition-all hover:bg-foreground hover:text-background disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <p className="font-mono text-sm text-red-400">{error}</p>
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Visible payments
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground tabular-nums">
              {items.length.toLocaleString()}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Page {page} of {totalPages}
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Captured
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              {visibleCaptured.toLocaleString()}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Successful finance events on this page
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Exceptions
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-amber-400 tabular-nums">
              {visibleFailed.toLocaleString()}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Failed or refunded payments on this page
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Visible value
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground tabular-nums">
              {formatMinor(visibleTotalValue, items[0]?.currency || "INR")}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              {visibleInvoiceLinked.toLocaleString()} linked to invoices
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden border border-border bg-card/50">
          <div className="absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="px-6 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    User
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Source
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Method
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Refs
                  </th>
                  <th className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading && items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                      <p className="font-mono text-sm text-muted-foreground">
                        No payments recorded
                      </p>
                    </td>
                  </tr>
                ) : (
                  items.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-t border-border/30 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-6 py-3">
                        <div className="max-w-[200px] truncate font-mono text-sm text-foreground">
                          {payment.user_email}
                        </div>
                        {payment.user_name ? (
                          <div className="font-mono text-[10px] text-muted-foreground">
                            {payment.user_name}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="tabular-nums font-mono text-sm font-bold text-foreground">
                          {formatMinor(payment.amount, payment.currency)}
                        </span>
                        <span className="ml-1 font-mono text-[10px] text-muted-foreground">
                          {payment.currency}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] ${
                            PAYMENT_STATUS_COLORS[payment.status?.toLowerCase()] ??
                            "border-border text-muted-foreground"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-muted-foreground">
                          {payment.source_type === "credit_pack"
                            ? "credit pack"
                            : "subscription"}
                        </div>
                        {payment.pack_name ? (
                          <div className="font-mono text-[10px] text-muted-foreground/70">
                            {payment.pack_name}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-muted-foreground">
                        {payment.payment_method || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {payment.invoice_number ? (
                            <div className="font-mono text-[10px] text-muted-foreground">
                              Invoice:{" "}
                              <span className="text-foreground">
                                {payment.invoice_number}
                              </span>
                            </div>
                          ) : null}
                          {payment.razorpay_payment_id ? (
                            <span className="block border border-border/40 bg-muted/30 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                              {payment.razorpay_payment_id}
                            </span>
                          ) : null}
                          {payment.razorpay_order_id ? (
                            <div className="font-mono text-[10px] text-muted-foreground/70">
                              Order: {payment.razorpay_order_id}
                            </div>
                          ) : null}
                          {!payment.invoice_number &&
                          !payment.razorpay_payment_id &&
                          !payment.razorpay_order_id ? (
                            <span className="font-mono text-sm text-muted-foreground">
                              -
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-muted-foreground">
                        {formatDateTime(payment.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border/40 px-6 py-4">
              <p className="font-mono text-[11px] text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1 border border-border px-3 py-1.5 font-mono text-[11px] transition-all hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft className="h-3 w-3" /> Prev
                </button>
                <button
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages}
                  className="flex items-center gap-1 border border-border px-3 py-1.5 font-mono text-[11px] transition-all hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30"
                >
                  Next <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
