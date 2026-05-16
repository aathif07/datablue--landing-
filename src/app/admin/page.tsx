"use client";

import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AdminLayout } from "@/components/layout/admin-layout";
import {
  api,
  type AdminErrorAnalyticsResponse,
  type AdminOpsSummaryResponse,
  type AdminStorageSummaryItem,
} from "@/lib/api";
import {
  Users,
  Briefcase,
  TrendingUp,
  CheckCircle,
  FileText,
  Loader2,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Activity,
  Wrench,
  ShieldAlert,
  Flame,
  HardDrive,
  Crown,
  Clock3,
  BarChart3,
  Shield,
} from "lucide-react";

const AdminCharts = dynamic(() => import("@/components/admin/admin-charts"), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] bg-muted/20 animate-pulse flex items-center justify-center">
      <span className="text-xs text-muted-foreground font-mono">Loading charts...</span>
    </div>
  ),
});

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return "Never";
  const time = new Date(dateStr).getTime();
  if (Number.isNaN(time)) return "Unknown";
  const diffMs = Date.now() - time;
  const diffDays = Math.floor(diffMs / 86_400_000);
  if (diffDays <= 0) {
    const diffHours = Math.max(1, Math.floor(diffMs / 3_600_000));
    return `${diffHours}h ago`;
  }
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}mo ago`;
}

function isPaidPlan(plan: string | null | undefined): boolean {
  const normalized = (plan ?? "").trim().toLowerCase();
  if (!normalized) return false;
  return !normalized.includes("free") && !normalized.includes("trial");
}

function formatPlanLabel(plan: string | null | undefined): string {
  if (!plan) return "Unknown";
  return plan.replace(/[._-]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function getSignalTone(value: number, warnAt: number, dangerAt: number): string {
  if (value >= dangerAt) return "text-red-400";
  if (value >= warnAt) return "text-amber-400";
  return "text-emerald-400";
}

const PRIMARY_CHART = "hsl(160, 84%, 45%)";
const ADMIN_OVERVIEW_CACHE_KEY = "admin_overview_snapshot_v1";
const ADMIN_OVERVIEW_CACHE_TTL_MS = 60_000;

interface AdminStats {
  total_users: number;
  new_users_this_week: number;
  new_users_this_month: number;
  jobs_today: number;
  jobs_this_week: number;
  jobs_this_month: number;
  success_rate: number;
  total_pages_scraped: number;
  active_monitors: number;
  active_schedules: number;
  plan_distribution: Array<{ plan: string; count: number }>;
  founder_signals?: {
    window_days: number;
  } | null;
  inactive_paid_user_samples?: InactivePaidUserSummary[];
}

interface TimelineEntry {
  date: string;
  total: number;
}

interface TopUser {
  id: string;
  email: string;
  name: string | null;
  plan: string;
  value: number | string;
}

interface InactivePaidUserSummary {
  id: string;
  email: string;
  plan: string;
  last_active: string | null;
  last_login_at: string | null;
  days_since_last_active: number | null;
  days_since_last_login: number | null;
}

interface AdminDashboardCacheSnapshot {
  cachedAt: number;
  stats: AdminStats | null;
  timeline: TimelineEntry[];
  topUsers: TopUser[];
  topUsersMetric: TopUserMetric;
  failureSignals: AdminErrorAnalyticsResponse | null;
  opsSummary: AdminOpsSummaryResponse | null;
  storageSummary: AdminStorageSummaryItem[];
  inactivePaidUsers: InactivePaidUserSummary[];
  maintenanceMode: boolean;
}

type TopUserMetric =
  | "jobs"
  | "pages"
  | "jobs_30d"
  | "active_days_30d"
  | "last_active";

const TOP_USER_METRICS: Array<{ key: TopUserMetric; label: string; desc: string }> = [
  { key: "jobs", label: "Jobs (all time)", desc: "Total lifetime jobs" },
  { key: "pages", label: "Pages scraped", desc: "Total pages scraped" },
  { key: "jobs_30d", label: "Jobs (30d)", desc: "Jobs in last 30 days" },
  { key: "active_days_30d", label: "Active days (30d)", desc: "Distinct days with activity" },
  { key: "last_active", label: "Last active", desc: "Most recent job timestamp" },
];

function formatTopUserValue(metric: TopUserMetric, value: number | string): string {
  if (metric === "last_active") {
    if (!value) return "-";
    return formatRelativeTime(String(value));
  }
  return Number(value).toLocaleString();
}

let adminOverviewMemoryCache: AdminDashboardCacheSnapshot | null = null;

function readAdminOverviewCache(): AdminDashboardCacheSnapshot | null {
  const now = Date.now();
  if (adminOverviewMemoryCache && now - adminOverviewMemoryCache.cachedAt <= ADMIN_OVERVIEW_CACHE_TTL_MS) {
    return adminOverviewMemoryCache;
  }

  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_OVERVIEW_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminDashboardCacheSnapshot;
    if (!parsed?.cachedAt || now - parsed.cachedAt > ADMIN_OVERVIEW_CACHE_TTL_MS) {
      window.sessionStorage.removeItem(ADMIN_OVERVIEW_CACHE_KEY);
      return null;
    }
    adminOverviewMemoryCache = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writeAdminOverviewCache(snapshot: AdminDashboardCacheSnapshot) {
  adminOverviewMemoryCache = snapshot;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ADMIN_OVERVIEW_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors; memory cache still helps same-tab navigation.
  }
}

function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-border/60 pb-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.22em] font-mono text-muted-foreground">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground font-mono">{title}</h2>
        <p className="mt-2 text-sm font-mono text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [topUsersMetric, setTopUsersMetric] = useState<TopUserMetric>("jobs");
  const [topUsersLoading, setTopUsersLoading] = useState(false);
  const [failureSignals, setFailureSignals] = useState<AdminErrorAnalyticsResponse | null>(null);
  const [opsSummary, setOpsSummary] = useState<AdminOpsSummaryResponse | null>(null);
  const [storageSummary, setStorageSummary] = useState<AdminStorageSummaryItem[]>([]);
  const [inactivePaidUsers, setInactivePaidUsers] = useState<InactivePaidUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceLoading, setMaintenanceLoading] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const hydrateFromCache = useCallback(() => {
    const cached = readAdminOverviewCache();
    if (!cached) return false;
    setStats(cached.stats);
    setTimeline(cached.timeline);
    setTopUsers(cached.topUsers);
    setTopUsersMetric(cached.topUsersMetric);
    setFailureSignals(cached.failureSignals);
    setOpsSummary(cached.opsSummary);
    setStorageSummary(cached.storageSummary);
    setInactivePaidUsers(cached.inactivePaidUsers);
    setMaintenanceMode(cached.maintenanceMode);
    setLoading(false);
    return true;
  }, []);

  const loadTopUsers = useCallback(async (metric: TopUserMetric) => {
    setTopUsersLoading(true);
    try {
      const res = await api.getAdminTopUsers(metric, 10);
      const users = res?.users ?? [];
      setTopUsers(users);
      writeAdminOverviewCache({
        cachedAt: Date.now(),
        stats,
        timeline,
        topUsers: users,
        topUsersMetric: metric,
        failureSignals,
        opsSummary,
        storageSummary,
        inactivePaidUsers,
        maintenanceMode,
      });
    } catch {
      // Keep the previous list visible if this partial refresh fails.
    } finally {
      setTopUsersLoading(false);
    }
  }, [failureSignals, inactivePaidUsers, maintenanceMode, opsSummary, stats, storageSummary, timeline]);

  const loadDashboardData = useCallback(async () => {
    const hasCachedState = !!stats;
    if (!hasCachedState) {
      setLoading(true);
    }
    setError("");
    try {
      const [statsRes, timelineRes, opsRes] = await Promise.all([
        api.getAdminStatsOverview(),
        api.getAdminJobsTimeline(30),
        api.getAdminHealthSummary().catch(() => null),
      ]);

      setStats(statsRes);
      setTimeline(timelineRes?.timeline ?? []);
      setOpsSummary(opsRes);
      setInactivePaidUsers(statsRes?.inactive_paid_user_samples ?? []);
      setLoading(false);

      void api.getAdminSettings()
        .then((settingsRes) => {
          const nextStorageSummary = settingsRes?.storage_summary ?? [];
          setStorageSummary(nextStorageSummary);
          let nextMaintenanceMode = maintenanceMode;
          if (settingsRes?.settings) {
            const allSettings = Object.values(settingsRes.settings).flat() as Array<{ key: string; value: string }>;
            const maintenance = allSettings.find((setting) => setting.key === "maintenance.enabled");
            nextMaintenanceMode = maintenance?.value === "true";
            setMaintenanceMode(nextMaintenanceMode);
          }
          writeAdminOverviewCache({
            cachedAt: Date.now(),
            stats: statsRes,
            timeline: timelineRes?.timeline ?? [],
            topUsers,
            topUsersMetric,
            failureSignals,
            opsSummary: opsRes,
            storageSummary: nextStorageSummary,
            inactivePaidUsers: statsRes?.inactive_paid_user_samples ?? [],
            maintenanceMode: nextMaintenanceMode,
          });
        })
        .catch(() => null);

      void api.getAdminErrorAnalytics(30)
        .then((errorRes) => {
          setFailureSignals(errorRes);
          writeAdminOverviewCache({
            cachedAt: Date.now(),
            stats: statsRes,
            timeline: timelineRes?.timeline ?? [],
            topUsers,
            topUsersMetric,
            failureSignals: errorRes,
            opsSummary: opsRes,
            storageSummary,
            inactivePaidUsers: statsRes?.inactive_paid_user_samples ?? [],
            maintenanceMode,
          });
        })
        .catch(() => null);

      writeAdminOverviewCache({
        cachedAt: Date.now(),
        stats: statsRes,
        timeline: timelineRes?.timeline ?? [],
        topUsers,
        topUsersMetric,
        failureSignals,
        opsSummary: opsRes,
        storageSummary,
        inactivePaidUsers: statsRes?.inactive_paid_user_samples ?? [],
        maintenanceMode,
      });
    } catch (err: unknown) {
      if (err instanceof Error && "status" in err && (err as { status: number }).status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to load admin data");
      }
      setLoading(false);
    }
  }, [failureSignals, maintenanceMode, opsSummary, stats, storageSummary, timeline, topUsers, topUsersMetric]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadDashboardData(), loadTopUsers(topUsersMetric)]);
  }, [loadDashboardData, loadTopUsers, topUsersMetric]);

  const toggleMaintenance = async () => {
    setMaintenanceLoading(true);
    try {
      const res = await api.toggleMaintenanceMode();
      setMaintenanceMode(res.enabled);
    } catch {
      // Ignore toastless toggle errors here; the next refresh will reconcile state.
    } finally {
      setMaintenanceLoading(false);
    }
  };

  useEffect(() => {
    hydrateFromCache();
  }, [hydrateFromCache]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const saved = localStorage.getItem("admin_auto_refresh");
    if (saved === "true") setAutoRefresh(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("admin_auto_refresh", String(autoRefresh));
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        void refreshAll();
      }, 30000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh, refreshAll]);

  useEffect(() => {
    void loadTopUsers(topUsersMetric);
  }, [topUsersMetric, loadTopUsers]);

  const timelineChart = timeline.map((entry) => ({
    label: formatDate(entry.date),
    total: entry.total,
  }));

  const maxJobs = topUsers.length > 0 && topUsersMetric !== "last_active"
    ? Math.max(...topUsers.map((user) => Number(user.value) || 0))
    : 1;

  const paidUsers = (stats?.plan_distribution ?? []).reduce((sum, plan) => (
    isPaidPlan(plan.plan) ? sum + plan.count : sum
  ), 0);
  const paidShare = stats?.total_users ? (paidUsers / stats.total_users) * 100 : 0;

  const expiredStorageRecords = storageSummary.reduce((sum, item) => sum + item.expired_record_count, 0);
  const hottestStorageBucket = [...storageSummary]
    .sort((a, b) => b.expired_record_count - a.expired_record_count)[0];
  const topFailureDomain = failureSignals?.domain_failures?.[0] ?? null;
  const topError = failureSignals?.top_errors?.[0] ?? null;
  const failureHeavyTypes = (failureSignals?.error_by_type ?? []).slice(0, 3);
  const inactivePaidCount = inactivePaidUsers.length;
  const inactiveWindowDays = stats?.founder_signals?.window_days ?? 30;
  const monthlyGrowthShare = stats?.total_users ? (stats.new_users_this_month / stats.total_users) * 100 : 0;
  const primaryOpsAlert = opsSummary?.active_alerts?.[0] ?? null;
  const totalAutomationLoad = stats ? stats.active_monitors + stats.active_schedules : 0;
  const watchlistSummary = [
    {
      label: "Ops status",
      value: (opsSummary?.active_alerts?.length ?? 0).toLocaleString(),
      detail: primaryOpsAlert
        ? `${primaryOpsAlert.title} • ${opsSummary?.queue_backlog_total ?? 0} queued`
        : `24h failure rate ${opsSummary?.recent_failure_rate_24h?.toFixed(1) ?? "0.0"}%`,
      tone: "from-sky-500 to-cyan-500",
      icon: Shield,
    },
    {
      label: "Paid accounts",
      value: paidUsers.toLocaleString(),
      detail: `${paidShare.toFixed(1)}% of total users`,
      tone: "from-cyan-500 to-blue-500",
      icon: BarChart3,
    },
    {
      label: "Growth pulse",
      value: stats?.new_users_this_month.toLocaleString() ?? "0",
      detail: `${monthlyGrowthShare.toFixed(1)}% net expansion this month`,
      tone: "from-emerald-500 to-teal-500",
      icon: TrendingUp,
    },
    {
      label: "Failure pressure",
      value: (failureSignals?.total_failed ?? 0).toLocaleString(),
      detail: `${failureSignals?.error_rate?.toFixed(1) ?? "0.0"}% failed jobs in 30d`,
      tone: "from-rose-500 to-orange-500",
      icon: Flame,
    },
    {
      label: "Storage risk",
      value: expiredStorageRecords.toLocaleString(),
      detail: hottestStorageBucket
        ? `Largest backlog: ${hottestStorageBucket.label}`
        : "No storage backlog summary yet",
      tone: "from-amber-500 to-yellow-500",
      icon: HardDrive,
    },
  ];

  return (
    <AdminLayout activePage="dashboard">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-6 border border-border bg-card/50 p-6 md:p-7 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.12),transparent_38%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_34%),radial-gradient(circle_at_bottom,rgba(244,114,182,0.08),transparent_36%)]" />
          <div className="relative flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] uppercase tracking-[0.22em] font-mono text-cyan-300">Founder cockpit</p>
              <h1 className="mt-3 text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
                Admin Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground font-mono">
                One-screen operating view for growth, reliability, retention risk, and paid-account health.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <div className="border border-border/70 bg-background/60 px-3 py-2 text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">
                  Maintenance
                  <span className={`ml-2 ${maintenanceMode ? "text-amber-400" : "text-emerald-400"}`}>
                    {maintenanceMode ? "Enabled" : "Off"}
                  </span>
                </div>
                <div className="border border-border/70 bg-background/60 px-3 py-2 text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">
                  Auto refresh
                  <span className={`ml-2 ${autoRefresh ? "text-emerald-400" : "text-muted-foreground"}`}>
                    {autoRefresh ? "30s live" : "Manual"}
                  </span>
                </div>
                <div className="border border-border/70 bg-background/60 px-3 py-2 text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">
                  Active watchlist
                  <span className="ml-2 text-foreground">
                    {(opsSummary?.active_alerts?.length ?? 0) + inactivePaidCount + (failureSignals?.top_errors?.length ?? 0)}
                  </span>
                </div>
              </div>
            </div>
            <div className="relative flex flex-wrap items-center gap-2 xl:max-w-sm xl:justify-end">
              <button
                onClick={toggleMaintenance}
                disabled={maintenanceLoading}
                className={`flex items-center gap-2 border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all ${
                  maintenanceMode
                    ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
                title={maintenanceMode ? "Maintenance mode is ON - click to disable" : "Enable maintenance mode"}
              >
                {maintenanceLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wrench className="h-3.5 w-3.5" />}
                {maintenanceMode ? "Maint ON" : "Maint"}
              </button>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-2 border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all ${
                  autoRefresh
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
              >
                <span className={`inline-block h-2 w-2 rounded-full ${autoRefresh ? "bg-emerald-400 animate-pulse" : "bg-muted-foreground/40"}`} />
                Auto
              </button>
              <button
                onClick={() => void refreshAll()}
                disabled={loading}
                className="flex items-center gap-2 border border-border bg-background/60 px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">Failed to load admin data</p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{error}</p>
            </div>
          </div>
        )}

        {loading && !stats && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="border border-border bg-card/50 p-6">
                  <div className="h-4 w-20 bg-muted animate-pulse mb-2" />
                  <div className="h-7 w-16 bg-muted animate-pulse mb-1" />
                  <div className="h-3 w-24 bg-muted animate-pulse" />
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="border border-border bg-card/50 p-6">
                  <div className="h-[260px] bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {stats && (
          <>
            <section className="mb-8">
              <SectionHeader
                eyebrow="Core metrics"
                title="Platform baseline"
                description="High-frequency counters that tell you whether usage, throughput, and scrape output still match expectations."
              />
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div className="border border-border bg-card/50 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Total Users</span>
                    <div className="h-7 w-7 bg-blue-500/10 grid place-items-center">
                      <Users className="h-3.5 w-3.5 text-blue-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                    {stats.total_users.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">Registered accounts</p>
                </div>

                <div className="border border-border bg-card/50 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Jobs Today</span>
                    <div className="h-7 w-7 bg-emerald-400/10 grid place-items-center">
                      <Activity className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                    {stats.jobs_today.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">Created in last 24h</p>
                </div>

                <div className="border border-border bg-card/50 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Jobs This Month</span>
                    <div className="h-7 w-7 bg-violet-500/10 grid place-items-center">
                      <Briefcase className="h-3.5 w-3.5 text-violet-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                    {stats.jobs_this_month.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">Current month volume</p>
                </div>

                <div className="border border-border bg-card/50 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Success Rate</span>
                    <div className="h-7 w-7 bg-emerald-500/10 grid place-items-center">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                    {stats.success_rate.toFixed(1)}%
                  </p>
                  <div className="mt-1.5 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(stats.success_rate, 100)}%`,
                        backgroundColor: stats.success_rate >= 90 ? PRIMARY_CHART : stats.success_rate >= 70 ? "hsl(45, 93%, 58%)" : "hsl(0, 84%, 60%)",
                      }}
                    />
                  </div>
                </div>

                <div className="border border-border bg-card/50 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Pages Scraped</span>
                    <div className="h-7 w-7 bg-cyan-500/10 grid place-items-center">
                      <FileText className="h-3.5 w-3.5 text-cyan-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                    {stats.total_pages_scraped.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">All time, all users</p>
                </div>
              </div>
            </section>

            <section className="mb-8 border border-border bg-card/40 p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.08),transparent_45%)]" />
              <div className="relative">
                <SectionHeader
                  eyebrow="Founder watchlist"
                  title="Signals that need attention first"
                  description="A compact business-and-reliability watchlist so the dashboard reads like a founder operating screen instead of a flat admin report."
                />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                  {watchlistSummary.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="border border-border bg-card/60 p-5 relative overflow-hidden">
                        <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${item.tone}`} />
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">{item.label}</span>
                          <Icon className="h-4 w-4 text-foreground/70" />
                        </div>
                        <p className="text-2xl font-bold font-mono text-foreground">{item.value}</p>
                        <p className="text-[11px] font-mono text-muted-foreground mt-1">{item.detail}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="mb-8">
              <SectionHeader
                eyebrow="Intervention queue"
                title="Where the business is exposed right now"
                description="These are the issues most likely to create churn, support drag, or founder escalation if they remain unattended."
              />
              <div className="grid gap-6 xl:grid-cols-3">
                <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldAlert className="h-5 w-5 text-amber-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">At Risk Now</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Reliability</span>
                        <span className={`text-sm font-mono font-bold ${stats.success_rate < 70 ? "text-red-400" : stats.success_rate < 90 ? "text-amber-400" : "text-emerald-400"}`}>
                          {stats.success_rate.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-[12px] font-mono text-muted-foreground mt-2">
                        30d success rate across platform jobs.
                      </p>
                    </div>
                    <div className="border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Maintenance</span>
                        <span className={`text-sm font-mono font-bold ${maintenanceMode ? "text-amber-400" : "text-emerald-400"}`}>
                          {maintenanceMode ? "Enabled" : "Off"}
                        </span>
                      </div>
                      <p className="text-[12px] font-mono text-muted-foreground mt-2">
                        {maintenanceMode ? "Platform is currently gated for public traffic." : "Traffic is flowing normally."}
                      </p>
                    </div>
                    <div className="border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Retention Backlog</span>
                        <span className={`text-sm font-mono font-bold ${getSignalTone(expiredStorageRecords, 1, 1000)}`}>
                          {expiredStorageRecords.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[12px] font-mono text-muted-foreground mt-2">
                        {hottestStorageBucket
                          ? `${hottestStorageBucket.label} has ${hottestStorageBucket.expired_record_count.toLocaleString()} expired rows.`
                          : "No storage summary available."}
                      </p>
                    </div>
                    <div className="border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Automation Load</span>
                        <span className="text-sm font-mono font-bold text-foreground">
                          {totalAutomationLoad.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[12px] font-mono text-muted-foreground mt-2">
                        {stats.active_monitors} active monitors and {stats.active_schedules} active schedules.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />
                  <div className="flex items-center justify-between mb-4 gap-3">
                    <div className="flex items-center gap-2">
                      <Flame className="h-5 w-5 text-rose-400" />
                      <h2 className="text-lg font-bold text-foreground font-mono">Failure Heavy</h2>
                    </div>
                    <Link
                      href="/admin/error-analytics"
                      className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground hover:text-foreground"
                    >
                      Open analytics
                    </Link>
                  </div>
                  <div className="space-y-3">
                    <div className="border border-border/50 bg-background/40 p-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Top error</p>
                      <p className="text-sm font-mono text-foreground mt-2 line-clamp-2">
                        {topError?.message ?? "No repeated failure signature yet"}
                      </p>
                      <p className="text-[11px] font-mono text-muted-foreground mt-2">
                        {topError ? `${topError.count.toLocaleString()} hits, last seen ${formatDateTime(topError.last_seen)}` : "Waiting for enough failed jobs."}
                      </p>
                    </div>
                    <div className="border border-border/50 bg-background/40 p-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground">Hot domain</p>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <p className="text-sm font-mono text-foreground truncate">{topFailureDomain?.domain ?? "No hotspot"}</p>
                        <span className="text-sm font-mono font-bold text-rose-400">
                          {topFailureDomain ? `${topFailureDomain.error_rate.toFixed(1)}%` : "-"}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground mt-2">
                        {topFailureDomain
                          ? `${topFailureDomain.failures.toLocaleString()} failures from ${topFailureDomain.total.toLocaleString()} jobs.`
                          : "Domain failure data is not available yet."}
                      </p>
                    </div>
                    <div className="space-y-2">
                      {failureHeavyTypes.length === 0 ? (
                        <p className="text-[12px] font-mono text-muted-foreground">No job-type breakdown available.</p>
                      ) : (
                        failureHeavyTypes.map((item) => (
                          <div key={item.job_type} className="border border-border/50 bg-background/40 px-3 py-2">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[12px] font-mono text-foreground">{item.job_type}</span>
                              <span className="text-[12px] font-mono text-rose-400">
                                {item.failed.toLocaleString()} failed
                              </span>
                            </div>
                            <p className="text-[11px] font-mono text-muted-foreground mt-1">
                              {item.rate.toFixed(1)}% failure rate
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
                  <div className="flex items-center gap-2 mb-4">
                    <Crown className="h-5 w-5 text-violet-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">Inactive Paid</h2>
                  </div>
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-2xl font-bold font-mono text-foreground">{inactivePaidCount.toLocaleString()}</p>
                      <p className="text-[11px] font-mono text-muted-foreground">
                        Active paid accounts idle for {inactiveWindowDays}+ days
                      </p>
                    </div>
                    <Link
                      href="/admin/users"
                      className="text-[11px] uppercase tracking-[0.16em] font-mono text-muted-foreground hover:text-foreground"
                    >
                      Review users
                    </Link>
                  </div>
                  {inactivePaidUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-[220px] text-muted-foreground">
                      <Clock3 className="h-10 w-10 mb-3 opacity-40" />
                      <p className="text-sm font-mono">No stale paid accounts found</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {inactivePaidUsers.map((user) => {
                        const inactiveDays = user.days_since_last_active ?? user.days_since_last_login;
                        return (
                          <Link
                            key={user.id}
                            href={`/admin/users/${user.id}`}
                            className="block border border-border/50 bg-background/40 px-3 py-3 hover:bg-foreground/[0.04] transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[12px] font-mono text-foreground truncate">{user.email}</p>
                                <p className="text-[11px] font-mono text-muted-foreground mt-1">
                                  {formatPlanLabel(user.plan)} plan
                                </p>
                              </div>
                              <span className="text-[11px] font-mono text-violet-300 whitespace-nowrap">
                                {inactiveDays === null ? "Never logged in" : `${inactiveDays}d idle`}
                              </span>
                            </div>
                            <p className="text-[11px] font-mono text-muted-foreground mt-2">
                              Last active {formatRelativeTime(user.last_active)}{user.last_login_at ? `, last login ${formatRelativeTime(user.last_login_at)}` : ""}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="mb-8">
              <SectionHeader
                eyebrow="Momentum"
                title="Throughput and account concentration"
                description="Check whether demand is accelerating, which customers are driving usage, and whether the current mix looks healthy."
              />
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-cyan-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">Jobs Per Day</h2>
                    <span className="text-xs font-mono text-muted-foreground ml-1">(last 30 days)</span>
                  </div>
                  <AdminCharts data={timelineChart} />
                </div>

                <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 to-pink-500" />
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-violet-400" />
                      <h2 className="text-lg font-bold text-foreground font-mono">Top Users</h2>
                    </div>
                    <select
                      value={topUsersMetric}
                      onChange={(event) => setTopUsersMetric(event.target.value as TopUserMetric)}
                      disabled={topUsersLoading}
                      className="bg-background border border-border text-xs font-mono px-2 py-1 text-foreground focus:outline-none focus:border-violet-400/60"
                      title="Rank users by"
                    >
                      {TOP_USER_METRICS.map((metric) => (
                        <option key={metric.key} value={metric.key}>{metric.label}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground mb-4">
                    {TOP_USER_METRICS.find((metric) => metric.key === topUsersMetric)?.desc}
                  </p>
                  {topUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
                      <Users className="h-10 w-10 mb-3 opacity-40" />
                      <p className="text-sm font-mono">No user data yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {topUsers.slice(0, 8).map((user, index) => {
                        const isTimestamp = topUsersMetric === "last_active";
                        const numericValue = isTimestamp ? 0 : (Number(user.value) || 0);
                        const width = !isTimestamp && maxJobs > 0 ? (numericValue / maxJobs) * 100 : (isTimestamp ? 100 - index * 10 : 0);
                        return (
                          <Link
                            key={user.id ?? index}
                            href={`/admin/users/${user.id}`}
                            className="block group rounded-sm -mx-2 px-2 py-1 hover:bg-foreground/[0.04] transition-colors"
                            title={`View details for ${user.email}`}
                          >
                            <div className="flex items-center justify-between mb-1 gap-3">
                              <div className="min-w-0">
                                <span className="text-xs font-mono text-foreground truncate block max-w-[160px] group-hover:text-violet-300" title={user.email}>
                                  {user.email}
                                </span>
                                <span className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                  {formatPlanLabel(user.plan)}
                                </span>
                              </div>
                              <span className="text-xs font-mono text-muted-foreground tabular-nums whitespace-nowrap">
                                {formatTopUserValue(topUsersMetric, user.value)}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                              <div
                                className="h-full transition-all duration-500"
                                style={{
                                  width: `${Math.min(width, 100)}%`,
                                  backgroundColor: `hsl(${270 - index * 15}, 65%, 55%)`,
                                }}
                              />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {stats.plan_distribution.length > 0 && (
              <section className="mb-8">
                <SectionHeader
                  eyebrow="Account mix"
                  title="Plan distribution"
                  description="Snapshot of how accounts are distributed across tiers, useful for spotting skew between free growth and paid conversion."
                />
                <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-orange-500" />
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-amber-400" />
                    <h2 className="text-lg font-bold text-foreground font-mono">Plan Distribution</h2>
                    <span className="text-xs font-mono text-muted-foreground ml-1">({stats.total_users} total users)</span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {stats.plan_distribution.map((plan) => {
                      const pct = stats.total_users > 0 ? ((plan.count / stats.total_users) * 100).toFixed(1) : "0";
                      return (
                        <div key={plan.plan} className="border border-border/40 bg-background/50 p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{plan.plan}</span>
                            <span className="text-xs font-mono text-muted-foreground">{pct}%</span>
                          </div>
                          <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                            {plan.count.toLocaleString()}
                          </p>
                          <div className="mt-2 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                            <div
                              className="h-full bg-amber-500 transition-all duration-500"
                              style={{ width: `${Math.min(parseFloat(pct), 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            <section>
              <SectionHeader
                eyebrow="Command deck"
                title="Jump into the operating surfaces"
                description="Use these entry points when a watchlist signal needs deeper user review, workload inspection, failure analysis, or settings intervention."
              />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Link href="/admin/users">
                  <div className="border border-border bg-card/50 p-6 hover:bg-muted/50 transition-all duration-150 cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-blue-500/10 grid place-items-center">
                          <Users className="h-[18px] w-[18px] text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground font-mono">View All Users</p>
                          <p className="text-xs text-muted-foreground font-mono">Review paid, inactive, and growing cohorts</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                </Link>
                <Link href="/admin/jobs">
                  <div className="border border-border bg-card/50 p-6 hover:bg-muted/50 transition-all duration-150 cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-emerald-500/10 grid place-items-center">
                          <Briefcase className="h-[18px] w-[18px] text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground font-mono">View All Jobs</p>
                          <p className="text-xs text-muted-foreground font-mono">Inspect volume spikes and stuck workloads</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                </Link>
                <Link href="/admin/error-analytics">
                  <div className="border border-border bg-card/50 p-6 hover:bg-muted/50 transition-all duration-150 cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-rose-500/10 grid place-items-center">
                          <Flame className="h-[18px] w-[18px] text-rose-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground font-mono">Error Analytics</p>
                          <p className="text-xs text-muted-foreground font-mono">Break down failures by domain, type, and cause</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                </Link>
                <Link href="/admin/settings">
                  <div className="border border-border bg-card/50 p-6 hover:bg-muted/50 transition-all duration-150 cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-amber-500/10 grid place-items-center">
                          <HardDrive className="h-[18px] w-[18px] text-amber-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground font-mono">Settings + Storage</p>
                          <p className="text-xs text-muted-foreground font-mono">Check retention windows and cleanup backlog</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
