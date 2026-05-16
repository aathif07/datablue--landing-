"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  Users,
  AlertTriangle,
  Loader2,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  CreditCard,
  BarChart3,
  Calendar,
} from "lucide-react";

const RevenueTimelineChart = dynamic(
  () => import("@/components/admin/revenue-charts").then((m) => m.RevenueTimelineChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[280px] bg-muted/20 animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
      </div>
    ),
  }
);

const PlanBreakdownChart = dynamic(
  () => import("@/components/admin/revenue-charts").then((m) => m.PlanBreakdownChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[280px] bg-muted/20 animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
      </div>
    ),
  }
);

function formatPaise(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format((paise || 0) / 100);
}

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

const STATUS_COLORS: Record<string, string> = {
  active: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  cancelled: "text-red-400 border-red-500/30 bg-red-500/10",
  past_due: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  trialing: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  paused: "text-muted-foreground border-border bg-muted/20",
};

interface RevenueOverview {
  total_revenue: number;
  mrr: number;
  arr: number;
  total_subscriptions: number;
  active_subscribers: number;
  new_this_month: number;
  churn_rate: number;
  churned_this_month: number;
  currency: string;
  plan_breakdown: Array<{ plan_name: string; mrr: number; subscribers: number }>;
}

interface TimelinePoint {
  date: string;
  revenue: number;
  new_subscribers: number;
  churned: number;
}

interface RevenueMetrics {
  total_subscriptions: number;
  active: number;
  cancelled: number;
  past_due: number;
  trialing: number;
  average_revenue_per_user: number;
  lifetime_value: number;
  conversion_rate: number;
  trial_conversion_rate: number;
}

interface SubscriptionItem {
  id: string;
  user_email: string;
  user_name?: string;
  plan_name: string;
  status: string;
  amount: number;
  currency: string;
  billing_cycle?: string;
  created_at: string;
  current_period_end?: string;
}

