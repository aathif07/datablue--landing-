"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import {
  Activity,
  Database,
  Server,
  Globe,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Pause,
  Shield,
  ShieldAlert,
} from "lucide-react";

interface HealthData {
  database: {
    status: string;
    pool_size?: number;
    checked_out?: number;
    checked_in?: number;
    overflow?: number;
    latency_ms?: number;
    error?: string;
  };
  redis: {
    status: string;
    circuit_breaker?: string;
    memory_used?: string;
    connected_clients?: number;
    db0_keys?: number;
    db1_keys?: number;
    db2_keys?: number;
    error?: string;
  };
  browser_pool: {
    initialized: boolean;
    chromium_total?: number;
    chromium_available?: number;
    firefox_total?: number;
    firefox_available?: number;
    active_contexts?: number;
  };
}

interface WorkerData {
  workers: Record<string, {
    status: string;
    active_tasks: number;
    reserved_tasks: number;
    queues: string[];
  }>;
  queue_lengths: Record<string, number>;
  total_workers: number;
  total_active_tasks: number;
}

interface OpsSummary {
  overall_status: "healthy" | "degraded" | "critical";
  maintenance_enabled: boolean;
  active_alerts: Array<{
    severity: "info" | "warn" | "critical";
    code: string;
    title: string;
    message: string;
  }>;
  queue_backlog_total: number;
  recent_failures_24h: number;
  recent_failure_rate_24h: number;
  browser_pool_mode: string;
  online_workers: number;
  total_workers: number;
}

function StatusDot({ status }: { status: "ok" | "warn" | "error" }) {
  const colors = {
    ok: "bg-emerald-400 shadow-emerald-400/50",
    warn: "bg-amber-400 shadow-amber-400/50",
    error: "bg-red-400 shadow-red-400/50",
  };
  return <div className={`h-2.5 w-2.5 rounded-full ${colors[status]} shadow-[0_0_6px]`} />;
}

function StatusIcon({ status }: { status: "ok" | "warn" | "error" }) {
  if (status === "ok") return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
  if (status === "warn") return <Pause className="h-4 w-4 text-amber-400" />;
  return <XCircle className="h-4 w-4 text-red-400" />;
}

