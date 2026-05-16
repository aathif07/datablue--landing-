"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  FileText,
  Loader2,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Download,
} from "lucide-react";

function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMoney(amountMinor: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((amountMinor || 0) / 100);
}

const INVOICE_STATUS_COLORS: Record<string, string> = {
  paid: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  issued: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  draft: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  void: "text-red-400 border-red-500/30 bg-red-500/10",
  cancelled: "text-red-400 border-red-500/30 bg-red-500/10",
};

interface InvoicesData {
  items: Array<{
    id: string;
    user_email?: string;
    user_name?: string;
    number?: string;
    invoice_type?: string;
    status: string;
    currency?: string;
    total?: number;
    amount?: number;
    issued_at?: string | null;
    paid_at?: string | null;
    created_at?: string | null;
    period_start?: string | null;
    period_end?: string | null;
    billing_email?: string | null;
    company_name?: string | null;
    hosted_url?: string | null;
    download_url?: string | null;
  }>;
  total: number;
  page: number;
  pages: number;
}

function getAmountMinor(invoice: InvoicesData["items"][number]): number {
  if (typeof invoice.total === "number") return invoice.total;
  if (typeof invoice.amount === "number") return invoice.amount;
  return 0;
}

export default function AdminInvoicesPage() {
  const router = useRouter();
  const [data, setData] = useState<InvoicesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminInvoices({ page, limit: 20 });
      setData(res);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load invoices";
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
  const visiblePaid = items.filter((invoice) => invoice.status?.toLowerCase() === "paid").length;
  const visibleOpen = items.filter((invoice) =>
    ["issued", "draft"].includes(invoice.status?.toLowerCase())
  ).length;
  const visibleInvoiceValue = items.reduce((sum, invoice) => sum + getAmountMinor(invoice), 0);
  const visibleDownloadable = items.filter((invoice) => Boolean(invoice.hosted_url || invoice.download_url)).length;

  return (
    <AdminLayout activePage="invoices">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Invoices
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Immutable billing snapshots{data ? ` - ${data.total} total` : ""}
            </p>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-400 font-mono">{error}</p>
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Visible invoices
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
              Paid
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              {visiblePaid.toLocaleString()}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Settled invoices on this page
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Open
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-blue-400 tabular-nums">
              {visibleOpen.toLocaleString()}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Draft or issued invoices awaiting settlement
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
              Visible value
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground tabular-nums">
              {formatMoney(visibleInvoiceValue, items[0]?.currency || "INR")}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              {visibleDownloadable.toLocaleString()} downloadable
            </div>
          </div>
        </div>

        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-6 py-3">Invoice</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Customer</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Period</th>
                  <th className="text-right text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Amount</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Status</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Issued</th>
                  <th className="text-right text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16">
                      <FileText className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-sm font-mono text-muted-foreground">No invoices recorded</p>
                    </td>
                  </tr>
                ) : (
                  items.map((invoice) => (
                    <tr key={invoice.id} className="border-t border-border/30 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3">
                        <div className="text-sm font-mono text-foreground truncate max-w-[180px]">
                          {invoice.number || invoice.id}
                        </div>
                        <div className="text-[10px] font-mono text-muted-foreground">
                          {invoice.invoice_type || "invoice"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-mono text-foreground truncate max-w-[200px]">
                          {invoice.user_email || invoice.billing_email || "-"}
                        </div>
                        <div className="text-[10px] font-mono text-muted-foreground truncate max-w-[200px]">
                          {invoice.company_name || invoice.user_name || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
                        {invoice.period_start || invoice.period_end
                          ? `${formatDate(invoice.period_start)} to ${formatDate(invoice.period_end)}`
                          : "-"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-bold font-mono text-foreground tabular-nums">
                          {formatMoney(getAmountMinor(invoice), invoice.currency || "INR")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex text-[10px] uppercase tracking-[0.15em] font-mono px-2 py-0.5 border ${INVOICE_STATUS_COLORS[invoice.status?.toLowerCase()] ?? "text-muted-foreground border-border bg-muted/20"}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
                        {formatDateTime(invoice.issued_at || invoice.created_at)}
                        {invoice.paid_at ? (
                          <div className="text-[10px] font-mono text-muted-foreground/70">
                            Paid {formatDate(invoice.paid_at)}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {invoice.hosted_url ? (
                            <a
                              href={invoice.hosted_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-9 items-center justify-center rounded-full border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                            >
                              Open <ExternalLink className="ml-1 h-3.5 w-3.5" />
                            </a>
                          ) : null}
                          {invoice.download_url ? (
                            <a
                              href={invoice.download_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-9 items-center justify-center rounded-full bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-85"
                            >
                              Download <Download className="ml-1 h-3.5 w-3.5" />
                            </a>
                          ) : null}
                          {!invoice.hosted_url && !invoice.download_url ? (
                            <span className="text-[11px] font-mono text-muted-foreground">-</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/40">
              <p className="text-[11px] font-mono text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1 border border-border px-3 py-1.5 text-[11px] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3 w-3" /> Prev
                </button>
                <button
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page >= totalPages}
                  className="flex items-center gap-1 border border-border px-3 py-1.5 text-[11px] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-30 disabled:pointer-events-none"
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
