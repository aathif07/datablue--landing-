"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Users,
  Search,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Ban,
  CheckCircle,
  Trash2,
  Eye,
  Download,
  Copy,
  FileJson,
  LogIn,
  Crown,
  Mail,
  Activity,
  CreditCard,
  FileText,
  Clock,
  ArrowRight,
  Flame,
} from "lucide-react";

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  status: string;
  plan: string;
  job_count: number;
  last_login_at: string | null;
  created_at: string;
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
    total_remaining?: number | null;
  };
  support_signals?: {
    last_activity_at?: string | null;
    recent_jobs_30d?: number;
    recent_failures_30d?: number;
    recent_success_rate_30d?: number;
  };
}

const ROLE_FILTERS = [
  { value: "", label: "All Roles" },
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

const STATUS_FILTERS = [
  { value: "", label: "All Statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "banned", label: "Banned" },
];

const FALLBACK_PLAN_FILTERS = [
  { value: "", label: "All Plans" },
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
];

function getRoleBadgeClasses(role: string): string {
  switch (role) {
    case "admin":
      return "bg-primary/20 text-primary border-primary/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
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

function getHealthDotClasses(level?: string): string {
  switch (level) {
    case "critical":
      return "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]";
    case "warning":
      return "bg-yellow-500 shadow-[0_0_6px_rgba(234,179,8,0.6)]";
    default:
      return "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]";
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
  // Hash-based color fallback for custom plan names
  let hash = 0;
  for (let i = 0; i < plan.length; i++) {
    hash = ((hash << 5) - hash + plan.charCodeAt(i)) | 0;
  }
  return HASH_PLAN_COLORS[Math.abs(hash) % HASH_PLAN_COLORS.length];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function avatarColorFor(seed: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  const palette = [
    { bg: "bg-teal-500/20 border-teal-500/40", fg: "text-teal-300" },
    { bg: "bg-indigo-500/20 border-indigo-500/40", fg: "text-indigo-300" },
    { bg: "bg-rose-500/20 border-rose-500/40", fg: "text-rose-300" },
    { bg: "bg-amber-500/20 border-amber-500/40", fg: "text-amber-300" },
    { bg: "bg-emerald-500/20 border-emerald-500/40", fg: "text-emerald-300" },
    { bg: "bg-cyan-500/20 border-cyan-500/40", fg: "text-cyan-300" },
    { bg: "bg-pink-500/20 border-pink-500/40", fg: "text-pink-300" },
    { bg: "bg-violet-500/20 border-violet-500/40", fg: "text-violet-300" },
    { bg: "bg-blue-500/20 border-blue-500/40", fg: "text-blue-300" },
    { bg: "bg-orange-500/20 border-orange-500/40", fg: "text-orange-300" },
  ];
  return palette[Math.abs(hash) % palette.length];
}

function statusDotClasses(status: string): string {
  switch (status) {
    case "active":
      return "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]";
    case "suspended":
      return "bg-yellow-500 shadow-[0_0_6px_rgba(234,179,8,0.6)]";
    case "banned":
    case "deleted":
      return "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]";
    default:
      return "bg-muted-foreground/50";
  }
}

function statusLabel(status: string): string {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function quotaSummary(user: AdminUser): string {
  const quota = user.quota_pressure;
  if (!quota) return "No quota data";
  if (quota.unlimited) return "Unlimited";
  const payg = Number(quota.payg_balance ?? 0);
  const suffix = payg > 0 ? ` · PAYG ${payg.toLocaleString()}` : "";
  if (quota.near_limit) return `Near limit ${Math.round(quota.usage_pct ?? 0)}%${suffix}`;
  if (typeof quota.usage_pct === "number") return `${Math.round(quota.usage_pct)}% used${suffix}`;
  if (typeof quota.total_remaining === "number") return `${quota.total_remaining.toLocaleString()} left${suffix}`;
  if (payg > 0) return `PAYG ${payg.toLocaleString()}`;
  return "Stable";
}

function relativeTimeShort(iso: string | null | undefined): string {
  if (!iso) return "never";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "never";
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "yesterday";
  if (diffDay < 7) return `${diffDay}d ago`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)}w ago`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)}mo ago`;
  return `${Math.floor(diffDay / 365)}y ago`;
}

function activeWithinDays(iso: string | null | undefined, days: number): boolean {
  if (!iso) return false;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return Date.now() - then < days * 24 * 60 * 60 * 1000;
}

interface SpotlightFeature { type: string; count: number; pct_of_user: number }
interface SpotlightDay { date: string; count: number }
interface SpotlightData {
  window_days: number;
  user: { id: string; email: string; name: string | null; plan: string; created_at: string | null };
  stats: {
    total_requests: number;
    credits_used: number;
    successful: number;
    failed: number;
    success_rate: number;
    total_pages: number;
    last_active: string | null;
  };
  top_features: SpotlightFeature[];
  daily_activity: SpotlightDay[];
}

function formatRelativeFromNow(iso: string | null): string {
  if (!iso) return "never";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "never";
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? "" : "s"} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? "" : "s"} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? "" : "s"} ago`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo} month${diffMo === 1 ? "" : "s"} ago`;
  const diffYr = Math.floor(diffMo / 12);
  return `${diffYr} year${diffYr === 1 ? "" : "s"} ago`;
}

function FEATURE_LABEL(t: string): string {
  if (!t) return "(unknown)";
  const map: Record<string, string> = {
    "data:google:search": "Google Search",
    "data:youtube:search": "YouTube Search",
    "data:reddit:search": "Reddit Search",
    "data:instagram:search": "Instagram Search",
    "data:telegram:search": "Telegram Search",
    scrape: "Scrape",
    crawl: "Crawl",
    search: "Search",
    map: "Map",
    extract: "Extract",
  };
  return map[t] ?? t;
}

function Sparkline({ data }: { data: SpotlightDay[] }) {
  if (!data || data.length === 0) return null;
  const w = 600;
  const h = 60;
  const pad = 2;
  const max = Math.max(1, ...data.map((d) => d.count));
  const stepX = (w - pad * 2) / Math.max(1, data.length - 1);
  const points = data
    .map((d, i) => {
      const x = pad + i * stepX;
      const y = pad + (h - pad * 2) * (1 - d.count / max);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const areaPoints = `${pad},${h - pad} ${points} ${(w - pad).toFixed(1)},${h - pad}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[60px]" preserveAspectRatio="none">
      <defs>
        <linearGradient id="spotlight-spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgb(168, 85, 247)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="rgb(168, 85, 247)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill="url(#spotlight-spark)" />
      <polyline
        fill="none"
        stroke="rgb(168, 85, 247)"
        strokeWidth="1.5"
        points={points}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function TopUserSpotlight() {
  const [data, setData] = useState<SpotlightData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .getAdminTopUserSpotlight(30)
      .then((res) => {
        if (!alive) return;
        if (res && res.user) setData(res as SpotlightData);
        else setFailed(true);
      })
      .catch(() => { if (alive) setFailed(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  if (failed) return null;

  if (loading) {
    return (
      <div className="border border-border bg-card/50 relative overflow-hidden mb-6 animate-pulse">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 via-violet-500 to-pink-500" />
        <div className="px-5 py-6 h-[220px]" />
      </div>
    );
  }

  if (!data) return null;

  const { user, stats, top_features, daily_activity } = data;
  const totalForBars = Math.max(1, ...top_features.map((f) => f.count));
  const successPct = (stats.success_rate * 100).toFixed(1);

  return (
    <Link
      href={`/admin/users/${user.id}`}
      className="block border border-border bg-card/50 relative overflow-hidden mb-6 hover:border-foreground/30 transition-all group"
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 via-violet-500 to-pink-500" />
      <div className="px-5 py-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-400" />
            <span className="text-[12px] uppercase tracking-[0.2em] font-mono text-muted-foreground">
              Top User · last {data.window_days} days
            </span>
          </div>
          <span className="flex items-center gap-1 text-[12px] uppercase tracking-[0.15em] font-mono text-muted-foreground group-hover:text-foreground transition-colors">
            View profile <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-foreground font-mono text-[16px] font-bold truncate">
              <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="truncate" title={user.email}>{user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-[13px] font-mono text-muted-foreground">
              <span className="truncate">{user.name || "(no name)"}</span>
              <span className="text-muted-foreground/50">·</span>
              <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getPlanBadgeClasses(user.plan)}`}>
                {user.plan}
              </span>
            </div>
            <div className="text-[12px] font-mono text-muted-foreground">
              Joined {user.created_at ? formatDate(user.created_at) : "-"}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] font-mono text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              Last active: <span className="text-foreground/80">{formatRelativeFromNow(stats.last_active)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="border border-border/60 bg-background/30 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-1">
                <Activity className="h-3 w-3" /> Requests
              </div>
              <div className="text-foreground font-mono font-bold text-[18px] tabular-nums">
                {stats.total_requests.toLocaleString()}
              </div>
            </div>
            <div className="border border-border/60 bg-background/30 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-1">
                <CreditCard className="h-3 w-3" /> Credits
              </div>
              <div className="text-foreground font-mono font-bold text-[18px] tabular-nums">
                {stats.credits_used.toLocaleString()}
              </div>
            </div>
            <div className="border border-border/60 bg-background/30 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-1">
                <CheckCircle className="h-3 w-3" /> Success
              </div>
              <div className="text-foreground font-mono font-bold text-[18px] tabular-nums">
                {successPct}%
              </div>
            </div>
            <div className="border border-border/60 bg-background/30 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-1">
                <FileText className="h-3 w-3" /> Pages
              </div>
              <div className="text-foreground font-mono font-bold text-[18px] tabular-nums">
                {stats.total_pages.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {top_features.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border/60">
            <div className="text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-2">
              Top features
            </div>
            <div className="space-y-1.5">
              {top_features.map((f) => {
                const pct = Math.max(0, Math.min(100, (f.count / totalForBars) * 100));
                return (
                  <div key={f.type} className="flex items-center gap-3 text-[12px] font-mono">
                    <div className="flex-1 relative h-5 bg-muted/30 border border-border/40 overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-500/60 to-pink-500/60"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="absolute inset-0 flex items-center px-2 text-foreground/90 truncate">
                        {FEATURE_LABEL(f.type)}
                      </div>
                    </div>
                    <div className="w-32 text-right text-muted-foreground tabular-nums shrink-0">
                      {f.count.toLocaleString()} ({(f.pct_of_user * 100).toFixed(0)}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {daily_activity.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border/60">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground">
                Daily activity (last {daily_activity.length} days)
              </div>
              <div className="text-[10px] font-mono text-muted-foreground/70 tabular-nums">
                peak: {Math.max(0, ...daily_activity.map((d) => d.count)).toLocaleString()}
              </div>
            </div>
            <Sparkline data={daily_activity} />
          </div>
        )}
      </div>
    </Link>
  );
}

interface MostActiveUser {
  id: string;
  email: string;
  name: string | null;
  plan: string;
  created_at: string | null;
  is_active: boolean;
  is_suspended: boolean;
  status: string;
  stats_30d: {
    requests: number;
    successful: number;
    failed: number;
    success_rate: number;
    pages: number;
    last_active: string | null;
    top_feature: string;
  };
  credits_used_curr_month: number;
}

interface MostActiveResponse {
  window_days: number;
  total_count: number;
  limit: number;
  offset: number;
  users: MostActiveUser[];
}

const MOST_ACTIVE_PAGE_SIZE = 10;

function MostActiveAccounts() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<MostActiveResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);

  const offset = (page - 1) * MOST_ACTIVE_PAGE_SIZE;
  const totalPages = useMemo(() => {
    if (!data || data.total_count <= 0) return 1;
    return Math.max(1, Math.ceil(data.total_count / MOST_ACTIVE_PAGE_SIZE));
  }, [data]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErrored(false);
    api
      .getAdminMostActiveUsers(30, MOST_ACTIVE_PAGE_SIZE, offset)
      .then((res) => {
        if (!alive) return;
        setData(res as MostActiveResponse);
      })
      .catch(() => {
        if (alive) setErrored(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [offset]);

  if (errored && !data) return null;

  return (
    <div className="border border-border bg-card/50 relative overflow-hidden mb-6">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-500 to-violet-500" />
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-emerald-400" />
          <span className="text-[12px] uppercase tracking-[0.2em] font-mono text-muted-foreground">
            Most Active Accounts
          </span>
          <span className="text-[11px] font-mono text-muted-foreground/70">
            · last 30 days
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-mono text-muted-foreground tabular-nums">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="inline-flex items-center justify-center h-7 w-7 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors disabled:opacity-30 disabled:hover:text-muted-foreground disabled:hover:border-border"
              title="Previous page"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="inline-flex items-center justify-center h-7 w-7 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors disabled:opacity-30 disabled:hover:text-muted-foreground disabled:hover:border-border"
              title="Next page"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-3">
        {loading && !data ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[78px] border border-border/40 bg-muted/10 animate-pulse" />
            ))}
          </div>
        ) : !data || data.users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Activity className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-[13px] font-mono text-muted-foreground">
              No active users in the last 30 days
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.users.map((user) => {
              const initial = (user.email?.[0] || "?").toUpperCase();
              const color = avatarColorFor(user.email || user.id);
              const successPct = (user.stats_30d.success_rate * 100).toFixed(1);
              return (
                <Link
                  key={user.id}
                  href={`/admin/users/${user.id}`}
                  className="block border border-border/50 bg-background/30 hover:border-foreground/30 hover:bg-background/50 transition-all"
                >
                  <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center gap-3">
                    <div className="flex items-center gap-3 min-w-0 lg:w-[320px]">
                      <div className={`shrink-0 h-10 w-10 border ${color.bg} ${color.fg} flex items-center justify-center font-mono font-bold text-[13px]`}>
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="truncate text-foreground font-mono font-medium" title={user.email}>
                            {user.email}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getPlanBadgeClasses(user.plan)}`}>
                            {user.plan}
                          </span>
                        </div>
                        <div className="text-[12px] font-mono text-muted-foreground truncate">
                          {user.name || "(no name)"} · last active {relativeTimeShort(user.stats_30d.last_active)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:flex-1">
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground mb-1">Requests</div>
                        <div className="text-foreground font-mono font-bold tabular-nums">
                          {user.stats_30d.requests.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground mb-1">Success</div>
                        <div className="text-foreground font-mono font-bold tabular-nums">
                          {successPct}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground mb-1">Credits</div>
                        <div className="text-foreground font-mono font-bold tabular-nums">
                          {user.credits_used_curr_month.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground mb-1">Top feature</div>
                        <div className="text-foreground font-mono font-bold truncate" title={FEATURE_LABEL(user.stats_30d.top_feature)}>
                          {FEATURE_LABEL(user.stats_30d.top_feature)}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [planFilters, setPlanFilters] = useState(FALLBACK_PLAN_FILTERS);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // Action states
  const [suspendConfirm, setSuspendConfirm] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState("");
  const [bulkPlan, setBulkPlan] = useState("");
  const [bulkRole, setBulkRole] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);

  const PER_PAGE = 20;

  useEffect(() => {
    // Load plans for filter dropdown
    api.getAdminPlans().then((plans: any[]) => {
      if (Array.isArray(plans) && plans.length > 0) {
        setPlanFilters([
          { value: "", label: "All Plans" },
          ...plans.map((p) => ({ value: p.name, label: p.display_name || p.name })),
        ]);
      }
    }).catch(() => {});
  }, [router]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminUsers({
        page,
        per_page: PER_PAGE,
        search: searchQuery || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        plan: planFilter || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setUsers(res.items ?? res.users ?? []);
      setTotalPages(res.total_pages ?? (Math.ceil((res.total ?? 0) / PER_PAGE) || 1));
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load users");
      }
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, roleFilter, statusFilter, planFilter, sortBy, sortOrder]);

  useEffect(() => {
      loadUsers();

  }, [loadUsers]);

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

  const handleSuspend = async (userId: string) => {
    if (suspendConfirm !== userId) {
      setSuspendConfirm(userId);
      setDeleteConfirm(null);
      return;
    }
    setActionLoading(userId);
    try {
      await api.suspendUser(userId, "Suspended by admin");
      invalidateProfile();
      invalidateHistory();
      toast.success("User suspended successfully");
      setSuspendConfirm(null);
      loadUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to suspend user");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnsuspend = async (userId: string) => {
    setActionLoading(userId);
    try {
      await api.unsuspendUser(userId);
      invalidateProfile();
      invalidateHistory();
      toast.success("User unsuspended successfully");
      loadUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to unsuspend user");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId: string) => {
    if (actionLoading === userId) return;
    if (deleteConfirm !== userId) {
      setDeleteConfirm(userId);
      setSuspendConfirm(null);
      return;
    }
    setDeleteConfirm(null);
    setActionLoading(userId);
    try {
      await api.deleteUser(userId);
      invalidateProfile();
      invalidateHistory();
      toast.success("User deleted successfully");
      loadUsers();
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e?.status === 404) {
        toast.success("User already deleted");
        loadUsers();
      } else {
        toast.error(e?.message || "Failed to delete user");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleImpersonate = async (userId: string, email: string) => {
    if (!confirm(`Impersonate ${email}? You'll be logged in as this user.`)) return;
    setActionLoading(userId);
    try {
      const res = await api.adminImpersonateUser(userId);
      sessionStorage.setItem("wh_impersonate_token", res.token);
      // Navigate away — don't update any state after this
      window.location.replace("/overview");
      return; // skip finally
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to impersonate user");
      setActionLoading(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === users.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(users.map((u) => u.id)));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const payload: { user_ids: string[]; action: string; reason?: string; plan?: string; role?: string } = {
        user_ids: Array.from(selectedIds),
        action: bulkAction,
      };
      if (bulkAction === "suspend") payload.reason = "Bulk action by admin";
      if (bulkAction === "change_plan" && bulkPlan) payload.plan = bulkPlan;
      if (bulkAction === "change_role" && bulkRole) payload.role = bulkRole;

      const res = await api.adminBulkUserAction(payload);
      invalidateProfile();
      invalidateHistory();
      toast.success(`Bulk ${bulkAction}: ${res.succeeded} succeeded, ${res.failed} failed`);
      setSelectedIds(new Set());
      setBulkAction("");
      loadUsers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Bulk action failed";
      toast.error(message);
    } finally {
      setBulkLoading(false);
    }
  };

  const [exportLoading, setExportLoading] = useState(false);

  const fetchExportData = async (): Promise<AdminUser[]> => {
    const res = await api.getAdminUsersAll({
      search: searchQuery || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
      plan: planFilter || undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
    });
    return res.items ?? [];
  };

  const handleCopyClipboard = async () => {
    setExportLoading(true);
    try {
      const data = await fetchExportData();
      const lines = data.map((u) =>
        [u.email, u.name || "", u.role, u.status, u.plan, u.job_count, u.created_at].join("\t")
      );
      const text = "Email\tName\tRole\tStatus\tPlan\tJobs\tCreated\n" + lines.join("\n");
      await navigator.clipboard.writeText(text);
      toast.success(`Copied ${data.length} users to clipboard`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Copy failed");
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportCSV = async () => {
    setExportLoading(true);
    try {
      const data = await fetchExportData();
      const header = "Email,Name,Role,Status,Plan,Jobs,Created";
      const rows = data.map((u) =>
        [
          `"${u.email}"`,
          `"${(u.name || "").replace(/"/g, '""')}"`,
          u.role,
          u.status,
          u.plan,
          u.job_count,
          u.created_at,
        ].join(",")
      );
      const csv = header + "\n" + rows.join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users-export-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${data.length} users as CSV`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportJSON = async () => {
    setExportLoading(true);
    try {
      const data = await fetchExportData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${data.length} users as JSON`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExportLoading(false);
    }
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) return <ArrowUpDown className="h-3 w-3 ml-1 text-muted-foreground" />;
    return sortOrder === "asc"
      ? <ArrowUp className="h-3 w-3 ml-1 text-foreground" />
      : <ArrowDown className="h-3 w-3 ml-1 text-foreground" />;
  };

  const activeCount = users.filter((user) => user.status === "active").length;
  const warningCount = users.filter((user) => user.health?.level === "warning").length;
  const criticalCount = users.filter((user) => user.health?.level === "critical").length;
  const nearLimitCount = users.filter((user) => user.quota_pressure?.near_limit).length;
  const supportHotCount = users.filter(
    (user) => (user.support_signals?.recent_failures_30d ?? 0) > 0
  ).length;
  const activeFilterCount = [searchQuery, roleFilter, statusFilter, planFilter].filter(Boolean).length;

  return (
    <AdminLayout activePage="users">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
              User Management
            </h1>
            <p className="text-muted-foreground font-mono text-[14px] mt-1">
              View and manage all registered users
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyClipboard}
              disabled={exportLoading}
              className="flex items-center gap-2 border border-border px-3 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all disabled:opacity-50"
              title="Copy to clipboard"
            >
              {exportLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Copy className="h-3.5 w-3.5" />}
              Copy
            </button>
            <button
              onClick={handleExportCSV}
              disabled={exportLoading}
              className="flex items-center gap-2 border border-border px-3 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all disabled:opacity-50"
              title="Export as CSV"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              onClick={handleExportJSON}
              disabled={exportLoading}
              className="flex items-center gap-2 border border-border px-3 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all disabled:opacity-50"
              title="Export as JSON"
            >
              <FileJson className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>

        <TopUserSpotlight />

        <MostActiveAccounts />

        {/* Filters */}
        <div className="border border-border bg-card/50 p-5 mb-6 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 text-[11px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                Queue visibility
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="border border-border/70 bg-background/30 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Active</div>
                  <div className="mt-1 text-[18px] font-mono font-bold text-foreground tabular-nums">
                    {activeCount.toLocaleString()}
                  </div>
                </div>
                <div className="border border-border/70 bg-background/30 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Warning</div>
                  <div className="mt-1 text-[18px] font-mono font-bold text-yellow-400 tabular-nums">
                    {warningCount.toLocaleString()}
                  </div>
                </div>
                <div className="border border-border/70 bg-background/30 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Critical</div>
                  <div className="mt-1 text-[18px] font-mono font-bold text-red-400 tabular-nums">
                    {criticalCount.toLocaleString()}
                  </div>
                </div>
                <div className="border border-border/70 bg-background/30 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Near Limit</div>
                  <div className="mt-1 text-[18px] font-mono font-bold text-amber-400 tabular-nums">
                    {nearLimitCount.toLocaleString()}
                  </div>
                </div>
                <div className="border border-border/70 bg-background/30 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Needs Support</div>
                  <div className="mt-1 text-[18px] font-mono font-bold text-cyan-300 tabular-nums">
                    {supportHotCount.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
            <div className="min-w-[220px] border border-border/70 bg-background/30 px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                Current view
              </div>
              <div className="mt-2 text-[13px] font-mono text-foreground">
                {loading ? "Loading users..." : `${users.length.toLocaleString()} shown of ${total.toLocaleString()} total`}
              </div>
              <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                {activeFilterCount > 0
                  ? `${activeFilterCount} active filter${activeFilterCount === 1 ? "" : "s"}`
                  : "No filters applied"}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search by email or name..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="h-10 w-full bg-transparent border border-border pl-9 pr-3 text-[14px] font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/30"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {ROLE_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {STATUS_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
            <select
              value={planFilter}
              onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}
              className="h-10 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
            >
              {planFilters.map((f) => (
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

        {/* Error */}
        {error && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Users Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Users</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} total user{total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Bulk Action Bar */}
          {selectedIds.size > 0 && (
            <div className="px-5 py-3 border-b border-border bg-muted/30 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <span className="text-[13px] font-mono text-foreground font-medium">
                {selectedIds.size} selected
              </span>
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
              >
                <option value="">Select action...</option>
                <option value="suspend">Suspend</option>
                <option value="unsuspend">Unsuspend</option>
                <option value="delete">Delete</option>
                <option value="change_plan">Change Plan</option>
                <option value="change_role">Change Role</option>
              </select>
              {bulkAction === "change_plan" && (
                <select
                  value={bulkPlan}
                  onChange={(e) => setBulkPlan(e.target.value)}
                  className="h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                >
                  <option value="">Select plan...</option>
                  {planFilters.filter((f) => f.value).map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              )}
              {bulkAction === "change_role" && (
                <select
                  value={bulkRole}
                  onChange={(e) => setBulkRole(e.target.value)}
                  className="h-9 bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                >
                  <option value="">Select role...</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              )}
              <button
                onClick={handleBulkAction}
                disabled={!bulkAction || bulkLoading || (bulkAction === "change_plan" && !bulkPlan) || (bulkAction === "change_role" && !bulkRole)}
                className="border border-border px-4 py-1.5 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all disabled:opacity-30 flex items-center gap-2"
              >
                {bulkLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                Apply
              </button>
              <button
                onClick={() => { setSelectedIds(new Set()); setBulkAction(""); }}
                className="text-[12px] font-mono text-muted-foreground hover:text-foreground transition-colors uppercase tracking-[0.15em]"
              >
                Clear
              </button>
            </div>
          )}

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No users found</p>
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
                        <th className="py-3 px-3 w-10">
                          <input
                            type="checkbox"
                            checked={selectedIds.size === users.length && users.length > 0}
                            onChange={toggleSelectAll}
                            className="h-4 w-4 accent-foreground cursor-pointer"
                          />
                        </th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("email")}
                        >
                          <span className="flex items-center">User<SortIcon column="email" /></span>
                        </th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Health & Quota</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Support</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Access</th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("job_count")}
                        >
                          <span className="flex items-center">Jobs<SortIcon column="job_count" /></span>
                        </th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Activity</th>
                        <th
                          className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono cursor-pointer hover:text-foreground/60 select-none"
                          onClick={() => handleSort("created_at")}
                        >
                          <span className="flex items-center">Joined<SortIcon column="created_at" /></span>
                        </th>
                        <th className="text-right py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="border-b border-border hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-3 w-10">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(user.id)}
                              onChange={() => toggleSelect(user.id)}
                              className="h-4 w-4 accent-foreground cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="space-y-1">
                              <span className="text-foreground font-mono truncate block max-w-[240px]" title={user.email}>
                                {user.email}
                              </span>
                              <div className="text-[11px] font-mono text-muted-foreground">
                                {user.name || "No name"}
                              </div>
                              <div className="text-[11px] font-mono text-muted-foreground">
                                created {formatDate(user.created_at)}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="space-y-1.5">
                              <span
                                className={`inline-flex w-fit items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 border ${getHealthBadgeClasses(user.health?.level)}`}
                                title={(user.health?.reasons ?? []).join(", ")}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${getHealthDotClasses(user.health?.level)}`} />
                                {statusLabel(user.health?.level ?? "healthy")}
                              </span>
                              <div className="text-[11px] font-mono text-foreground">
                                {quotaSummary(user)}
                              </div>
                              <div className="text-[11px] font-mono text-muted-foreground">
                                {(user.health?.reasons ?? []).slice(0, 1).join(" ") || "No active issues"}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="space-y-1 text-[11px] font-mono">
                              <div className="text-foreground">
                                {(user.support_signals?.recent_success_rate_30d ?? 0).toFixed(1)}% success
                              </div>
                              <div className="text-muted-foreground">
                                {(user.support_signals?.recent_jobs_30d ?? 0).toLocaleString()} jobs
                                {" · "}
                                {(user.support_signals?.recent_failures_30d ?? 0).toLocaleString()} failed
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap gap-1.5">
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
                              <div className="text-[11px] font-mono text-muted-foreground">
                                {activeWithinDays(user.last_login_at, 30) ? "recent login" : "stale login"}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 tabular-nums text-foreground font-mono">
                            {(user.job_count ?? 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-muted-foreground font-mono align-top">
                            <div>{user.last_login_at ? formatDateFull(user.last_login_at) : "No login"}</div>
                            <div className="text-[11px]">
                              activity {relativeTimeShort(user.support_signals?.last_activity_at)}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-muted-foreground font-mono">
                            {formatDate(user.created_at)}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-violet-400 transition-colors"
                              onClick={() => handleImpersonate(user.id, user.email)}
                              disabled={actionLoading === user.id}
                              title="Login as this user"
                            >
                              <LogIn className="h-4 w-4" />
                            </button>
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-foreground transition-colors"
                              onClick={() => router.push(`/admin/users/${user.id}`)}
                              title="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {user.status === "active" ? (
                              <button
                                className={`inline-flex items-center justify-center h-8 w-8 transition-colors ${
                                  suspendConfirm === user.id
                                    ? "text-yellow-400 bg-yellow-500/10"
                                    : "text-muted-foreground hover:text-yellow-400"
                                }`}
                                onClick={() => handleSuspend(user.id)}
                                disabled={actionLoading === user.id}
                                title={suspendConfirm === user.id ? "Click again to confirm suspend" : "Suspend user"}
                              >
                                {actionLoading === user.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Ban className="h-4 w-4" />
                                )}
                              </button>
                            ) : user.status === "suspended" ? (
                              <button
                                className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-emerald-400 transition-colors"
                                onClick={() => handleUnsuspend(user.id)}
                                disabled={actionLoading === user.id}
                                title="Unsuspend user"
                              >
                                {actionLoading === user.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                              </button>
                            ) : null}
                            <button
                              className={`inline-flex items-center justify-center h-8 w-8 transition-colors ${
                                deleteConfirm === user.id
                                  ? "text-red-400 bg-red-500/10"
                                  : "text-muted-foreground hover:text-red-400"
                              }`}
                              onClick={() => handleDelete(user.id)}
                              disabled={actionLoading === user.id}
                              title={deleteConfirm === user.id ? "Click again to confirm delete" : "Delete user"}
                            >
                              {actionLoading === user.id ? (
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
