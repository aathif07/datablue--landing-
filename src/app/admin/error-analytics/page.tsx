"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { AdminLayout } from "@/components/layout/admin-layout";
import {
  api,
  type AdminErrorAnalyticsResponse,
  type AdminErrorBreakdownItem,
} from "@/lib/api";
import {
  AlertTriangle,
  TrendingDown,
  Globe,
  Loader2,
  AlertCircle,
  RefreshCw,
  Activity,
  XCircle,
  BarChart3,
  Flame,
  Layers3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const ErrorTrendChart = dynamic(() => Promise.resolve(ErrorTrendChartInner), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] bg-muted/20 animate-pulse flex items-center justify-center">
      <span className="text-xs text-muted-foreground font-mono">Loading chart...</span>
    </div>
  ),
});

const PERIOD_OPTIONS = [7, 30, 60, 90] as const;
const GRID_STROKE = "hsl(var(--border))";
const AXIS_TICK = "hsl(var(--muted-foreground))";

const OPTIONAL_BREAKDOWN_TITLES: Record<string, string> = {
  error_breakdown: "Error Breakdown",
  failure_breakdown: "Failure Breakdown",
  error_groups: "Error Families",
  error_codes: "Error Codes",
  provider_breakdown: "Provider Breakdown",
  source_breakdown: "Source Breakdown",
  stage_breakdown: "Failure Stages",
  status_breakdown: "Status Breakdown",
};

interface NormalizedBreakdownItem {
  label: string;
  count: number;
  rate: number | null;
  total: number | null;
  lastSeen: string | null;
}

interface BreakdownSection {
  key: string;
  title: string;
  items: NormalizedBreakdownItem[];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getBreakdownLabel(item: AdminErrorBreakdownItem): string {
  return item.label
    ?? item.name
    ?? item.key
    ?? item.value
    ?? item.code
    ?? item.type
    ?? item.category
    ?? item.status
    ?? item.provider
    ?? item.source
    ?? item.stage
    ?? item.reason
    ?? "Unknown";
}

function normalizeBreakdownItems(items: AdminErrorBreakdownItem[]): NormalizedBreakdownItem[] {
  return items
    .map((item) => ({
      label: getBreakdownLabel(item),
      count: item.count ?? item.failed ?? 0,
      rate: item.rate ?? item.error_rate ?? null,
      total: item.total ?? null,
      lastSeen: item.last_seen ?? null,
    }))
    .filter((item) => item.count > 0 || item.rate !== null)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function collectBreakdownSections(data: AdminErrorAnalyticsResponse | null): BreakdownSection[] {
  if (!data) return [];
  return Object.entries(OPTIONAL_BREAKDOWN_TITLES)
    .map(([key, title]) => {
      const rawItems = (data as Record<string, unknown>)[key];
      if (!Array.isArray(rawItems)) return null;
      const items = normalizeBreakdownItems(rawItems as AdminErrorBreakdownItem[]);
      if (items.length === 0) return null;
      return { key, title, items };
    })
    .filter((section): section is BreakdownSection => Boolean(section));
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-border bg-card px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground mb-1 font-mono">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} className="text-sm font-bold font-mono" style={{ color: entry.color }}>
          {entry.name}: {entry.value}{entry.name === "Error Rate" ? "%" : ""}
        </p>
      ))}
    </div>
  );
}

