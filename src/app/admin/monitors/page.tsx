"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import Link from "next/link";
import {
  Eye,
  Search,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface AdminMonitor {
  id: string;
  user_id: string;
  user_email: string;
  name: string;
  url: string;
  check_interval_minutes: number;
  is_active: boolean;
  last_check_at: string | null;
  last_change_at: string | null;
  total_checks: number;
  total_changes: number;
  next_check_at: string | null;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatInterval(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

const ACTIVE_FILTERS = [
  { value: "", label: "All Status" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export default function AdminMonitorsPage() {
  const router = useRouter();
  const [monitors, setMonitors] = useState<AdminMonitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [activeFilter, setActiveFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const PER_PAGE = 25;

  useEffect(() => {
  }, [router]);

  const loadMonitors = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminMonitors({
        page,
        per_page: PER_PAGE,
        is_active: activeFilter ? activeFilter === "true" : undefined,
        search: searchQuery || undefined,
      });
      setMonitors(res.items ?? []);
      setTotalPages(res.total_pages ?? 1);
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load monitors");
      }
    } finally {
      setLoading(false);
    }
  }, [page, activeFilter, searchQuery]);

  useEffect(() => {
    loadMonitors()
  }, [loadMonitors]);

  const handleToggle = async (monitorId: string, isActive: boolean) => {
    setActionLoading(monitorId);
    try {
      if (isActive) {
        await api.adminPauseMonitor(monitorId);
        toast.success("Monitor paused");
      } else {
        await api.adminResumeMonitor(monitorId);
        toast.success("Monitor resumed");
      }
      loadMonitors();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Action failed";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (monitorId: string) => {
    if (deleteConfirm !== monitorId) {
      setDeleteConfirm(monitorId);
      return;
    }
    setActionLoading(monitorId);
    try {
      await api.adminDeleteMonitor(monitorId);
      toast.success("Monitor deleted");
      setDeleteConfirm(null);
      loadMonitors();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete monitor";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSearch = () => {
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <AdminLayout activePage="monitors">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-3">
          <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
            Admin Monitors
          </h1>
          <p className="text-muted-foreground font-mono text-[14px] mt-1">
            URL monitors across all users
          </p>
        </div>

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by name, URL, or user email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="h-10 w-full bg-transparent border border-border pl-9 pr-3 text-[14px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30"
              />
            </div>
            <select
              value={activeFilter}
              onChange={(e) => { setActiveFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {ACTIVE_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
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

        {error && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Monitors Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Monitors</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} total monitor{total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading monitors...</p>
              </div>
            ) : monitors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Eye className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No monitors found</p>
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
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">User</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Name</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">URL</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Interval</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Status</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Last Check</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Changes</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Next Check</th>
                        <th className="text-right py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monitors.map((m) => (
                        <tr key={m.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-3">
                            <Link
                              href={`/admin/users/${m.user_id}`}
                              className="text-foreground hover:text-primary transition-colors truncate block max-w-[160px]"
                              title={m.user_email}
                            >
                              {m.user_email}
                            </Link>
                          </td>
                          <td className="py-3 px-3 text-foreground font-medium max-w-[150px] truncate" title={m.name}>
                            {m.name}
                          </td>
                          <td className="py-3 px-3 text-foreground max-w-[200px] truncate" title={m.url}>
                            {m.url}
                          </td>
                          <td className="py-3 px-3 text-foreground tabular-nums">
                            {formatInterval(m.check_interval_minutes)}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[11px] uppercase tracking-wider px-2 py-0.5 border ${
                              m.is_active
                                ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                                : "border-border text-muted-foreground bg-muted/30"
                            }`}>
                              {m.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
                            {formatDate(m.last_check_at)}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-foreground">
                            {m.total_changes}
                          </td>
                          <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
                            {formatDate(m.next_check_at)}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-amber-400 transition-colors"
                              onClick={() => handleToggle(m.id, m.is_active)}
                              disabled={actionLoading === m.id}
                              title={m.is_active ? "Pause monitor" : "Resume monitor"}
                            >
                              {actionLoading === m.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : m.is_active ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              className={`inline-flex items-center justify-center h-8 w-8 transition-colors ${
                                deleteConfirm === m.id
                                  ? "text-red-400 bg-red-500/10"
                                  : "text-muted-foreground hover:text-red-400"
                              }`}
                              onClick={() => handleDelete(m.id)}
                              disabled={actionLoading === m.id}
                              title={deleteConfirm === m.id ? "Click again to confirm" : "Delete monitor"}
                            >
                              {actionLoading === m.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                    <p className="text-[13px] font-mono text-muted-foreground">
                      Page {page} of {totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30 flex items-center gap-1"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages}
                        className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30 flex items-center gap-1"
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
