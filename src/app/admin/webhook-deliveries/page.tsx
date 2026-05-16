"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  Search,
  Loader2,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Webhook,
} from "lucide-react";

interface WebhookDelivery {
  id: string;
  user_id: string;
  user_email: string;
  job_id: string;
  url: string;
  event: string;
  status_code: number | null;
  success: boolean;
  attempt: number;
  max_attempts: number;
  error: string | null;
  response_time_ms: number | null;
  created_at: string;
}

interface WebhookDeliveryResponse {
  items: WebhookDelivery[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusCodeColor(code: number | null): string {
  if (code === null) return "text-muted-foreground border-border bg-muted/20";
  if (code >= 200 && code < 300) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  if (code >= 400 && code < 500) return "text-amber-400 border-amber-500/30 bg-amber-500/10";
  if (code >= 500) return "text-red-400 border-red-500/30 bg-red-500/10";
  return "text-muted-foreground border-border bg-muted/20";
}

function getSuccessColor(success: boolean): string {
  return success
    ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
    : "text-red-400 border-red-500/30 bg-red-500/10";
}

function getEventColor(event: string): string {
  if (event.includes("completed")) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  if (event.includes("failed")) return "text-red-400 border-red-500/30 bg-red-500/10";
  if (event.includes("change")) return "text-amber-400 border-amber-500/30 bg-amber-500/10";
  if (event.includes("started")) return "text-blue-400 border-blue-500/30 bg-blue-500/10";
  return "text-muted-foreground border-border bg-muted/30";
}

const PER_PAGE = 20;

export default function AdminWebhookDeliveriesPage() {
  const router = useRouter();
  const [items, setItems] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [eventFilter, setEventFilter] = useState("");
  const [successFilter, setSuccessFilter] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
  }, [router]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: {
        page: number;
        per_page: number;
        event?: string;
        success?: boolean;
        search?: string;
      } = {
        page,
        per_page: PER_PAGE,
      };
      if (eventFilter) params.event = eventFilter;
      if (successFilter === "success") params.success = true;
      if (successFilter === "failed") params.success = false;
      if (searchQuery) params.search = searchQuery;

      const res: WebhookDeliveryResponse = await api.getAdminWebhookDeliveries(params);
      setItems(res.items ?? []);
      setTotalPages(res.total_pages ?? (Math.ceil((res.total ?? 0) / PER_PAGE) || 1));
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load webhook deliveries");
      }
    } finally {
      setLoading(false);
    }
  }, [page, eventFilter, successFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = () => {
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <AdminLayout activePage="webhook-deliveries">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Webhook Deliveries
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-[14px]">
              Monitor webhook delivery attempts and failures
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

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by URL..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="h-10 w-full bg-transparent border border-border pl-9 pr-3 text-[14px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30"
              />
            </div>
            <input
              placeholder="Event type..."
              value={eventFilter}
              onChange={(e) => { setEventFilter(e.target.value); setPage(1); }}
              className="h-10 bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30 w-full sm:w-[180px]"
            />
            <select
              value={successFilter}
              onChange={(e) => { setSuccessFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
            <button
              onClick={handleSearch}
              className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-400 font-mono">{error}</p>
          </div>
        )}

        {/* Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Delivery Log</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} deliver{total !== 1 ? "ies" : "y"}
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">User</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Event</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">URL</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Status</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Code</th>
                  <th className="text-right text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Response</th>
                  <th className="text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Attempt</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Error</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Job ID</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading && items.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground mb-3" />
                      <p className="text-[13px] font-mono text-muted-foreground">Loading webhook deliveries...</p>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16">
                      <Webhook className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-[16px] font-mono font-bold text-foreground">No webhook deliveries found</p>
                      <p className="text-[13px] font-mono text-muted-foreground mt-1">
                        Try adjusting your filters or search query.
                      </p>
                    </td>
                  </tr>
                ) : (
                  items.map((d) => (
                    <tr key={d.id} className="border-t border-border/30 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="text-sm font-mono text-foreground truncate max-w-[160px]" title={d.user_email}>
                          {d.user_email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex text-[10px] uppercase tracking-[0.15em] font-mono px-2 py-0.5 border ${getEventColor(d.event)}`}>
                          {d.event}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[200px]">
                        <span className="truncate block text-sm font-mono text-muted-foreground" title={d.url}>
                          {d.url}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex text-[10px] uppercase tracking-[0.15em] font-mono px-2 py-0.5 border ${getSuccessColor(d.success)}`}>
                          {d.success ? "Success" : "Failed"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {d.status_code !== null ? (
                          <span className={`inline-flex text-[10px] uppercase tracking-[0.15em] font-mono px-2 py-0.5 border ${getStatusCodeColor(d.status_code)}`}>
                            {d.status_code}
                          </span>
                        ) : (
                          <span className="text-sm font-mono text-muted-foreground">&mdash;</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {d.response_time_ms !== null ? (
                          <span className="text-sm font-mono text-foreground tabular-nums">
                            {d.response_time_ms}<span className="text-[10px] text-muted-foreground ml-0.5">ms</span>
                          </span>
                        ) : (
                          <span className="text-sm font-mono text-muted-foreground">&mdash;</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm font-mono text-muted-foreground tabular-nums">
                          {d.attempt}/{d.max_attempts}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[180px]">
                        {d.error ? (
                          <span
                            className="truncate block text-sm font-mono text-red-400 cursor-default"
                            title={d.error}
                          >
                            {d.error}
                          </span>
                        ) : (
                          <span className="text-sm font-mono text-muted-foreground">&mdash;</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-muted-foreground bg-muted/30 px-1.5 py-0.5 border border-border/40 truncate block max-w-[100px]" title={d.job_id}>
                          {d.job_id ? d.job_id.slice(0, 8) + "..." : "\u2014"}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-muted-foreground">
                        {formatDateTime(d.created_at)}
                      </td>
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
