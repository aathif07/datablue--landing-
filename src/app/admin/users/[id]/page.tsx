"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Loader2,
  AlertCircle,
  Ban,
  CheckCircle,
  Trash2,
  Save,
  RotateCcw,
  Briefcase,
  Search,
  Globe,
  Map,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight,
  Copy,
  Coins,
  Clock,
} from "lucide-react";

// ---- Helpers ----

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

function formatCompactNumber(value: number | null | undefined): string {
  return (value ?? 0).toLocaleString();
}

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "active":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "suspended":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "banned":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

function getHealthBadgeClasses(level?: string): string {
  switch (level) {
    case "critical":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    case "warning":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    default:
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
  }
}

function getRoleBadgeClasses(role: string): string {
  switch (role) {
    case "admin":
      return "bg-primary/20 text-primary border-primary/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

const PLAN_COLOR_MAP: Record<string, string> = {
  free: "bg-muted text-muted-foreground border-border",
  pro: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  enterprise: "bg-purple-500/20 text-purple-400 border-purple-500/30",
};

const HASH_PLAN_COLORS = [
  "bg-teal-500/20 text-teal-400 border-teal-500/30",
  "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  "bg-rose-500/20 text-rose-400 border-rose-500/30",
  "bg-amber-500/20 text-amber-400 border-amber-500/30",
  "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  "bg-pink-500/20 text-pink-400 border-pink-500/30",
  "bg-violet-500/20 text-violet-400 border-violet-500/30",
];

function getPlanBadgeClasses(plan: string): string {
  if (PLAN_COLOR_MAP[plan]) return PLAN_COLOR_MAP[plan];
  let hash = 0;
  for (let i = 0; i < plan.length; i++) {
    hash = ((hash << 5) - hash + plan.charCodeAt(i)) | 0;
  }
  return HASH_PLAN_COLORS[Math.abs(hash) % HASH_PLAN_COLORS.length];
}

function getTypeColorClasses(type: string): string {
  switch (type) {
    case "scrape": return "border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
    case "crawl": return "border-violet-500/30 text-violet-400 bg-violet-500/10";
    case "search": return "border-amber-500/30 text-amber-400 bg-amber-500/10";
    case "map": return "border-pink-500/30 text-pink-400 bg-pink-500/10";
    default: return "border-border text-muted-foreground bg-muted/30";
  }
}

function getJobStatusClasses(status: string): string {
  switch (status) {
    case "completed":
      return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10";
    case "failed":
      return "border-red-500/30 text-red-400 bg-red-500/10";
    case "running":
      return "border-amber-500/30 text-amber-400 bg-amber-500/10";
    default:
      return "border-border text-muted-foreground bg-muted/30";
  }
}

const PRIMARY_CHART = "hsl(160, 84%, 45%)";

const QUOTA_OPERATIONS = [
  { key: "scrape", label: "Scrape", icon: Search },
  { key: "crawl", label: "Crawl", icon: Globe },
  { key: "extract", label: "Extract", icon: FileText },
  { key: "search", label: "Search", icon: Search },
  { key: "map", label: "Map", icon: Map },
  { key: "monitor", label: "Monitor", icon: Briefcase },
  { key: "data_api", label: "Data API", icon: Globe },
];

const DEFAULT_LIMITS: Record<string, number> = {
  scrape: 10000,
  crawl: 1000,
  extract: 5000,
  search: 2000,
  map: 5000,
  monitor: 100,
  data_api: 50,
};

interface JobStats {
  total_jobs: number;
  total_pages_scraped: number;
  jobs_by_type: Record<string, number>;
  jobs_by_status: Record<string, number>;
}

const EMPTY_JOB_STATS: JobStats = {
  total_jobs: 0,
  total_pages_scraped: 0,
  jobs_by_type: {},
  jobs_by_status: {},
};

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  status: string;
  plan: string;
  is_verified: boolean;
  last_login_at: string | null;
  created_at: string;
  job_stats?: JobStats;
  health?: {
    level?: string;
    reasons?: string[];
  };
  quota_pressure?: {
    usage_pct?: number | null;
    state?: string;
    near_limit?: boolean;
    unlimited?: boolean;
    subscription_used?: number;
    subscription_limit?: number | null;
    payg_balance?: number;
  };
  support_signals?: {
    last_activity_at?: string | null;
    days_since_last_activity?: number | null;
    days_since_last_login?: number | null;
    recent_jobs_7d?: number;
    recent_jobs_30d?: number;
    recent_failures_30d?: number;
    recent_success_rate_30d?: number;
    open_jobs?: number;
    last_failure_at?: string | null;
    recent_failure_message?: string | null;
    active_api_keys_count?: number;
    active_monitor_count?: number;
    active_schedule_count?: number;
  };
  recent_failures?: Array<{
    id: string;
    type: string;
    status?: string;
    created_at: string | null;
    completed_at: string | null;
    url?: string | null;
    error?: string | null;
  }>;
  recent_jobs?: Array<{
    id: string;
    type: string;
    status: string;
    created_at: string | null;
    completed_at: string | null;
    completed_pages?: number;
    total_pages?: number;
    url?: string | null;
    error?: string | null;
  }>;
  activity_timeline?: Array<{
    date: string;
    jobs: number;
    failed: number;
    pages: number;
  }>;
  data_query_timeline?: Array<{
    date: string;
    total: number;
    success: number;
    failed: number;
    success_rate: number;
    fail_rate: number;
    avg_time_taken: number | null;
  }>;
}

interface UserQuota {
  period?: string;
  operations?: Record<string, { used: number; limit: number }>;
}

interface UserJob {
  id: string;
  type: string;
  status: string;
  config?: Record<string, unknown>;
  completed_pages: number | null;
  total_pages: number | null;
  duration_seconds: number | null;
  error: string | null;
  created_at: string | null;
  started_at: string | null;
  completed_at: string | null;
}

const JOBS_PER_PAGE = 25;

interface UserJobListResponse {
  items?: UserJob[];
  jobs?: UserJob[];
  total?: number;
  total_pages?: number;
}

function getJobUrlFromConfig(config?: Record<string, unknown>): string {
  if (!config) return "-";
  if (typeof config.url === "string") return config.url;
  if (typeof config.query === "string") return config.query;
  if (Array.isArray(config.urls)) {
    if (config.urls.length === 1) return String(config.urls[0]);
    if (config.urls.length > 1) return config.urls.map(String).join(", ");
  }
  return "-";
}

function escapeCSV(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface AdminPlan {
  id: string;
  name: string;
  display_name: string;
  scrape_limit: number;
  crawl_limit: number;
  extract_limit: number;
  search_limit: number;
  map_limit: number;
  monitor_limit: number;
  data_api_limit: number;
}

export default function AdminUserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [user, setUser] = useState<AdminUser | null>(null);
  const [quota, setQuota] = useState<UserQuota | null>(null);
  const [jobsPageItems, setJobsPageItems] = useState<UserJob[]>([]);
  const [jobsTotal, setJobsTotal] = useState(0);
  const [jobsTotalPages, setJobsTotalPages] = useState(1);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Plans
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState("");

  // Quota editing
  const [quotaLimits, setQuotaLimits] = useState<Record<string, number>>({});
  const [savingQuota, setSavingQuota] = useState(false);

  // Credits grant (admin support tool)
  const [creditsAmount, setCreditsAmount] = useState<number>(1000);
  const [creditsReason, setCreditsReason] = useState<string>("");
  const [grantingCredits, setGrantingCredits] = useState(false);

  // Role change
  const [selectedRole, setSelectedRole] = useState("");

  // Activity log pagination
  const [activityPage, setActivityPage] = useState(1);

  const loadJobsPage = useCallback(async (uid: string, page: number) => {
    setJobsLoading(true);
    try {
      const res = await api.getAdminJobs({
        user_id: uid,
        per_page: JOBS_PER_PAGE,
        page,
        sort_by: "created_at",
        sort_order: "desc",
      });
      const data = res as UserJobListResponse;
      setJobsPageItems(data.items ?? data.jobs ?? []);
      setJobsTotal(data.total ?? 0);
      setJobsTotalPages(Math.max(1, data.total_pages ?? 1));
    } catch {
      setJobsPageItems([]);
      setJobsTotal(0);
      setJobsTotalPages(1);
    } finally {
      setJobsLoading(false);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [userRes, quotaRes, plansRes] = await Promise.all([
        api.getAdminUser(userId),
        api.getUserQuota(userId).catch(() => null),
        api.getAdminPlans().catch(() => []),
      ]);

      const raw = userRes as Record<string, unknown>;
      const userData = (raw?.user ?? raw) as AdminUser;
      setUser(userData);
      setSelectedRole(userData?.role ?? "user");
      setSelectedPlan(userData?.plan ?? "free");

      if (Array.isArray(plansRes)) {
        setPlans(plansRes as AdminPlan[]);
      }

      if (quotaRes) {
        const q = quotaRes as UserQuota;
        setQuota(q);
        const ops = q.operations ?? {};
        const limits: Record<string, number> = {};
        for (const op of QUOTA_OPERATIONS) {
          limits[`${op.key}_limit`] = ops[op.key]?.limit ?? DEFAULT_LIMITS[op.key] ?? 0;
        }
        setQuotaLimits(limits);
      }

    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else if (e.status === 404) {
        setError("User not found.");
      } else {
        setError(e.message || "Failed to load user data");
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  useEffect(() => {
    setActivityPage(1);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    loadJobsPage(userId, activityPage);
  }, [userId, activityPage, loadJobsPage]);

  const handleSuspend = async () => {
    if (!confirm("Are you sure you want to suspend this user?")) return;
    setActionLoading(true);
    try {
      await api.suspendUser(userId, "Suspended by admin");
      toast.success("User suspended successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    setActionLoading(true);
    try {
      await api.unsuspendUser(userId);
      toast.success("User unsuspended successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to unsuspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to permanently delete this user? This cannot be undone.")) return;
    setActionLoading(true);
    try {
      await api.deleteUser(userId);
      toast.success("User deleted successfully");
      router.push("/admin/users");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (selectedRole === user?.role) return;
    setActionLoading(true);
    try {
      await api.updateAdminUser(userId, { role: selectedRole });
      toast.success("User role updated successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveQuota = async () => {
    setSavingQuota(true);
    try {
      await api.updateUserQuota(userId, quotaLimits);
      toast.success("Quota updated successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update quota");
    } finally {
      setSavingQuota(false);
    }
  };

  const handleGrantCredits = async () => {
    if (!creditsAmount || creditsAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    if (!creditsReason.trim()) {
      toast.error("Reason is required for the audit log");
      return;
    }
    setGrantingCredits(true);
    try {
      const res = await api.grantUserCredits(userId, creditsAmount, creditsReason.trim());
      toast.success(`Granted ${res.credits_added.toLocaleString()} credits - new balance: ${res.new_balance.toLocaleString()}`);
      setCreditsReason("");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to grant credits");
    } finally {
      setGrantingCredits(false);
    }
  };

  const handlePlanChange = async () => {
    if (selectedPlan === user?.plan) return;
    setActionLoading(true);
    try {
      await api.updateAdminUser(userId, { plan: selectedPlan });
      toast.success("User plan updated successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update plan");
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetQuota = () => {
    // Try to find the current plan's limits, fall back to DEFAULT_LIMITS
    const currentPlanData = plans.find((p) => p.name === (user?.plan || selectedPlan));
    const limits: Record<string, number> = {};
    for (const op of QUOTA_OPERATIONS) {
      if (currentPlanData) {
        const planKey = `${op.key}_limit` as keyof AdminPlan;
        limits[`${op.key}_limit`] = (currentPlanData[planKey] as number) ?? DEFAULT_LIMITS[op.key] ?? 0;
      } else {
        limits[`${op.key}_limit`] = DEFAULT_LIMITS[op.key] ?? 0;
      }
    }
    setQuotaLimits(limits);
  };

  // Activity log: server-paginated for better admin performance
  const activityTotalPages = Math.max(1, jobsTotalPages);
  const paginatedJobs = jobsPageItems;

  const handleExportCSV = () => {
    if (paginatedJobs.length === 0) return;
    const headers = ["Type", "URL / Query", "Status", "Pages", "Duration (s)", "Error", "Created", "Started", "Completed"];
    const rows = paginatedJobs.map((job) => [
      job.type,
      escapeCSV(getJobUrlFromConfig(job.config)),
      job.status,
      job.completed_pages !== null && job.total_pages !== null ? `${job.completed_pages}/${job.total_pages}` : "",
      job.duration_seconds !== null ? String(job.duration_seconds) : "",
      escapeCSV(job.error || ""),
      job.created_at || "",
      job.started_at || "",
      job.completed_at || "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const email = user?.email?.replace(/[^a-zA-Z0-9]/g, "_") ?? "user";
    downloadBlob(csv, `${email}_activity_page_${activityPage}.csv`, "text/csv;charset=utf-8;");
    toast.success(`Exported ${paginatedJobs.length} jobs from page ${activityPage} as CSV`);
  };

  const handleExportJSON = () => {
    if (paginatedJobs.length === 0) return;
    const data = paginatedJobs.map((job) => ({
      id: job.id,
      type: job.type,
      url: getJobUrlFromConfig(job.config),
      status: job.status,
      pages: job.completed_pages !== null && job.total_pages !== null
        ? { completed: job.completed_pages, total: job.total_pages } : null,
      duration_seconds: job.duration_seconds,
      error: job.error,
      created_at: job.created_at,
      started_at: job.started_at,
      completed_at: job.completed_at,
    }));
    const json = JSON.stringify(data, null, 2);
    const email = user?.email?.replace(/[^a-zA-Z0-9]/g, "_") ?? "user";
    downloadBlob(json, `${email}_activity_page_${activityPage}.json`, "application/json");
    toast.success(`Exported ${paginatedJobs.length} jobs from page ${activityPage} as JSON`);
  };

  const handleCopyTable = () => {
    if (paginatedJobs.length === 0) return;
    const headers = "Type\tURL / Query\tStatus\tPages\tDuration\tCreated";
    const rows = paginatedJobs.map((job) => [
      job.type,
      getJobUrlFromConfig(job.config),
      job.status,
      job.completed_pages !== null && job.total_pages !== null ? `${job.completed_pages}/${job.total_pages}` : "-",
      formatDuration(job.duration_seconds),
      job.created_at ? formatDate(job.created_at) : "-",
    ].join("\t"));
    navigator.clipboard.writeText([headers, ...rows].join("\n"));
    toast.success(`Copied ${paginatedJobs.length} jobs from page ${activityPage} to clipboard`);
  };

  // Compute job stats from user data
  const jobStats = user?.job_stats ?? EMPTY_JOB_STATS;
  const jobsByType = jobStats.jobs_by_type;
  const jobsByStatus = jobStats.jobs_by_status;
  const totalJobs = jobStats.total_jobs;
  const completed = jobsByStatus.completed ?? 0;
  const failed = jobsByStatus.failed ?? 0;
  const successRate = completed + failed > 0 ? Math.round((completed / (completed + failed)) * 100 * 10) / 10 : 0;
  const health = user?.health ?? { level: "healthy", reasons: [] as string[] };
  const quotaPressure = user?.quota_pressure ?? {};
  const supportSignals = user?.support_signals ?? {};
  const recentFailurePreview = user?.recent_failures ?? [];
  const recentJobsPreview = user?.recent_jobs ?? [];
  const dataQueryTimeline = user?.data_query_timeline ?? [];

  return (
    <AdminLayout activePage="users">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Back button */}
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-2 text-[13px] font-mono text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Users
        </Link>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
            <p className="text-[13px] font-mono text-muted-foreground">Loading user data...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Content */}
        {user && !loading && (
          <>
            {/* Header */}
            <div className="mb-3">
              <h1 className="text-[28px] font-extrabold tracking-tight font-mono text-foreground">
                {user.email}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getRoleBadgeClasses(user.role)}`}>
                  {user.role}
                </span>
                <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getStatusBadgeClasses(user.status)}`}>
                  {user.status}
                </span>
                <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getPlanBadgeClasses(user.plan)}`}>
                  {user.plan}
                </span>
              </div>
            </div>

            <div className="border border-border bg-card/50 p-6 mb-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-500" />
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="text-[11px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                    Support overview
                  </div>
                  <div className="text-[22px] font-mono font-bold text-foreground">
                    {user.name || "Unnamed account"}
                  </div>
                  <div className="grid gap-2 text-[12px] font-mono text-muted-foreground sm:grid-cols-2">
                    <div>Joined {formatDate(user.created_at)}</div>
                    <div>Last login {user.last_login_at ? formatDate(user.last_login_at) : "never"}</div>
                    <div>Last activity {supportSignals.last_activity_at ? formatDate(supportSignals.last_activity_at) : "never"}</div>
                    <div>PAYG balance {formatCompactNumber(quotaPressure.payg_balance)}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <div className="border border-border/70 bg-background/30 px-4 py-3">
                    <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Health</div>
                    <div className={`mt-2 inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getHealthBadgeClasses(health.level)}`}>
                      {health.level ?? "healthy"}
                    </div>
                  </div>
                  <div className="border border-border/70 bg-background/30 px-4 py-3">
                    <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Quota</div>
                    <div className="mt-2 text-[18px] font-mono font-bold text-foreground tabular-nums">
                      {quotaPressure.unlimited ? "Unlimited" : `${Math.round(quotaPressure.usage_pct ?? 0)}%`}
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                      {quotaPressure.near_limit ? "Needs attention" : "Within threshold"}
                    </div>
                  </div>
                  <div className="border border-border/70 bg-background/30 px-4 py-3">
                    <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">30D Success</div>
                    <div className="mt-2 text-[18px] font-mono font-bold text-foreground tabular-nums">
                      {(supportSignals.recent_success_rate_30d ?? 0).toFixed(1)}%
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                      {formatCompactNumber(supportSignals.recent_failures_30d)} failures
                    </div>
                  </div>
                  <div className="border border-border/70 bg-background/30 px-4 py-3">
                    <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Open Jobs</div>
                    <div className="mt-2 text-[18px] font-mono font-bold text-foreground tabular-nums">
                      {formatCompactNumber(supportSignals.open_jobs)}
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                      {formatCompactNumber(totalJobs)} lifetime jobs
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              {/* Profile Card */}
              <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-emerald-500" />
                <div className="flex items-center gap-2 mb-5">
                  <Users className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Admin Controls</h2>
                </div>
                <div className="mb-5 border border-border/70 bg-background/30 p-4">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                    Account summary
                  </div>
                  <div className="mt-2 text-[15px] font-mono font-bold text-foreground">
                    {user.name || user.email}
                  </div>
                  <div className="mt-1 text-[12px] font-mono text-muted-foreground break-all">
                    {user.email}
                  </div>
                </div>
                <div className="space-y-3 text-sm font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Name</span>
                    <span className="text-foreground">{user.name || "-"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="text-foreground truncate max-w-[200px]" title={user.email}>{user.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Verified</span>
                    <span className="text-foreground">{user.is_verified ? "Yes" : "No"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Last Login</span>
                    <span className="text-foreground">{user.last_login_at ? formatDate(user.last_login_at) : "-"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span className="text-foreground">{formatDate(user.created_at)}</span>
                  </div>
                </div>

                {/* Role change */}
                <div className="mt-5 pt-5 border-t border-border">
                  <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
                    Change Role
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="flex-1 h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      onClick={handleRoleChange}
                      disabled={actionLoading || selectedRole === user.role}
                      className="border border-border px-3 py-1.5 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Plan change */}
                <div className="mt-5 pt-5 border-t border-border">
                  <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
                    Change Plan
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="flex-1 h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    >
                      {plans.length > 0 ? (
                        plans.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.display_name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="free">Free</option>
                          <option value="pro">Pro</option>
                          <option value="enterprise">Enterprise</option>
                        </>
                      )}
                    </select>
                    <button
                      onClick={handlePlanChange}
                      disabled={actionLoading || selectedPlan === user.plan}
                      className="border border-border px-3 py-1.5 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-5 pt-5 border-t border-border space-y-2">
                  {user.status === "active" ? (
                    <button
                      onClick={handleSuspend}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center gap-2 border border-yellow-500/30 text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20 px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all disabled:opacity-50"
                    >
                      {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
                      Suspend User
                    </button>
                  ) : user.status === "suspended" ? (
                    <button
                      onClick={handleUnsuspend}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center gap-2 border border-emerald-500/30 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all disabled:opacity-50"
                    >
                      {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                      Unsuspend User
                    </button>
                  ) : null}
                  <button
                    onClick={handleDelete}
                    disabled={actionLoading}
                    className="w-full flex items-center justify-center gap-2 border border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all disabled:opacity-50"
                  >
                    {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    Delete User
                  </button>
                </div>
              </div>

              {/* Job Stats */}
              <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                <div className="flex items-center gap-2 mb-5">
                  <Briefcase className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Usage & Volume</h2>
                </div>

                <div className="grid gap-4 md:grid-cols-3 mb-6">
                  <div className="border border-border p-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Total Jobs</span>
                    <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground mt-1">
                      {totalJobs.toLocaleString()}
                    </p>
                  </div>
                  <div className="border border-border p-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Success Rate</span>
                    <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground mt-1">
                      {successRate.toFixed(1)}%
                    </p>
                    <div className="mt-1.5 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${Math.min(successRate, 100)}%`,
                          backgroundColor: successRate >= 90 ? PRIMARY_CHART : successRate >= 70 ? "hsl(45, 93%, 58%)" : "hsl(0, 84%, 60%)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="border border-border p-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Pages Scraped</span>
                    <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground mt-1">
                      {(jobStats.total_pages_scraped ?? 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Jobs by type */}
                {Object.keys(jobsByType).length > 0 && (
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-3">By Type</span>
                    <div className="grid gap-2 md:grid-cols-4">
                      {Object.entries(jobsByType).map(([type, count]) => (
                        <div key={type} className="border border-border p-3 flex items-center justify-between">
                          <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getTypeColorClasses(type)}`}>
                            {type}
                          </span>
                          <span className="text-sm font-bold font-mono text-foreground tabular-nums">
                            {(Number(count) || 0).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-red-500" />
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">Health & Quota Triage</h2>
                  </div>
                  <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getHealthBadgeClasses(health.level)}`}>
                    {health.level ?? "healthy"}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
                  <div className="space-y-2 text-sm font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Last Activity</span>
                      <span className="text-foreground">
                        {supportSignals.last_activity_at ? formatDate(supportSignals.last_activity_at) : "-"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Last Failure</span>
                      <span className="text-foreground">
                        {supportSignals.last_failure_at ? formatDate(supportSignals.last_failure_at) : "-"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">30D Success</span>
                      <span className="text-foreground">
                        {(supportSignals.recent_success_rate_30d ?? 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">30D Failures</span>
                      <span className="text-foreground">
                        {(supportSignals.recent_failures_30d ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Open Jobs</span>
                      <span className="text-foreground">
                        {(supportSignals.open_jobs ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="border border-border p-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground mb-2">
                      <span>Quota Pressure</span>
                      <span>{quotaPressure.unlimited ? "Unlimited" : `${Math.round(quotaPressure.usage_pct ?? 0)}%`}</span>
                    </div>
                    {!quotaPressure.unlimited && (
                      <div className="h-2 w-full bg-foreground/[0.06] overflow-hidden mb-3">
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${Math.min(quotaPressure.usage_pct ?? 0, 100)}%`,
                            backgroundColor: (quotaPressure.usage_pct ?? 0) >= 95 ? "hsl(0, 84%, 60%)" : (quotaPressure.usage_pct ?? 0) >= 80 ? "hsl(45, 93%, 58%)" : PRIMARY_CHART,
                          }}
                        />
                      </div>
                    )}
                    <div className="space-y-2 text-sm font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Subscription</span>
                        <span className="text-foreground">
                          {(quotaPressure.subscription_used ?? 0).toLocaleString()} / {quotaPressure.subscription_limit ?? "-"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">PAYG Balance</span>
                        <span className="text-foreground">{(quotaPressure.payg_balance ?? 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {(health.reasons?.length ?? 0) > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground mb-2">Reasons</p>
                    <div className="flex flex-wrap gap-2">
                      {(health.reasons ?? []).map((reason) => (
                        <span key={reason} className="text-[11px] font-mono border border-border px-2 py-1 text-muted-foreground">
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-violet-500" />
                <div className="flex items-center gap-2 mb-5">
                  <Clock className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Recent Support Context</h2>
                </div>
                <p className="mb-4 text-[12px] font-mono text-muted-foreground">
                  Keep the latest failures and recent job shapes together before diving into quota edits or full history.
                </p>
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground mb-3">Recent Failures</p>
                    <div className="space-y-3">
                      {recentFailurePreview.length === 0 ? (
                        <div className="border border-border p-4 text-[13px] font-mono text-muted-foreground">No recent failures</div>
                      ) : recentFailurePreview.map((item) => (
                        <div key={item.id} className="border border-border p-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[11px] font-mono uppercase tracking-wider text-red-400">{item.type}</span>
                            <span className="text-[11px] font-mono text-muted-foreground">
                              {item.created_at ? formatDate(item.created_at) : "-"}
                            </span>
                          </div>
                          <div className="mt-2 text-[12px] font-mono text-foreground break-all">
                            {item.url || "-"}
                          </div>
                          <div className="mt-2 text-[12px] font-mono text-red-300/90">
                            {item.error || "Unknown failure"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground mb-3">Recent Jobs</p>
                    <div className="space-y-3">
                      {recentJobsPreview.length === 0 ? (
                        <div className="border border-border p-4 text-[13px] font-mono text-muted-foreground">No recent jobs</div>
                      ) : recentJobsPreview.map((item) => (
                        <div key={item.id} className="border border-border p-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getTypeColorClasses(item.type)}`}>
                              {item.type}
                            </span>
                            <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getJobStatusClasses(item.status)}`}>
                              {item.status}
                            </span>
                          </div>
                          <div className="mt-2 text-[12px] font-mono text-foreground break-all">
                            {item.url || "-"}
                          </div>
                          <div className="mt-2 text-[11px] font-mono text-muted-foreground">
                            {item.created_at ? formatDate(item.created_at) : "-"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-border bg-card/50 p-6 mb-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-500" />
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-violet-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Daily Data API Success / Failure</h2>
                </div>
                <span className="text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                  Last 14 IST Days
                </span>
              </div>

              {dataQueryTimeline.length === 0 ? (
                <div className="border border-border p-4 text-[13px] font-mono text-muted-foreground">
                  No daily data API activity available yet
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px] font-mono">
                    <thead>
                      <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3 pr-4">Success</th>
                        <th className="py-3 pr-4">Failed</th>
                        <th className="py-3 pr-4">Success %</th>
                        <th className="py-3 pr-4">Fail %</th>
                        <th className="py-3">Avg Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataQueryTimeline
                        .slice()
                        .reverse()
                        .map((entry) => (
                          <tr key={entry.date} className="border-b border-border/70 hover:bg-muted/20 transition-colors">
                            <td className="py-3 pr-4 text-foreground">{entry.date}</td>
                            <td className="py-3 pr-4 text-foreground tabular-nums">{entry.total.toLocaleString()}</td>
                            <td className="py-3 pr-4 text-emerald-400 tabular-nums">{entry.success.toLocaleString()}</td>
                            <td className="py-3 pr-4 text-red-400 tabular-nums">{entry.failed.toLocaleString()}</td>
                            <td className="py-3 pr-4 text-foreground tabular-nums">{entry.success_rate.toFixed(1)}%</td>
                            <td className="py-3 pr-4 text-foreground tabular-nums">{entry.fail_rate.toFixed(1)}%</td>
                            <td className="py-3 text-muted-foreground tabular-nums">
                              {entry.avg_time_taken !== null ? `${entry.avg_time_taken.toFixed(2)}s` : "-"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quota Editor */}
            {quota && (
              <div className="border border-border bg-card/50 p-6 mb-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-pink-500" />
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-amber-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">Usage Quota</h2>
                    <span className="text-xs font-mono text-muted-foreground ml-1">
                      ({quota.period ?? "current"})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleResetQuota}
                      className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset to Plan Defaults
                    </button>
                    <button
                      onClick={handleSaveQuota}
                      disabled={savingQuota}
                      className="flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.15em] font-mono text-emerald-400 hover:bg-emerald-500/20 transition-all disabled:opacity-50"
                    >
                      {savingQuota ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Save Changes
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {QUOTA_OPERATIONS.map((op) => {
                    const opData = quota.operations?.[op.key];
                    const used = opData?.used ?? 0;
                    const limit = quotaLimits[`${op.key}_limit`] ?? opData?.limit ?? DEFAULT_LIMITS[op.key];
                    const unlimited = limit === -1;
                    const pct = unlimited ? 0 : limit > 0 ? (used / limit) * 100 : 0;
                    const Icon = op.icon;

                    return (
                      <div key={op.key} className="border border-border p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium capitalize text-foreground font-mono">{op.label}</span>
                          </div>
                          <span className="text-xs text-muted-foreground font-mono">
                            {used.toLocaleString()} / {unlimited ? "Unlimited" : limit.toLocaleString()}
                          </span>
                        </div>

                        {!unlimited && (
                          <div className="h-2 w-full bg-foreground/[0.06] overflow-hidden mb-3">
                            <div
                              className="h-full transition-all duration-500"
                              style={{
                                width: `${Math.min(pct, 100)}%`,
                                backgroundColor: pct > 90 ? "hsl(0, 84%, 60%)" : pct > 70 ? "hsl(45, 93%, 58%)" : PRIMARY_CHART,
                              }}
                            />
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-mono text-muted-foreground whitespace-nowrap">Limit:</label>
                          <input
                            type="number"
                            value={quotaLimits[`${op.key}_limit`] ?? limit}
                            onChange={(e) =>
                              setQuotaLimits((prev) => ({
                                ...prev,
                                [`${op.key}_limit`]: parseInt(e.target.value) || 0,
                              }))
                            }
                            className="flex-1 h-8 bg-background border border-border px-2 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Grant Free Credits (admin support tool) */}
            <div className="border border-border bg-card/50 p-6 mb-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-cyan-500" />
              <div className="flex items-center gap-2 mb-5">
                <Coins className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Grant Free Credits</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (PAYG balance - never expires)
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-3 items-end">
                <div>
                  <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1.5">
                    Amount (credits)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={creditsAmount}
                    onChange={(e) => setCreditsAmount(parseInt(e.target.value, 10) || 0)}
                    className="w-full h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1.5">
                    Reason (audit trail)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Compensation for downtime on 2026-04-28"
                    value={creditsReason}
                    onChange={(e) => setCreditsReason(e.target.value)}
                    className="w-full h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleGrantCredits}
                  disabled={grantingCredits || !creditsAmount || !creditsReason.trim()}
                  className="flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-[11px] uppercase tracking-[0.15em] font-mono text-emerald-400 hover:bg-emerald-500/20 transition-all disabled:opacity-50"
                >
                  {grantingCredits ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Coins className="h-3.5 w-3.5" />}
                  Grant Credits
                </button>
              </div>
            </div>

            {/* Activity Log */}
            <div className="border border-border bg-card/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-cyan-400" />
                  <span className="text-[16px] font-mono font-bold text-foreground">Activity Log</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {jobsLoading ? "Loading..." : `${jobsTotal.toLocaleString()} total jobs`}
                  </span>
                </div>
                {paginatedJobs.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyTable}
                      className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all"
                      title="Copy all to clipboard"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                    <button
                      onClick={handleExportCSV}
                      className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      CSV
                    </button>
                    <button
                      onClick={handleExportJSON}
                      className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      JSON
                    </button>
                  </div>
                )}
              </div>

              {/* Loading state for jobs */}
              {jobsLoading && paginatedJobs.length === 0 && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground mr-2" />
                  <span className="text-sm font-mono text-muted-foreground">Loading activity...</span>
                </div>
              )}

              {/* Empty state */}
              {!jobsLoading && paginatedJobs.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Briefcase className="h-10 w-10 mb-3 opacity-40" />
                  <p className="text-sm font-mono">No activity yet</p>
                </div>
              )}

              {/* Table */}
              {paginatedJobs.length > 0 && (
                <div className="px-5 pb-5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-[13px] font-mono">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Type</th>
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">URL / Query</th>
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Status</th>
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Pages</th>
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Duration</th>
                          <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedJobs.map((job) => {
                          const url = getJobUrlFromConfig(job.config);
                          return (
                            <tr key={job.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                              <td className="py-3 px-3">
                                <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border whitespace-nowrap ${getTypeColorClasses(job.type)}`}>
                                  {job.type}
                                </span>
                              </td>
                              <td className="py-3 px-3 min-w-[300px]">
                                <span className="text-foreground font-mono break-all text-[12px] leading-relaxed" title={url}>
                                  {url}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border whitespace-nowrap ${getJobStatusClasses(job.status)}`}>
                                  {job.status}
                                </span>
                              </td>
                              <td className="py-3 px-3 tabular-nums text-foreground font-mono whitespace-nowrap">
                                {job.completed_pages !== null && job.total_pages !== null
                                  ? `${job.completed_pages} / ${job.total_pages}`
                                  : "-"}
                              </td>
                              <td className="py-3 px-3 tabular-nums text-foreground font-mono whitespace-nowrap">
                                {formatDuration(job.duration_seconds)}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-muted-foreground font-mono">
                                {job.created_at ? formatDate(job.created_at) : "-"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {activityTotalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                      <span className="text-[12px] font-mono text-muted-foreground">
                        Showing {(activityPage - 1) * JOBS_PER_PAGE + 1}–{Math.min((activityPage - 1) * JOBS_PER_PAGE + paginatedJobs.length, jobsTotal)} of {jobsTotal.toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setActivityPage(1)}
                          disabled={activityPage === 1}
                          className="border border-border px-2.5 py-1 text-[11px] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all disabled:opacity-30"
                        >
                          First
                        </button>
                        <button
                          onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                          disabled={activityPage === 1}
                          className="border border-border p-1 text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all disabled:opacity-30"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="px-3 text-[12px] font-mono text-foreground tabular-nums">
                          {activityPage} / {activityTotalPages}
                        </span>
                        <button
                          onClick={() => setActivityPage((p) => Math.min(activityTotalPages, p + 1))}
                          disabled={activityPage === activityTotalPages}
                          className="border border-border p-1 text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all disabled:opacity-30"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setActivityPage(activityTotalPages)}
                          disabled={activityPage === activityTotalPages}
                          className="border border-border px-2.5 py-1 text-[11px] font-mono text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all disabled:opacity-30"
                        >
                          Last
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
