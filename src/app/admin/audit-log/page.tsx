"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  ScrollText,
} from "lucide-react";

interface AuditLogEntry {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

interface AuditLogResponse {
  items: AuditLogEntry[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

const ACTIONS = [
  { value: "", label: "All Actions" },
  { value: "update_user", label: "update_user" },
  { value: "suspend_user", label: "suspend_user" },
  { value: "unsuspend_user", label: "unsuspend_user" },
  { value: "delete_user", label: "delete_user" },
  { value: "cancel_job", label: "cancel_job" },
  { value: "retry_job", label: "retry_job" },
  { value: "delete_job", label: "delete_job" },
  { value: "revoke_api_key", label: "revoke_api_key" },
  { value: "pause_monitor", label: "pause_monitor" },
  { value: "resume_monitor", label: "resume_monitor" },
  { value: "delete_monitor", label: "delete_monitor" },
  { value: "pause_schedule", label: "pause_schedule" },
  { value: "resume_schedule", label: "resume_schedule" },
  { value: "delete_schedule", label: "delete_schedule" },
  { value: "bulk_suspend", label: "bulk_suspend" },
  { value: "bulk_unsuspend", label: "bulk_unsuspend" },
  { value: "bulk_delete", label: "bulk_delete" },
  { value: "bulk_change_plan", label: "bulk_change_plan" },
  { value: "bulk_change_role", label: "bulk_change_role" },
  { value: "update_quota", label: "update_quota" },
  { value: "purge_dlq", label: "purge_dlq" },
  { value: "retry_dlq", label: "retry_dlq" },
];

const TARGET_TYPES = [
  { value: "", label: "All Types" },
  { value: "user", label: "user" },
  { value: "job", label: "job" },
  { value: "api_key", label: "api_key" },
  { value: "monitor", label: "monitor" },
  { value: "schedule", label: "schedule" },
  { value: "dlq", label: "dlq" },
];

function getActionColorClasses(action: string): string {
  if (action.startsWith("delete") || action.startsWith("bulk_delete")) {
    return "border-red-500/30 text-red-400 bg-red-500/10";
  }
  if (action.startsWith("suspend") || action.startsWith("bulk_suspend")) {
    return "border-orange-500/30 text-orange-400 bg-orange-500/10";
  }
  if (action.startsWith("unsuspend") || action.startsWith("bulk_unsuspend")) {
    return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10";
  }
  if (action.startsWith("update") || action.startsWith("bulk_change")) {
    return "border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
  }
  if (action.startsWith("cancel") || action.startsWith("pause")) {
    return "border-amber-500/30 text-amber-400 bg-amber-500/10";
  }
  if (action.startsWith("retry") || action.startsWith("resume")) {
    return "border-violet-500/30 text-violet-400 bg-violet-500/10";
  }
  if (action.startsWith("revoke") || action.startsWith("purge")) {
    return "border-pink-500/30 text-pink-400 bg-pink-500/10";
  }
  return "border-border text-muted-foreground bg-muted/30";
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncateJson(obj: Record<string, unknown> | null, maxLen: number = 60): string {
  if (!obj) return "-";
  const str = JSON.stringify(obj);
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + "...";
}

export default function AdminAuditLogPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const PER_PAGE = 20;

  useEffect(() => {
  }, [router]);

  const loadAuditLog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res: AuditLogResponse = await api.getAdminAuditLog({
        page,
        per_page: PER_PAGE,
        action: actionFilter || undefined,
        target_type: targetTypeFilter || undefined,
        search: searchQuery || undefined,
      });
      setEntries(res.items ?? []);
      setTotalPages(res.total_pages ?? (Math.ceil((res.total ?? 0) / PER_PAGE) || 1));
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load audit log");
      }
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter, targetTypeFilter, searchQuery]);

  useEffect(() => {
    loadAuditLog();
  }, [loadAuditLog]);

  const handleSearch = () => {
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <AdminLayout activePage="audit-log">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3">
          <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
            Audit Log
          </h1>
          <p className="text-muted-foreground font-mono text-[14px] mt-1">
            Track all administrative actions across the platform
          </p>
        </div>

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by admin email or target ID..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="h-10 w-full bg-transparent border border-border pl-9 pr-3 text-[14px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30"
              />
            </div>
            <select
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {ACTIONS.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
            <select
              value={targetTypeFilter}
              onChange={(e) => { setTargetTypeFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {TARGET_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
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
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Audit Log Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Audit Log</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} entr{total !== 1 ? "ies" : "y"}
              </span>
            )}
          </div>

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading audit log...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <ScrollText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No audit log entries found</p>
                <p className="text-[13px] font-mono text-muted-foreground mt-1">
                  Try adjusting your filters or search query.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px] font-mono">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Admin Email</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Action</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Target Type</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Target ID</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Details</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">IP Address</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr
                          key={entry.id}
                          className="border-b border-border hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-3 max-w-[180px]">
                            <span className="truncate block text-foreground font-mono" title={entry.admin_email}>
                              {entry.admin_email}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getActionColorClasses(entry.action)}`}>
                              {entry.action}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-foreground font-mono">
                            {entry.target_type}
                          </td>
                          <td className="py-3 px-3 max-w-[140px]">
                            <span className="truncate block text-muted-foreground font-mono" title={entry.target_id || "-"}>
                              {entry.target_id ? entry.target_id.slice(0, 12) + (entry.target_id.length > 12 ? "..." : "") : "-"}
                            </span>
                          </td>
                          <td className="py-3 px-3 max-w-[220px]">
                            <span
                              className="truncate block text-muted-foreground font-mono cursor-default"
                              title={entry.details ? JSON.stringify(entry.details, null, 2) : "-"}
                            >
                              {truncateJson(entry.details)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground font-mono whitespace-nowrap">
                            {entry.ip_address || "-"}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-muted-foreground font-mono">
                            {entry.created_at ? formatDate(entry.created_at) : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                    <p className="text-[13px] font-mono text-muted-foreground">
                      Page {page} of {totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-foreground flex items-center gap-1"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages}
                        className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-foreground flex items-center gap-1"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
