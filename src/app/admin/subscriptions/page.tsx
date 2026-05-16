"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  Users,
  Loader2,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const STATUS_COLORS: Record<string, string> = {
  active: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  cancelled: "text-red-400 border-red-500/30 bg-red-500/10",
  past_due: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  trialing: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  paused: "text-muted-foreground border-border bg-muted/20",
};

const STATUS_OPTIONS = ["", "active", "cancelled", "past_due", "trialing", "paused"];

interface SubscriptionsData {
  items: Array<{
    id: string;
    user_email: string;
    user_name?: string;
    plan_name: string;
    status: string;
    billing_cycle?: string;
    current_period_start?: string | null;
    current_period_end?: string | null;
    created_at: string;
    cancelled_at?: string;
  }>;
  total: number;
  page: number;
  pages: number;
}

export default function AdminSubscriptionsPage() {
  const router = useRouter();
  const [data, setData] = useState<SubscriptionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminSubscriptions({
        page,
        limit: 20,
        status: statusFilter || undefined,
      });
      setData(res);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load subscriptions";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  const items = data?.items ?? [];
  const totalPages = data?.pages ?? 1;

  return (
    <AdminLayout activePage="subscriptions">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Subscriptions
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              All user subscriptions{data ? ` — ${data.total} total` : ""}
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

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-400 font-mono">{error}</p>
          </div>
        )}

        {/* Filter */}
        <div className="flex items-center gap-3 mb-6">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">Status:</span>
          <div className="flex gap-1.5">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`text-[10px] uppercase tracking-[0.15em] font-mono px-2.5 py-1 border transition-colors ${
                  statusFilter === s
                    ? "border-foreground/40 bg-foreground/10 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                }`}
              >
                {s || "All"}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-6 py-3">User</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Plan</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Status</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Cycle</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Period Start</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Period End</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Created</th>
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
                      <Users className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-sm font-mono text-muted-foreground">No subscriptions found</p>
                    </td>
                  </tr>
                ) : (
                  items.map((sub) => (
                    <tr key={sub.id} className="border-t border-border/30 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3">
                        <div className="text-sm font-mono text-foreground truncate max-w-[200px]">{sub.user_email}</div>
                        {sub.user_name && <div className="text-[10px] font-mono text-muted-foreground">{sub.user_name}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-foreground">{sub.plan_name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex text-[10px] uppercase tracking-[0.15em] font-mono px-2 py-0.5 border ${STATUS_COLORS[sub.status] ?? "text-muted-foreground border-border"}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{sub.billing_cycle || "—"}</td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{formatDate(sub.current_period_start ?? null)}</td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{formatDate(sub.current_period_end ?? null)}</td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{formatDateTime(sub.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/40">
              <p className="text-[11px] font-mono text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1 border border-border px-3 py-1.5 text-[11px] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3 w-3" /> Prev
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