function ErrorTrendChartInner({ data }: { data: { label: string; failed: number; rate: number }[] }) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
        <Activity className="h-10 w-10 mb-3 opacity-40" />
        <p className="text-sm font-mono">No failure data for this period</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="errorRedGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.3} />
            <stop offset="50%" stopColor="#e11d48" stopOpacity={0.15} />
            <stop offset="100%" stopColor="#881337" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
        <XAxis
          dataKey="label"
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
          allowDecimals={false}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
          unit="%"
        />
        <Tooltip content={<ChartTooltip />} />
        <Area
          yAxisId="left"
          type="monotone"
          dataKey="failed"
          name="Failed"
          stroke="#f43f5e"
          strokeWidth={2}
          fill="url(#errorRedGradient)"
          dot={{ fill: "#f43f5e", r: 2 }}
          activeDot={{ r: 5, fill: "#f43f5e" }}
        />
        <Area
          yAxisId="right"
          type="monotone"
          dataKey="rate"
          name="Error Rate"
          stroke="#fb923c"
          strokeWidth={2}
          fill="none"
          dot={{ fill: "#fb923c", r: 2 }}
          activeDot={{ r: 5, fill: "#fb923c" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function ErrorAnalyticsPage() {
  const [data, setData] = useState<AdminErrorAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [days, setDays] = useState<number>(30);

  const loadData = useCallback(async (period: number) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getAdminErrorAnalytics(period);
      setData(response);
    } catch (err: unknown) {
      if (err instanceof Error && "status" in err && (err as { status: number }).status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to load error analytics");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData(days);
  }, [days, loadData]);

  const trendChart = (data?.failure_trend ?? []).map((entry) => ({
    label: formatDate(entry.date),
    failed: entry.failed,
    rate: parseFloat(entry.rate.toFixed(1)),
  }));

  const mostFailingType = data?.error_by_type?.length
    ? data.error_by_type.reduce((current, next) => (current.failed > next.failed ? current : next))
    : null;

  const topErrorDomain = data?.domain_failures?.length
    ? data.domain_failures.reduce((current, next) => (current.failures > next.failures ? current : next))
    : null;

  const maxTypeRate = data?.error_by_type?.length
    ? Math.max(...data.error_by_type.map((item) => item.rate))
    : 1;

  const worstTrendDay = data?.failure_trend?.length
    ? data.failure_trend.reduce((current, next) => (current.failed > next.failed ? current : next))
    : null;

  const latestTrendDay = data?.failure_trend?.length
    ? data.failure_trend[data.failure_trend.length - 1]
    : null;

  const averageFailedPerDay = data?.failure_trend?.length
    ? data.failure_trend.reduce((sum, entry) => sum + entry.failed, 0) / data.failure_trend.length
    : 0;

  const breakdownSections = collectBreakdownSections(data);
  const hottestCountry = data?.failures_by_country?.[0] ?? null;
  const mostImpactedUser = data?.failures_by_user?.[0] ?? null;

  return (
    <AdminLayout activePage="error-analytics">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Error Analytics
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Failure patterns, noisy domains, and breakdowns from the last {days} days
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center">
              {PERIOD_OPTIONS.map((period) => (
                <button
                  key={period}
                  onClick={() => setDays(period)}
                  className={`border border-border px-3 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all ${
                    days === period
                      ? "bg-foreground text-background"
                      : "hover:bg-foreground hover:text-background"
                  } ${period === PERIOD_OPTIONS[0] ? "" : "-ml-px"}`}
                >
                  {period}d
                </button>
              ))}
            </div>
            <button
              onClick={() => void loadData(days)}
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

        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">Failed to load error analytics</p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{error}</p>
            </div>
          </div>
        )}

        {loading && !data && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="border border-border bg-card/50 p-6">
                  <div className="h-4 w-20 bg-muted animate-pulse mb-2" />
                  <div className="h-7 w-16 bg-muted animate-pulse mb-1" />
                  <div className="h-3 w-24 bg-muted animate-pulse" />
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className={`border border-border bg-card/50 p-6 ${index === 0 ? "lg:col-span-2" : ""}`}>
                  <div className="h-[300px] bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {data && (
          <>
            <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500" />
                <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                  Incident focus
                </div>
                <div className="mt-2 text-xl font-bold font-mono text-foreground">
                  {mostImpactedUser?.email ?? "No dominant user"}
                </div>
                <div className="mt-2 text-[12px] font-mono text-muted-foreground">
                  {mostImpactedUser
                    ? `${mostImpactedUser.failed.toLocaleString()} failed out of ${mostImpactedUser.total.toLocaleString()} requests`
                    : "No recent user concentration data"}
                </div>
              </div>
              <div className="border border-border bg-card/50 p-5">
                <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                  Hottest country
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-foreground">
                  {hottestCountry?.country ?? "-"}
                </div>
                <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                  {hottestCountry ? `${hottestCountry.failed.toLocaleString()} failed • ${hottestCountry.rate.toFixed(1)}%` : "No country data"}
                </div>
              </div>
              <div className="border border-border bg-card/50 p-5">
                <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">
                  Impacted users
                </div>
                <div className="mt-2 text-2xl font-bold font-mono text-foreground">
                  {data.impacted_users_count.toLocaleString()}
                </div>
                <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                  {data.affected_domain_count.toLocaleString()} noisy domains in the same window
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Total Failed</span>
                  <div className="h-7 w-7 bg-rose-500/10 grid place-items-center">
                    <XCircle className="h-3.5 w-3.5 text-rose-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {data.total_failed.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  of {data.total_jobs.toLocaleString()} total jobs
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Error Rate</span>
                  <div className="h-7 w-7 bg-red-500/10 grid place-items-center">
                    <TrendingDown className="h-3.5 w-3.5 text-red-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {data.error_rate.toFixed(1)}%
                </p>
                <div className="mt-1.5 h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-500"
                    style={{ width: `${Math.min(data.error_rate, 100)}%` }}
                  />
                </div>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Most Failing Type</span>
                  <div className="h-7 w-7 bg-orange-500/10 grid place-items-center">
                    <AlertTriangle className="h-3.5 w-3.5 text-orange-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground">
                  {mostFailingType?.job_type ?? "N/A"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {mostFailingType ? `${mostFailingType.failed.toLocaleString()} failures` : "No data"}
                </p>
              </div>

              <div className="border border-border bg-card/50 p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Top Error Domain</span>
                  <div className="h-7 w-7 bg-pink-500/10 grid place-items-center">
                    <Globe className="h-3.5 w-3.5 text-pink-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-foreground truncate" title={topErrorDomain?.domain}>
                  {topErrorDomain?.domain ?? "N/A"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {topErrorDomain ? `${topErrorDomain.failures.toLocaleString()} failures` : "No data"}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-8">
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 to-red-500" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Worst Day</span>
                  <Flame className="h-4 w-4 text-rose-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">
                  {worstTrendDay?.failed?.toLocaleString() ?? "0"}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-1">
                  {worstTrendDay ? `${formatDate(worstTrendDay.date)} at ${worstTrendDay.rate.toFixed(1)}%` : "No trend data"}
                </p>
              </div>

              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-500" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Daily Avg</span>
                  <BarChart3 className="h-4 w-4 text-orange-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">
                  {averageFailedPerDay.toFixed(1)}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-1">
                  Average failed jobs per active day
                </p>
              </div>

              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-pink-500" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Latest Day</span>
                  <TrendingDown className="h-4 w-4 text-red-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">
                  {latestTrendDay?.failed?.toLocaleString() ?? "0"}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-1">
                  {latestTrendDay ? `${formatDate(latestTrendDay.date)} at ${latestTrendDay.rate.toFixed(1)}%` : "No recent sample"}
                </p>
              </div>

              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Extra Breakdowns</span>
                  <Layers3 className="h-4 w-4 text-violet-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">
                  {breakdownSections.length.toLocaleString()}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground mt-1">
                  Optional backend breakdown groups detected
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              <div className="lg:col-span-2 border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown className="h-5 w-5 text-rose-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Failure Trend</h2>
                  <span className="text-xs font-mono text-muted-foreground ml-1">(last {days} days)</span>
                </div>
                <ErrorTrendChart data={trendChart} />
              </div>

              <div className="border border-border bg-card/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-pink-500" />
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                  <h2 className="text-lg font-bold text-foreground font-mono">Error by Type</h2>
                </div>
                {(data.error_by_type ?? []).length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
                    <AlertTriangle className="h-10 w-10 mb-3 opacity-40" />
                    <p className="text-sm font-mono">No type data yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.error_by_type.map((item, index) => {
                      const pct = maxTypeRate > 0 ? (item.rate / maxTypeRate) * 100 : 0;
                      return (
                        <div key={item.job_type ?? index}>
                          <div className="flex items-center justify-between mb-1 gap-3">
                            <span className="text-xs font-mono text-foreground truncate max-w-[160px]" title={item.job_type}>
                              {item.job_type}
                            </span>
                            <span className="text-xs font-mono text-muted-foreground tabular-nums whitespace-nowrap">
                              {item.rate.toFixed(1)}% ({item.failed.toLocaleString()}/{item.total.toLocaleString()})
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-foreground/[0.06] overflow-hidden">
                            <div
                              className="h-full transition-all duration-500"
                              style={{
                                width: `${Math.min(pct, 100)}%`,
                                backgroundColor: `hsl(${index * 10}, 70%, 50%)`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {breakdownSections.length > 0 && (
              <div className="grid gap-6 lg:grid-cols-3 mb-8">
                {breakdownSections.map((section) => (
                  <div key={section.key} className="border border-border bg-card/50 p-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-500" />
                    <div className="flex items-center gap-2 mb-4">
                      <Layers3 className="h-5 w-5 text-violet-400" />
                      <h2 className="text-lg font-bold text-foreground font-mono">{section.title}</h2>
                    </div>
                    <div className="space-y-3">
                      {section.items.map((item) => (
                        <div key={`${section.key}-${item.label}`} className="border border-border/50 bg-background/40 px-3 py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[12px] font-mono text-foreground truncate" title={item.label}>
                                {item.label}
                              </p>
                              <p className="text-[11px] font-mono text-muted-foreground mt-1">
                                {item.lastSeen ? `Last seen ${formatDateTime(item.lastSeen)}` : "No timestamp provided"}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[15px] font-mono font-bold text-foreground">
                                {item.count.toLocaleString()}
                              </p>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                {item.rate !== null ? `${item.rate.toFixed(1)}%` : item.total !== null ? `${item.total.toLocaleString()} total` : "events"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(data.top_errors ?? []).length > 0 && (
              <div className="border border-border bg-card/50 relative overflow-hidden mb-8">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-pink-500 to-red-500" />
                <div className="px-5 py-4 border-b border-border">
                  <span className="text-[16px] font-mono font-bold text-foreground">Top Errors</span>
                </div>
                <div className="px-5 pb-5 overflow-x-auto">
                  <table className="w-full text-[13px] font-mono">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Error Message</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Count</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Share</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Last Seen</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Job Types</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.top_errors.map((item, index) => {
                        const share = data.total_failed > 0 ? (item.count / data.total_failed) * 100 : 0;
                        return (
                          <tr key={index} className="border-b border-border hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-3 text-foreground max-w-[420px] truncate" title={item.message}>
                              {item.message}
                            </td>
                            <td className="py-3 px-3 tabular-nums text-rose-400 font-medium">
                              {item.count.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-muted-foreground">
                              {share.toFixed(1)}%
                            </td>
                            <td className="py-3 px-3 text-muted-foreground">
                              {formatDateTime(item.last_seen)}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex flex-wrap gap-1">
                                {item.job_types.map((jobType) => (
                                  <span
                                    key={jobType}
                                    className="text-[11px] uppercase tracking-wider px-2 py-0.5 border border-border bg-muted/30 text-muted-foreground"
                                  >
                                    {jobType}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(data.domain_failures ?? []).length > 0 && (
              <div className="border border-border bg-card/50 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />
                <div className="px-5 py-4 border-b border-border">
                  <span className="text-[16px] font-mono font-bold text-foreground">Domain Failures</span>
                </div>
                <div className="px-5 pb-5 overflow-x-auto">
                  <table className="w-full text-[13px] font-mono">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Domain</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Failures</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Total Jobs</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Share</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground min-w-[200px]">Error Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.domain_failures.map((item, index) => {
                        const share = data.total_failed > 0 ? (item.failures / data.total_failed) * 100 : 0;
                        return (
                          <tr key={index} className="border-b border-border hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-3 text-foreground font-medium max-w-[300px] truncate" title={item.domain}>
                              {item.domain}
                            </td>
                            <td className="py-3 px-3 tabular-nums text-rose-400 font-medium">
                              {item.failures.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 tabular-nums text-muted-foreground">
                              {item.total.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-muted-foreground">
                              {share.toFixed(1)}%
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-foreground/[0.06] overflow-hidden">
                                  <div
                                    className="h-full bg-rose-500 transition-all duration-500"
                                    style={{ width: `${Math.min(item.error_rate, 100)}%` }}
                                  />
                                </div>
                                <span className="text-xs tabular-nums text-muted-foreground w-12 text-right">
                                  {item.error_rate.toFixed(1)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