export default function RevenueAnalyticsPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<RevenueOverview | null>(null);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [metrics, setMetrics] = useState<RevenueMetrics | null>(null);
  const [recentSubs, setRecentSubs] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [days, setDays] = useState(90);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ov, tl, mt, subs] = await Promise.all([
        api.getRevenueOverview(),
        api.getRevenueTimeline(days, startDate || undefined, endDate || undefined),
        api.getRevenueMetrics(),
        api.getAdminSubscriptions({ page: 1, limit: 10 }),
      ]);
      setOverview(ov);
      setTimeline(Array.isArray(tl) ? tl : []);
      setMetrics(mt);
      setRecentSubs(subs?.items ?? []);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load revenue data");
      }
    } finally {
      setLoading(false);
    }
  }, [days, startDate, endDate]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  const timelineChart = timeline.map((d) => ({
    ...d,
    label: formatDate(d.date),
  }));

  return (
    <AdminLayout activePage="revenue">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Revenue Analytics
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              MRR, subscriptions, and payment metrics
            </p>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </button>
        </div>

        {/* Date Range Picker */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">Range:</span>
          </div>
          {[
            { label: "30D", value: 30 },
            { label: "90D", value: 90 },
            { label: "180D", value: 180 },
            { label: "1Y", value: 365 },
          ].map((preset) => (
            <button
              key={preset.value}
              onClick={() => { setDays(preset.value); setStartDate(""); setEndDate(""); }}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-mono border transition-all ${
                !startDate && days === preset.value
                  ? "border-foreground/40 bg-foreground/10 text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {preset.label}
            </button>
          ))}
          <div className="flex items-center gap-2 ml-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-background border border-border px-2 py-1.5 text-[11px] font-mono text-foreground"
            />
            <span className="text-muted-foreground text-xs">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-background border border-border px-2 py-1.5 text-[11px] font-mono text-foreground"
            />
            {(startDate || endDate) && (
              <button
                onClick={() => { setStartDate(""); setEndDate(""); }}
                className="text-[10px] text-muted-foreground hover:text-foreground font-mono underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">Failed to load revenue data</p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{error}</p>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !overview && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="border border-border bg-card/50 p-6">
                  <div className="h-4 w-20 bg-muted animate-pulse mb-2" />
                  <div className="h-7 w-16 bg-muted animate-pulse mb-1" />
                  <div className="h-3 w-24 bg-muted animate-pulse" />
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="border border-border bg-card/50 p-6">
                  <div className="h-[300px] bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {overview && (
          <>
            {/* Stat Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">MRR</span>
                  <div className="h-7 w-7 bg-emerald-500/10 grid place-items-center">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {formatPaise(overview.mrr)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  ARR: {formatPaise(overview.arr)}
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Active Subscribers</span>
                  <div className="h-7 w-7 bg-blue-500/10 grid place-items-center">
                    <Users className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {(overview.active_subscribers ?? 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  +{overview.new_this_month ?? 0} this month
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Churn Rate</span>
                  <div className="h-7 w-7 bg-amber-500/10 grid place-items-center">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {(overview.churn_rate ?? 0).toFixed(1)}%
                </p>
                <div className="mt-1.5 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${Math.min(overview.churn_rate ?? 0, 100)}%`,
                      backgroundColor: (overview.churn_rate ?? 0) <= 5 ? "hsl(160, 84%, 45%)" : (overview.churn_rate ?? 0) <= 15 ? "hsl(45, 93%, 58%)" : "hsl(0, 84%, 60%)",
                    }}
                  />
                </div>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Churned This Month</span>
                  <div className="h-7 w-7 bg-red-500/10 grid place-items-center">
                    <TrendingUp className="h-3.5 w-3.5 text-red-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {(overview.churned_this_month ?? 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">Cancelled subscriptions</p>
              </div>
            </div>

            {/* Subscription Metrics Bar */}
            {metrics && (
              <div className="grid gap-4 md:grid-cols-5 mb-8">
                {[
                  { label: "Total", value: metrics.total_subscriptions, color: "text-foreground" },
                  { label: "Active", value: metrics.active, color: "text-emerald-400" },
                  { label: "Cancelled", value: metrics.cancelled, color: "text-red-400" },
                  { label: "Past Due", value: metrics.past_due, color: "text-amber-400" },
                  { label: "Trialing", value: metrics.trialing, color: "text-blue-400" },
                ].map((m) => (
                  <div key={m.label} className="border border-border/40 bg-background/50 p-4 text-center">
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1">{m.label}</p>
                    <p className={`text-xl font-bold tabular-nums font-mono ${m.color}`}>{(m.value ?? 0).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Revenue Timeline</h2>
                  <span className="text-xs font-mono text-muted-foreground ml-1">
                    ({startDate && endDate ? `${startDate} - ${endDate}` : `last ${days} days`})
                  </span>
                </div>
                <RevenueTimelineChart data={timelineChart} />
              </div>

              <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 to-amber-500" />
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="h-5 w-5 text-violet-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">MRR by Plan</h2>
                </div>
                <PlanBreakdownChart data={overview.plan_breakdown ?? []} />
              </div>
            </div>

            {/* Plan Breakdown Cards */}
            {overview.plan_breakdown && overview.plan_breakdown.length > 0 && (
              <div className="border border-border bg-card/50 p-6 mb-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-orange-500" />
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-amber-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Plan Revenue Breakdown</h2>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {overview.plan_breakdown.map((p) => {
                    const pctMrr = overview.mrr > 0 ? ((p.mrr / overview.mrr) * 100).toFixed(1) : "0";
                    return (
                      <div key={p.plan_name} className="border border-border/40 bg-background/50 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{p.plan_name}</span>
                          <span className="text-xs font-mono text-muted-foreground">{pctMrr}%</span>
                        </div>
                        <p className="text-xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                          {formatPaise(p.mrr)}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                          {p.subscribers} subscriber{p.subscribers !== 1 ? "s" : ""}
                        </p>
                        <div className="mt-2 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                          <div
                            className="h-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${Math.min(parseFloat(pctMrr), 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent Subscriptions */}
            <div className="border border-border bg-card/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-blue-500" />
              <div className="flex items-center justify-between p-6 pb-3">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Recent Subscriptions</h2>
                </div>
                <Link
                  href="/admin/subscriptions"
                  className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground transition-colors font-mono"
                >
                  View All <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-t border-border/40">
                      <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-6 py-3">User</th>
                      <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Plan</th>
                      <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Status</th>
                      <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Cycle</th>
                      <th className="text-left text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono px-4 py-3">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSubs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-muted-foreground font-mono text-sm">
                          No subscriptions yet
                        </td>
                      </tr>
                    ) : (
                      recentSubs.map((sub) => (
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
                          <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{sub.billing_cycle || "-"}</td>
                          <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{sub.created_at ? formatDateTime(sub.created_at) : "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
