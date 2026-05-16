"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import Link from "next/link";
import {
  Clock,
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

interface AdminSchedule {
  id: string;
  user_id: string;
  user_email: string;
  name: string;
  schedule_type: string;
  cron_expression: string;
  timezone: string;
  is_active: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  run_count: number;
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

function getTypeColorClasses(type: string): string {
  switch (type) {
    case "scrape": return "border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
    case "crawl": return "border-violet-500/30 text-violet-400 bg-violet-500/10";
    default: return "border-border text-muted-foreground bg-muted/30";
  }
}

const TYPE_FILTERS = [
  { value: "", label: "All Types" },
  { value: "scrape", label: "Scrape" },
  { value: "crawl", label: "Crawl" },
];

const ACTIVE_FILTERS = [
  { value: "", label: "All Status" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export default function AdminSchedulesPage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<AdminSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const PER_PAGE = 25;

  useEffect(() => {
  }, [router]);

  const loadSchedules = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminSchedules({
        page,
        per_page: PER_PAGE,
        schedule_type: typeFilter || undefined,
        is_active: activeFilter ? activeFilter === "true" : undefined,
        search: searchQuery || undefined,
      });
      setSchedules(res.items ?? []);
      setTotalPages(res.total_pages ?? 1);
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load schedules");
      }
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, activeFilter, searchQuery]);

  useEffect(() => {
    loadSchedules()
  }, [loadSchedules]);

  const handleToggle = async (scheduleId: string, isActive: boolean) => {
    setActionLoading(scheduleId);
    try {
      if (isActive) {
        await api.adminPauseSchedule(scheduleId);
        toast.success("Schedule paused");
      } else {
        await api.adminResumeSchedule(scheduleId);
        toast.success("Schedule resumed");
      }
      loadSchedules();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Action failed";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (scheduleId: string) => {
    if (deleteConfirm !== scheduleId) {
      setDeleteConfirm(scheduleId);
      return;
    }
    setActionLoading(scheduleId);
    try {
      await api.adminDeleteSchedule(scheduleId);
      toast.success("Schedule deleted");
      setDeleteConfirm(null);
      loadSchedules();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete schedule";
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
    <AdminLayout activePage="schedules">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-3">
          <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
            Admin Schedules
          </h1>
          <p className="text-muted-foreground font-mono text-[14px] mt-1">
            Cron schedules across all users
          </p>
        </div>

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by name or user email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="h-10 w-full bg-transparent border border-border pl-9 pr-3 text-[14px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {TYPE_FILTERS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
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

        {/* Schedules Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Schedules</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} total schedule{total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading schedules...</p>
              </div>
            ) : schedules.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No schedules found</p>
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
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Type</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Cron</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Timezone</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Status</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Last Run</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Next Run</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Runs</th>
                        <th className="text-right py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedules.map((s) => (
                        <tr key={s.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-3">
                            <Link
                              href={`/admin/users/${s.user_id}`}
                              className="text-foreground hover:text-primary transition-colors truncate block max-w-[160px]"
                              title={s.user_email}
                            >
                              {s.user_email}
                            </Link>
                          </td>
                          <td className="py-3 px-3 text-foreground font-medium max-w-[150px] truncate" title={s.name}>
                            {s.name}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[11px] uppercase tracking-wider px-2 py-0.5 border ${getTypeColorClasses(s.schedule_type)}`}>
                              {s.schedule_type}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-foreground tabular-nums">
                            <code className="text-[12px] bg-muted/30 px-1.5 py-0.5 border border-border">{s.cron_expression}</code>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground">
                            {s.timezone}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[11px] uppercase tracking-wider px-2 py-0.5 border ${
                              s.is_active
                                ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                                : "border-border text-muted-foreground bg-muted/30"
                            }`}>
                              {s.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
                            {formatDate(s.last_run_at)}
                          </td>
                          <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
                            {formatDate(s.next_run_at)}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-foreground">
                            {s.run_count}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-amber-400 transition-colors"
                              onClick={() => handleToggle(s.id, s.is_active)}
                              disabled={actionLoading === s.id}
                              title={s.is_active ? "Pause schedule" : "Resume schedule"}
                            >
                              {actionLoading === s.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : s.is_active ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              className={`inline-flex items-center justify-center h-8 w-8 transition-colors ${
                                deleteConfirm === s.id
                                  ? "text-red-400 bg-red-500/10"
                                  : "text-muted-foreground hover:text-red-400"
                              }`}
                              onClick={() => handleDelete(s.id)}
                              disabled={actionLoading === s.id}
                              title={deleteConfirm === s.id ? "Click again to confirm" : "Delete schedule"}
                            >
                              {actionLoading === s.id ? (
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
