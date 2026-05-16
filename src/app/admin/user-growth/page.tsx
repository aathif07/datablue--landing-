"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  Users,
  TrendingUp,
  UserPlus,
  Activity,
  Loader2,
  RefreshCw,
  AlertCircle,
  ArrowUp,
} from "lucide-react";

const SignupsChart = dynamic(
  () =>
    Promise.resolve(
      ({
        data,
      }: {
        data: Array<{ date: string; count: number; cumulative: number }>;
      }) => {
        const {
          ComposedChart,
          Area,
          Line,
          XAxis,
          YAxis,
          Tooltip,
          ResponsiveContainer,
          CartesianGrid,
        } = require("recharts");

        return (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={data}>
              <defs>
                <linearGradient id="signupFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                opacity={0.3}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fontFamily: "monospace", fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 10, fontFamily: "monospace", fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 10, fontFamily: "monospace", fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 0,
                  fontFamily: "monospace",
                  fontSize: 11,
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="count"
                name="Daily Signups"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#signupFill)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumulative"
                name="Cumulative"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        );
      }
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] bg-muted/20 animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
      </div>
    ),
  }
);

interface UserGrowthData {
  total_users: number;
  new_users_period: number;
  growth_rate: number;
  daily_signups: Array<{ date: string; count: number; cumulative: number }>;
  plan_distribution: Array<{ plan: string; count: number; percentage: number }>;
  conversion_funnel: {
    registered: number;
    has_api_key: number;
    has_job: number;
    active_30d: number;
  };
}

const PERIOD_OPTIONS = [
  { label: "30d", value: 30 },
  { label: "60d", value: 60 },
  { label: "90d", value: 90 },
  { label: "180d", value: 180 },
  { label: "365d", value: 365 },
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function UserGrowthPage() {
  const router = useRouter();
  const [data, setData] = useState<UserGrowthData | null>(null);
  const [days, setDays] = useState(90);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.getAdminUserGrowth(days);
      setData(result);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load user growth data");
      }
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  const chartData = (data?.daily_signups ?? []).map((d) => ({
    ...d,
    label: formatDate(d.date),
  }));

  const funnel = data?.conversion_funnel;
  const funnelSteps = funnel
    ? [
        { label: "Registered", value: funnel.registered, color: "bg-blue-500" },
        { label: "Has API Key", value: funnel.has_api_key, color: "bg-cyan-500" },
        { label: "Has Job", value: funnel.has_job, color: "bg-emerald-500" },
        { label: "Active 30d", value: funnel.active_30d, color: "bg-violet-500" },
      ]
    : [];

  return (
    <AdminLayout activePage="user-growth">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              User Growth
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Signups, plan distribution, and conversion funnel
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Period selector */}
            <div className="flex border border-border">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDays(opt.value)}
                  className={`px-3 py-2 text-[11px] uppercase tracking-[0.15em] font-mono transition-all ${
                    days === opt.value
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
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
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">Failed to load user growth data</p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{error}</p>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !data && (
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
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 border border-border bg-card/50 p-6">
                <div className="h-[300px] bg-muted animate-pulse" />
              </div>
              <div className="border border-border bg-card/50 p-6">
                <div className="h-[300px] bg-muted animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {data && (
          <>
            {/* Stat Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Total Users</span>
                  <div className="h-7 w-7 bg-blue-500/10 grid place-items-center">
                    <Users className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {data.total_users.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  All registered accounts
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">New Users ({days}d)</span>
                  <div className="h-7 w-7 bg-emerald-500/10 grid place-items-center">
                    <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {data.new_users_period.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  Signups in selected period
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Growth Rate</span>
                  <div className="h-7 w-7 bg-cyan-500/10 grid place-items-center">
                    <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {data.growth_rate.toFixed(1)}%
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <ArrowUp className="h-3 w-3 text-emerald-400" />
                  <span className="text-[11px] text-emerald-400 font-mono">
                    vs previous {days}d
                  </span>
                </div>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Active (30d)</span>
                  <div className="h-7 w-7 bg-violet-500/10 grid place-items-center">
                    <Activity className="h-3.5 w-3.5 text-violet-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {(data.conversion_funnel.active_30d ?? 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {data.total_users > 0
                    ? ((data.conversion_funnel.active_30d / data.total_users) * 100).toFixed(1)
                    : "0"}
                  % of total users
                </p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              {/* Daily Signups Chart */}
              <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500" />
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Daily Signups</h2>
                  <span className="text-xs font-mono text-muted-foreground ml-1">(last {days} days)</span>
                </div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-4 bg-emerald-500 opacity-60" />
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Signups</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-[2px] w-4 bg-blue-500 border-dashed" style={{ borderTop: "2px dashed #3b82f6", height: 0 }} />
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Cumulative</span>
                  </div>
                </div>
                <SignupsChart data={chartData} />
              </div>

              {/* Plan Distribution */}
              <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 to-amber-500" />
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-violet-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Plan Distribution</h2>
                </div>
                <div className="space-y-4">
                  {(data.plan_distribution ?? []).length === 0 ? (
                    <p className="text-sm text-muted-foreground font-mono text-center py-10">No plan data</p>
                  ) : (
                    data.plan_distribution.map((plan) => (
                      <div key={plan.plan}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[13px] font-mono text-foreground">{plan.plan}</span>
                          <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                            {plan.count.toLocaleString()} ({plan.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-foreground/[0.06] overflow-hidden">
                          <div
                            className="h-full transition-all duration-500 bg-gradient-to-r from-violet-500 to-cyan-500"
                            style={{ width: `${Math.min(plan.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Conversion Funnel */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500" />
              <div className="flex items-center gap-2 mb-6">
                <Activity className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Conversion Funnel</h2>
              </div>
              {funnelSteps.length > 0 && (
                <div className="space-y-3">
                  {funnelSteps.map((step, i) => {
                    const maxVal = funnelSteps[0].value || 1;
                    const pct = maxVal > 0 ? (step.value / maxVal) * 100 : 0;
                    const dropOff =
                      i > 0 && funnelSteps[i - 1].value > 0
                        ? ((funnelSteps[i - 1].value - step.value) / funnelSteps[i - 1].value) * 100
                        : 0;

                    return (
                      <div key={step.label}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-mono text-foreground font-medium">
                              {step.label}
                            </span>
                            {i > 0 && dropOff > 0 && (
                              <span className="text-[10px] font-mono text-red-400">
                                -{dropOff.toFixed(1)}% drop
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-mono tabular-nums text-foreground font-bold">
                              {step.value.toLocaleString()}
                            </span>
                            <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                              {pct.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="h-8 w-full bg-foreground/[0.04] overflow-hidden relative">
                          <div
                            className={`h-full ${step.color} opacity-80 transition-all duration-700 flex items-center justify-end pr-2`}
                            style={{ width: `${Math.max(pct, 2)}%` }}
                          >
                            {pct > 15 && (
                              <span className="text-[10px] font-mono text-white/80 font-medium">
                                {pct.toFixed(0)}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
