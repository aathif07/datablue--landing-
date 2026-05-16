"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";
import {
  Briefcase,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  XCircle,
  RotateCcw,
} from "lucide-react";

interface AdminJob {
  id: string;
  type: string;
  status: string;
  config: any;
  total_pages: number;
  completed_pages: number;
  error: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string | null;
  duration_seconds: number | null;
  user_email?: string;
  user_id?: string;
}

const JOB_TYPES = [
  { value: "", label: "All Types" },
  { value: "scrape", label: "Scrape" },
  { value: "crawl", label: "Crawl" },
  { value: "search", label: "Search" },
  { value: "map", label: "Map" },
  { value: "extract", label: "Extract" },
];

const JOB_STATUSES = [
  { value: "", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

function getTypeColorClasses(type: string): string {
  switch (type) {
    case "scrape": return "border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
    case "crawl": return "border-violet-500/30 text-violet-400 bg-violet-500/10";
    case "search": return "border-amber-500/30 text-amber-400 bg-amber-500/10";
    case "map": return "border-pink-500/30 text-pink-400 bg-pink-500/10";
    case "extract": return "border-orange-500/30 text-orange-400 bg-orange-500/10";
    default: return "border-border text-muted-foreground bg-muted/30";
  }
}

function getStatusClasses(status: string): string {
  switch (status) {
    case "completed":
      return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10";
    case "failed":
      return "border-red-500/30 text-red-400 bg-red-500/10";
    case "running":
      return "border-amber-500/30 text-amber-400 bg-amber-500/10";
    case "pending":
    case "cancelled":
    default:
      return "border-border text-muted-foreground bg-muted/30";
  }
}

function getJobUrl(job: AdminJob): string | null {
  if (!job.config) return null;
  if (job.config.url) return job.config.url;
  if (job.config.query) return job.config.query;
  if (job.config.urls && Array.isArray(job.config.urls)) {
    if (job.config.urls.length === 1) return job.config.urls[0];
    return `${job.config.urls.length} URLs`;
  }
  return null;
}

function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds === undefined) return "-";
  if (seconds < 1) return "<1s";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins < 60) return `${mins}m ${secs}s`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hrs}h ${remainMins}m`;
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

export default function AdminJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // Action states
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const PER_PAGE = 20;

  useEffect(() => {
  }, [router]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminJobs({
        page,
        per_page: PER_PAGE,
        type: typeFilter || undefined,
        status: statusFilter || undefined,
        search: searchQuery || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setJobs(res.items ?? res.jobs ?? []);
      setTotalPages(res.total_pages ?? (Math.ceil((res.total ?? 0) / PER_PAGE) || 1));
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load jobs");
      }
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, statusFilter, searchQuery, sortBy, sortOrder]);

  useEffect(() => {
      loadJobs();

  }, [loadJobs]);

  const handleSearch = () => {
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
    setPage(1);
  };

  const handleCancel = async (jobId: string) => {
    setActionLoading(jobId);
    try {
      await api.adminCancelJob(jobId);
      toast.success("Job cancelled successfully");
      loadJobs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to cancel job";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetry = async (jobId: string) => {
    setActionLoading(jobId);
    try {
      await api.adminRetryJob(jobId);
      toast.success("Job retried — new job created");
      loadJobs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to retry job";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (jobId: string) => {
    if (deleteConfirm !== jobId) {
      setDeleteConfirm(jobId);
      return;
    }
    setActionLoading(jobId);
    try {
      await api.adminDeleteJob(jobId);
      toast.success("Job deleted successfully");
      setDeleteConfirm(null);
      loadJobs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete job";
      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) return <ArrowUpDown className="h-3 w-3 ml-1 text-muted-foreground" />;
    return sortOrder === "asc"
      ? <ArrowUp className="h-3 w-3 ml-1 text-foreground" />
      : <ArrowDown className="h-3 w-3 ml-1 text-foreground" />;
  };

  return (
    <AdminLayout activePage="jobs">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3">
          <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
            Admin Jobs
          </h1>
          <p className="text-muted-foreground font-mono text-[14px] mt-1">
            View and manage jobs across all users
          </p>
        </div>

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by URL, query, or user email..."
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
              {JOB_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {JOB_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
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

        {/* Jobs Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Jobs</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} total job{total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading jobs...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No jobs found</p>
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
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Type</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">User</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">URL / Query</th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("status")}
                        >
                          <span className="flex items-center">Status<SortIcon column="status" /></span>
                        </th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("total_pages")}
                        >
                          <span className="flex items-center">Pages<SortIcon column="total_pages" /></span>
                        </th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("duration_seconds")}
                        >
                          <span className="flex items-center">Duration<SortIcon column="duration_seconds" /></span>
                        </th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("created_at")}
                        >
                          <span className="flex items-center">Created<SortIcon column="created_at" /></span>
                        </th>
                        <th className="text-right py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr
                          key={job.id}
                          className="border-b border-border hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-3">
                            <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getTypeColorClasses(job.type)}`}>
                              {job.type}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            {job.user_email ? (
                              <Link
                                href={`/admin/users/${job.user_id}`}
                                className="text-foreground hover:text-primary transition-colors truncate block max-w-[160px] font-mono"
                                title={job.user_email}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {job.user_email}
                              </Link>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="py-3 px-3 max-w-[200px]">
                            <span className="truncate block text-foreground font-mono" title={getJobUrl(job) || "-"}>
                              {getJobUrl(job) || "-"}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getStatusClasses(job.status)}`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 tabular-nums text-foreground font-mono">
                            {job.completed_pages !== null && job.total_pages !== null
                              ? `${job.completed_pages} / ${job.total_pages}`
                              : job.total_pages !== null
                              ? job.total_pages
                              : "-"}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-foreground font-mono">
                            {formatDuration(job.duration_seconds)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-muted-foreground font-mono">
                            {job.created_at ? formatDate(job.created_at) : "-"}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {(job.status === "running" || job.status === "pending") && (
                              <button
                                className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-amber-400 transition-colors"
                                onClick={() => handleCancel(job.id)}
                                disabled={actionLoading === job.id}
                                title="Cancel job"
                              >
                                {actionLoading === job.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <XCircle className="h-4 w-4" />
                                )}
                              </button>
                            )}
                            {(job.status === "failed" || job.status === "cancelled") && (
                              <button
                                className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-emerald-400 transition-colors"
                                onClick={() => handleRetry(job.id)}
                                disabled={actionLoading === job.id}
                                title="Retry job"
                              >
                                {actionLoading === job.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <RotateCcw className="h-4 w-4" />
                                )}
                              </button>
                            )}
                            <button
                              className={`inline-flex items-center justify-center h-8 w-8 transition-colors ${
                                deleteConfirm === job.id
                                  ? "text-red-400 bg-red-500/10"
                                  : "text-muted-foreground hover:text-red-400"
                              }`}
                              onClick={() => handleDelete(job.id)}
                              disabled={actionLoading === job.id}
                              title={deleteConfirm === job.id ? "Click again to confirm delete" : "Delete job"}
                            >
                              {actionLoading === job.id ? (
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
