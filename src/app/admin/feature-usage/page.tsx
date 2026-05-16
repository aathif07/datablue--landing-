"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  Activity,
  BarChart3,
  Users,
  TrendingUp,
  Zap,
  Loader2,
  RefreshCw,
  AlertCircle,
  Clock,
  PieChart,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────

interface PopularityRow { type: string; count: number; pct_of_total: number }
interface TrendRow { date: string; [k: string]: string | number }
interface FailureRow { type: string; total: number; successful: number; failed: number; success_pct: number; avg_latency_s: number }
interface TimeOfDayRow { hour: number; dow: number; count: number }

type PlanFeatureMap = Record<string, Record<string, number>>;

interface FeatureUsageData {
  window_days: number;
  headline: {
    total_requests: number;
    active_users: number;
    most_used_feature: { type: string; count: number; pct_of_total: number };
    fastest_growing: { type: string; growth_pct: number };
  };
  popularity: PopularityRow[];
  trend: TrendRow[];
  trend_top_types: string[];
  plan_x_feature: PlanFeatureMap;
  plan_x_feature_top_types: string[];
  failure_rate: FailureRow[];
  time_of_day: TimeOfDayRow[];
}

// ─── Constants ─────────────────────────────────────────────────

const PERIOD_OPTIONS = [
  { label: "7d", value: 7 },
  { label: "30d", value: 30 },
  { label: "90d", value: 90 },
];

// Stable, distinct palette used for the dynamic colorFor() hash.
const PALETTE = [
  "#10b981",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
  "#f97316",
  "#8b5cf6",
];