export default function AdminHealthPage() {
  const router = useRouter();
  const [health, setHealth] = useState<HealthData | null>(null);
  const [workers, setWorkers] = useState<WorkerData | null>(null);
  const [opsSummary, setOpsSummary] = useState<OpsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
  }, [router]);

  const loadData = useCallback(async () => {
    try {
      const [h, w, summary] = await Promise.all([
        api.getAdminHealthDetailed(),
        api.getAdminCeleryWorkers(),
        api.getAdminHealthSummary(),
      ]);
      setHealth(h);
      setWorkers(w);
      setOpsSummary(summary);
      setError("");
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load health data");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData()
  }, [loadData]);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(loadData, 30000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh, loadData]);

  const dbStatus = health?.database?.status === "connected" ? "ok" : health?.database?.status === "error" ? "error" : "warn";
  const redisStatus = health?.redis?.status === "connected" ? "ok" : health?.redis?.status === "disconnected" ? "error" : "warn";
  const bpStatus = health?.browser_pool?.initialized ? "ok" : "warn";
  const workerStatus = (workers?.total_workers ?? 0) > 0 ? "ok" : "error";

  return (
    <AdminLayout activePage="health">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
              System Health
            </h1>
            <p className="text-muted-foreground font-mono text-[14px] mt-1">
              Infrastructure status and worker overview
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`border px-3 py-2 text-[11px] uppercase tracking-[0.15em] font-mono transition-all flex items-center gap-2 ${
                autoRefresh
                  ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Auto {autoRefresh ? "ON" : "OFF"}
            </button>
            <button
              onClick={loadData}
              disabled={loading}
              className="border border-border px-3 py-2 text-[11px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {opsSummary && (
          <div className="mb-6 grid gap-4 lg:grid-cols-[1.1fr_1.9fr]">
            <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-500 to-cyan-500" />
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-sky-400" />
                  <span className="text-[14px] font-mono font-bold">Ops Snapshot</span>
                </div>
                <span className={`text-[11px] uppercase tracking-[0.16em] font-mono ${
                  opsSummary.overall_status === "critical"
                    ? "text-red-400"
                    : opsSummary.overall_status === "degraded"
                      ? "text-amber-400"
                      : "text-emerald-400"
                }`}>
                  {opsSummary.overall_status}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-mono">
                  <span className="text-muted-foreground">Workers</span>
                  <span className="text-foreground">{opsSummary.online_workers} / {opsSummary.total_workers} online</span>
                </div>
                <div className="flex justify-between text-[12px] font-mono">
                  <span className="text-muted-foreground">Queue Backlog</span>
                  <span className="text-foreground">{opsSummary.queue_backlog_total}</span>
                </div>
                <div className="flex justify-between text-[12px] font-mono">
                  <span className="text-muted-foreground">24h Failures</span>
                  <span className="text-foreground">{opsSummary.recent_failures_24h} ({opsSummary.recent_failure_rate_24h.toFixed(1)}%)</span>
                </div>
                <div className="flex justify-between text-[12px] font-mono">
                  <span className="text-muted-foreground">Maintenance</span>
                  <span className={opsSummary.maintenance_enabled ? "text-amber-400" : "text-emerald-400"}>
                    {opsSummary.maintenance_enabled ? "Enabled" : "Off"}
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />
              <div className="flex items-center gap-2 mb-4">
                <ShieldAlert className="h-5 w-5 text-rose-400" />
                <span className="text-[14px] font-mono font-bold">Active Alerts</span>
              </div>
              {opsSummary.active_alerts.length === 0 ? (
                <p className="text-[12px] font-mono text-muted-foreground">No active operational alerts.</p>
              ) : (
                <div className="space-y-3">
                  {opsSummary.active_alerts.map((alert) => (
                    <div key={alert.code} className="border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] font-mono text-foreground">{alert.title}</span>
                        <span className={`text-[11px] uppercase tracking-[0.16em] font-mono ${
                          alert.severity === "critical"
                            ? "text-red-400"
                            : alert.severity === "warn"
                              ? "text-amber-400"
                              : "text-sky-400"
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground mt-2">{alert.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="border border-border bg-card/50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Overall</span>
              <StatusIcon status={opsSummary?.overall_status === "critical" ? "error" : opsSummary?.overall_status === "degraded" ? "warn" : "ok"} />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {opsSummary?.overall_status ?? "unknown"}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              Founder-facing platform posture
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Workers</span>
              <StatusIcon status={workerStatus} />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground tabular-nums">
              {workers?.total_workers ?? 0}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              {workers?.total_active_tasks ?? 0} active tasks across workers
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Browser mode</span>
              <StatusIcon status={bpStatus} />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {health?.browser_pool?.initialized ? "warm" : "lazy"}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              {health?.browser_pool?.active_contexts ?? 0} active contexts
            </div>
          </div>
          <div className="border border-border bg-card/50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Maintenance</span>
              <StatusIcon status={opsSummary?.maintenance_enabled ? "warn" : "ok"} />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {opsSummary?.maintenance_enabled ? "on" : "off"}
            </div>
            <div className="mt-1 text-[11px] font-mono text-muted-foreground">
              {opsSummary?.active_alerts?.length ?? 0} active alerts
            </div>
          </div>
        </div>

        {loading && !health ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
            <p className="text-[13px] font-mono text-muted-foreground">Loading health data...</p>
          </div>
        ) : health && (
          <>
            <div className="mb-4 flex items-center justify-between border-b border-border/40 pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] font-mono text-muted-foreground">Deep diagnostics</p>
                <p className="mt-1 text-sm font-mono text-muted-foreground">
                  Service-level health follows the incident summary above and helps isolate the failing tier.
                </p>
              </div>
            </div>

            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* PostgreSQL */}
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-blue-500" />
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Database className="h-5 w-5 text-cyan-400" />
                    <span className="text-[14px] font-mono font-bold">PostgreSQL</span>
                  </div>
                  <StatusDot status={dbStatus} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Status</span>
                    <span className="text-foreground">{health.database.status}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Pool Active / Max</span>
                    <span className="text-foreground">{health.database.checked_out ?? 0} / {health.database.pool_size ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Overflow</span>
                    <span className="text-foreground">{health.database.overflow ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Latency</span>
                    <span className="text-foreground">{health.database.latency_ms ?? 0}ms</span>
                  </div>
                </div>
              </div>

              {/* Redis */}
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-orange-500" />
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Server className="h-5 w-5 text-red-400" />
                    <span className="text-[14px] font-mono font-bold">Redis</span>
                  </div>
                  <StatusDot status={redisStatus} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Status</span>
                    <span className="text-foreground">{health.redis.status}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Circuit Breaker</span>
                    <span className={health.redis.circuit_breaker === "open" ? "text-red-400" : "text-emerald-400"}>{health.redis.circuit_breaker ?? "N/A"}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Memory</span>
                    <span className="text-foreground">{health.redis.memory_used ?? "N/A"}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Clients</span>
                    <span className="text-foreground">{health.redis.connected_clients ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Keys (DB0 / DB1 / DB2)</span>
                    <span className="text-foreground">{health.redis.db0_keys ?? 0} / {health.redis.db1_keys ?? 0} / {health.redis.db2_keys ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* Browser Pool */}
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 to-purple-500" />
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-violet-400" />
                    <span className="text-[14px] font-mono font-bold">Browser Pool</span>
                  </div>
                  <StatusDot status={bpStatus} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Mode</span>
                    <span className={health.browser_pool.initialized ? "text-emerald-400" : "text-amber-400"}>
                      {health.browser_pool.initialized ? "Warm" : "Lazy on demand"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Chromium Slots</span>
                    <span className="text-foreground">{health.browser_pool.chromium_available ?? 0} / {health.browser_pool.chromium_total ?? 0} available</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Firefox Slots</span>
                    <span className="text-foreground">{health.browser_pool.firefox_available ?? 0} / {health.browser_pool.firefox_total ?? 0} available</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Active Contexts</span>
                    <span className="text-foreground">{health.browser_pool.active_contexts ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* Celery Workers */}
              <div className="border border-border bg-card/50 p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-500" />
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-emerald-400" />
                    <span className="text-[14px] font-mono font-bold">Celery Workers</span>
                  </div>
                  <StatusDot status={workerStatus} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Total Workers</span>
                    <span className="text-foreground">{workers?.total_workers ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-[12px] font-mono">
                    <span className="text-muted-foreground">Active Tasks</span>
                    <span className="text-foreground">{workers?.total_active_tasks ?? 0}</span>
                  </div>
                  {workers?.queue_lengths && Object.entries(workers.queue_lengths).map(([q, len]) => (
                    <div key={q} className="flex justify-between text-[12px] font-mono">
                      <span className="text-muted-foreground">Queue: {q}</span>
                      <span className="text-foreground">{len} pending</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Worker Details Table */}
            {workers && Object.keys(workers.workers).length > 0 && (
              <div className="border border-border bg-card/50 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
                <div className="px-5 py-4 border-b border-border">
                  <span className="text-[16px] font-mono font-bold text-foreground">Worker Details</span>
                </div>
                <div className="px-5 pb-5 overflow-x-auto">
                  <table className="w-full text-[13px] font-mono">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Worker</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Status</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Active</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Reserved</th>
                        <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Queues</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(workers.workers).map(([name, info]) => (
                        <tr key={name} className="border-b border-border hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-3 text-foreground font-medium max-w-[300px] truncate" title={name}>{name}</td>
                          <td className="py-3 px-3">
                            <span className="flex items-center gap-1.5">
                              <StatusIcon status={info.status === "online" ? "ok" : "error"} />
                              {info.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 tabular-nums">{info.active_tasks}</td>
                          <td className="py-3 px-3 tabular-nums">{info.reserved_tasks}</td>
                          <td className="py-3 px-3">
                            <div className="flex flex-wrap gap-1">
                              {info.queues.map((q) => (
                                <span key={q} className="text-[11px] px-1.5 py-0.5 border border-border bg-muted/30 text-muted-foreground">{q}</span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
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