function colorFor(type: string): string {
  if (!type) return "#6b7280";
  if (type === "other") return "#6b7280";
  // Deterministic 32-bit-ish hash so the same type always gets the same color.
  let h = 0;
  for (let i = 0; i < type.length; i++) h = (h * 31 + type.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}

// Generic label formatter — strips the `data:` prefix and title-cases each
// `:`-separated segment so any raw Job.type renders nicely.
//   data:google:search  → "Google Search"
//   data:twitter:search → "Twitter Search"
//   scrape              → "Scrape"
//   other               → "Other"
function labelFor(type: string): string {
  if (!type) return "—";
  if (type === "other") return "Other";
  const clean = type.startsWith("data:") ? type.slice(5) : type;
  return clean
    .split(":")
    .map((p) => (p.length > 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p))
    .join(" ");
}

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatLatency(s: number): string {
  if (s < 1) return `${(s * 1000).toFixed(0)}ms`;
  if (s < 60) return `${s.toFixed(1)}s`;
  return `${(s / 60).toFixed(1)}m`;
}

function formatPct(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

// ─── Charts (lazy via dynamic) ─────────────────────────────────

const PopularityBarChart = dynamic(
  () =>
    Promise.resolve(({ data }: { data: PopularityRow[] }) => {
      const {
        BarChart,
        Bar,
        XAxis,
        YAxis,
        Tooltip,
        ResponsiveContainer,
        CartesianGrid,
        Cell,
      } = require("recharts");
      // Cap at top 15 visually; full data still available in tables below.
      const sorted = [...data].sort((a, b) => b.count - a.count).slice(0, 15);
      return (
        <ResponsiveContainer width="100%" height={Math.max(280, sorted.length * 32)}>
          <BarChart data={sorted} layout="vertical" margin={{ left: 120, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fontFamily: "monospace", fill: "#9ca3af" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="type"
              tick={{ fontSize: 11, fontFamily: "monospace", fill: "#e5e7eb" }}
              tickFormatter={(v: string) => labelFor(v)}
              tickLine={false}
              axisLine={false}
              width={140}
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
              labelFormatter={(label: string) => labelFor(label)}
              formatter={(value: number, _name: string, item: { payload: PopularityRow }) => [
                `${value.toLocaleString()} (${formatPct(item.payload.pct_of_total)})`,
                "Requests",
              ]}
            />
            <Bar dataKey="count" radius={[0, 0, 0, 0]}>
              {sorted.map((row) => (
                <Cell key={row.type} fill={colorFor(row.type)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );
    }),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] bg-muted/20 animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
      </div>
    ),
  }
);

const TrendLineChart = dynamic(
  () =>
    Promise.resolve(
      ({ data, features }: { data: Array<TrendRow & { label: string }>; features: string[] }) => {
        const {
          LineChart,
          Line,
          XAxis,
          YAxis,
          Tooltip,
          ResponsiveContainer,
          CartesianGrid,
          Legend,
        } = require("recharts");
        return (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fontFamily: "monospace", fill: "#9ca3af" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fontFamily: "monospace", fill: "#9ca3af" }}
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
              <Legend
                wrapperStyle={{ fontFamily: "monospace", fontSize: 10 }}
                iconType="plainline"
              />
              {features.map((f) => (
                <Line
                  key={f}
                  type="monotone"
                  dataKey={f}
                  name={labelFor(f)}
                  stroke={colorFor(f)}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );
      }
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[320px] bg-muted/20 animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
      </div>
    ),
  }
);

// ─── Heatmap: Plan x Feature ───────────────────────────────────

function PlanFeatureHeatmap({
  data,
  topTypes,
}: {
  data: PlanFeatureMap;
  topTypes: string[];
}) {
  const plans = Object.keys(data);
  // Use the backend-supplied top types as ordered columns; append "other" if
  // it appears anywhere (and isn't already explicitly listed).
  const seen = new Set<string>(topTypes);
  const hasOther = plans.some(
    (p) => (data[p]?.["other"] ?? 0) > 0,
  );
  const features = [...topTypes];
  if (hasOther && !seen.has("other")) features.push("other");

  let maxCount = 1;
  plans.forEach((p) => {
    features.forEach((f) => {
      const v = data[p]?.[f] ?? 0;
      if (v > maxCount) maxCount = v;
    });
  });

  if (plans.length === 0 || features.length === 0) {
    return <p className="text-sm text-muted-foreground font-mono text-center py-6">No plan x feature data</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full font-mono text-[11px]">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="text-left py-2 px-3 uppercase text-[10px] tracking-wider">Plan</th>
            {features.map((f) => (
              <th key={f} className="text-right py-2 px-2 uppercase text-[10px] tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2" style={{ background: colorFor(f) }} />
                  {labelFor(f)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan} className="border-b border-border/40">
              <td className="py-2 px-3 text-foreground uppercase font-medium">{plan}</td>
              {features.map((f) => {
                const v = data[plan]?.[f] ?? 0;
                const opacity = Math.min(1, v / maxCount);
                const color = colorFor(f);
                return (
                  <td
                    key={f}
                    className="py-2 px-2 text-right tabular-nums text-foreground"
                    style={{
                      backgroundColor: `${color}${Math.round(opacity * 255).toString(16).padStart(2, "0")}`,
                    }}
                    title={`${plan} / ${labelFor(f)}: ${v.toLocaleString()}`}
                  >
                    {v.toLocaleString()}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Failure rate table ────────────────────────────────────────

function FailureTable({ rows }: { rows: FailureRow[] }) {
  if (!rows || rows.length === 0) {
    return <p className="text-sm text-muted-foreground font-mono text-center py-6">No failure data</p>;
  }
  const sorted = [...rows].sort((a, b) => b.total - a.total);
  return (
    <div className="overflow-x-auto">
      <table className="w-full font-mono text-[12px]">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="text-left py-2 px-3 uppercase text-[10px] tracking-wider">Feature</th>
            <th className="text-right py-2 px-3 uppercase text-[10px] tracking-wider">Success %</th>
            <th className="text-right py-2 px-3 uppercase text-[10px] tracking-wider">Avg Latency</th>
            <th className="text-right py-2 px-3 uppercase text-[10px] tracking-wider">Failures</th>
            <th className="text-right py-2 px-3 uppercase text-[10px] tracking-wider">Total</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const pct = r.success_pct;
            let cls = "text-emerald-400";
            if (pct < 0.9) cls = "text-red-400";
            else if (pct < 0.95) cls = "text-amber-400";
            return (
              <tr key={r.type} className="border-b border-border/40 hover:bg-muted/20">
                <td className="py-2 px-3 text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2" style={{ background: colorFor(r.type) }} />
                    {labelFor(r.type)}
                  </span>
                </td>
                <td className={`py-2 px-3 text-right tabular-nums font-medium ${cls}`}>
                  {(pct * 100).toFixed(1)}%
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-muted-foreground">
                  {formatLatency(r.avg_latency_s)}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-foreground">
                  {r.failed.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-muted-foreground">
                  {r.total.toLocaleString()}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Time-of-day heatmap ───────────────────────────────────────

function TimeOfDayHeatmap({ rows }: { rows: TimeOfDayRow[] }) {
  // Build grid [dow][hour]
  const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  let max = 1;
  for (const r of rows) {
    if (r.dow >= 0 && r.dow < 7 && r.hour >= 0 && r.hour < 24) {
      grid[r.dow][r.hour] = r.count;
      if (r.count > max) max = r.count;
    }
  }
  return (
    <div className="overflow-x-auto">
      <table className="font-mono text-[10px] border-separate" style={{ borderSpacing: 2 }}>
        <thead>
          <tr>
            <th className="text-right pr-2 py-1 text-muted-foreground uppercase tracking-wider"></th>
            {Array.from({ length: 24 }).map((_, h) => (
              <th
                key={h}
                className="text-center px-1 py-1 text-muted-foreground tabular-nums w-7"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DOW_LABELS.map((label, dow) => (
            <tr key={label}>
              <td className="text-right pr-2 py-1 text-muted-foreground uppercase tracking-wider">
                {label}
              </td>
              {Array.from({ length: 24 }).map((_, h) => {
                const v = grid[dow][h];
                const intensity = Math.min(1, v / max);
                const bg =
                  v === 0
                    ? "hsl(var(--muted) / 0.15)"
                    : `rgba(16, 185, 129, ${0.15 + intensity * 0.75})`;
                return (
                  <td
                    key={h}
                    className="text-center text-[9px] tabular-nums text-foreground/80"
                    style={{
                      backgroundColor: bg,
                      width: 28,
                      height: 22,
                    }}
                    title={`${label} ${h}:00 — ${v.toLocaleString()} requests`}
                  >
                    {v > 0 && intensity > 0.4 ? v : ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────

export default function FeatureUsagePage() {
  const router = useRouter();
  const [data, setData] = useState<FeatureUsageData | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.getAdminFeatureUsage(days);
      setData(result as FeatureUsageData);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load feature usage data");
      }
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadData();
  }, [router, loadData]);

  // Trend chart features: backend-provided top types + synthetic "other" if any
  // day has non-zero "other" volume.
  const trendFeatures = useMemo(() => {
    if (!data) return [];
    const top = [...(data.trend_top_types ?? [])];
    const hasOther = (data.trend ?? []).some((r) => Number(r["other"] ?? 0) > 0);
    if (hasOther) top.push("other");
    return top;
  }, [data]);

  const trendData = useMemo(
    () => (data?.trend ?? []).map((r) => ({ ...r, label: formatDate(r.date) })),
    [data]
  );

  const headline = data?.headline;

  return (
    <AdminLayout activePage="feature-usage">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Feature Usage
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              What features users actually use — popularity, trends, reliability
            </p>
          </div>
          <div className="flex items-center gap-3">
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
              <p className="text-sm font-medium text-red-400 font-mono">Failed to load feature usage data</p>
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
                  <div className="h-4 w-24 bg-muted animate-pulse mb-2" />
                  <div className="h-7 w-20 bg-muted animate-pulse mb-1" />
                  <div className="h-3 w-28 bg-muted animate-pulse" />
                </div>
              ))}
            </div>
            <div className="border border-border bg-card/50 p-6">
              <div className="h-[300px] bg-muted animate-pulse" />
            </div>
            <div className="border border-border bg-card/50 p-6">
              <div className="h-[320px] bg-muted animate-pulse" />
            </div>
          </div>
        )}

        {data && headline && (
          <>
            {/* ── Section 1: Headline cards ─────────────────────── */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    Total Requests ({days}d)
                  </span>
                  <div className="h-7 w-7 bg-emerald-500/10 grid place-items-center">
                    <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {headline.total_requests.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  Across all features
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    Active Users ({days}d)
                  </span>
                  <div className="h-7 w-7 bg-blue-500/10 grid place-items-center">
                    <Users className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {headline.active_users.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  Used at least one feature
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    Most Used Feature
                  </span>
                  <div className="h-7 w-7 bg-violet-500/10 grid place-items-center">
                    <BarChart3 className="h-3.5 w-3.5 text-violet-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground truncate">
                  {headline.most_used_feature ? labelFor(headline.most_used_feature.type) : "—"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {headline.most_used_feature
                    ? `${headline.most_used_feature.count.toLocaleString()} (${formatPct(headline.most_used_feature.pct_of_total)} of total)`
                    : "No data"}
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    Fastest Growing
                  </span>
                  <div className="h-7 w-7 bg-amber-500/10 grid place-items-center">
                    <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground truncate">
                  {headline.fastest_growing ? labelFor(headline.fastest_growing.type) : "—"}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  {headline.fastest_growing?.growth_pct !== undefined && (
                    <>
                      {headline.fastest_growing.growth_pct >= 0 ? (
                        <ArrowUp className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <ArrowDown className="h-3 w-3 text-red-400" />
                      )}
                      <span
                        className={`text-[11px] font-mono ${
                          headline.fastest_growing.growth_pct >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {headline.fastest_growing.growth_pct >= 0 ? "+" : ""}
                        {(headline.fastest_growing.growth_pct * 100).toFixed(1)}% vs prior period
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── Section 2: Feature popularity bar chart ───────── */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden mb-8">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-cyan-500" />
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Feature Popularity</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (request count, last {days}d)
                </span>
              </div>
              <PopularityBarChart data={data.popularity ?? []} />
              {(data.popularity?.length ?? 0) > 15 && (
                <p className="mt-3 text-[11px] font-mono text-muted-foreground">
                  Showing top 15 of {data.popularity.length} feature types — full list in tables below.
                </p>
              )}
            </div>

            {/* ── Section 4: Trend line chart ───────────────────── */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden mb-8">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-500" />
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-violet-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Usage Trend</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (top 7 features + “other” aggregate, daily, last {days}d)
                </span>
              </div>
              {trendData.length === 0 || trendFeatures.length === 0 ? (
                <p className="text-sm text-muted-foreground font-mono text-center py-10">
                  No trend data
                </p>
              ) : (
                <TrendLineChart data={trendData} features={trendFeatures} />
              )}
            </div>

            {/* ── Section 5: Plan x Feature heatmap ─────────────── */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden mb-8">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-rose-500" />
              <div className="flex items-center gap-2 mb-4">
                <PieChart className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Plan × Feature</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (cell intensity = relative request volume)
                </span>
              </div>
              <PlanFeatureHeatmap
                data={data.plan_x_feature ?? {}}
                topTypes={data.plan_x_feature_top_types ?? []}
              />
            </div>

            {/* ── Section 6: Failure rate ───────────────────────── */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden mb-8">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 to-amber-500" />
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-5 w-5 text-rose-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">Reliability</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (success rate, latency, failures)
                </span>
              </div>
              <FailureTable rows={data.failure_rate ?? []} />
            </div>

            {/* ── Section 7: Time of day heatmap ────────────────── */}
            <div className="border border-border bg-card/50 p-6 relative overflow-hidden mb-8">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-blue-500" />
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-foreground font-mono">When Users Run Jobs</h2>
                <span className="text-xs font-mono text-muted-foreground ml-1">
                  (24h × 7-day heatmap, hover for counts)
                </span>
              </div>
              <TimeOfDayHeatmap rows={data.time_of_day ?? []} />
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
