"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  AlertTriangle,
  Loader2,
  AlertCircle,
  RotateCcw,
  Trash2,
  ChevronDown,
  ChevronRight,
  Flame,
} from "lucide-react";

interface DLQEntry {
  task_id: string;
  task_name: string;
  args: any[];
  kwargs: Record<string, any>;
  exception: string;
  traceback: string;
  timestamp: string;
  raw?: string;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export default function AdminDLQPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<DLQEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [purgeConfirm, setPurgeConfirm] = useState(false);

  useEffect(() => {
  }, [router]);

  const loadDLQ = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminDLQ(200, 0);
      setEntries(res.entries ?? []);
      setTotal(res.total ?? 0);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load DLQ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDLQ()
  }, [loadDLQ]);

  const handleRetry = async (taskId: string) => {
    setActionLoading(taskId);
    try {
      await api.retryDLQTask(taskId);
      toast.success("Task re-dispatched successfully");
      loadDLQ();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to retry task");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (taskId: string) => {
    setActionLoading(taskId);
    try {
      await api.deleteDLQTask(taskId);
      toast.success("Task removed from DLQ");
      loadDLQ();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete task");
    } finally {
      setActionLoading(null);
    }
  };

  const handlePurge = async () => {
    if (!purgeConfirm) {
      setPurgeConfirm(true);
      setTimeout(() => setPurgeConfirm(false), 3000);
      return;
    }
    setActionLoading("purge");
    try {
      await api.purgeAdminDLQ();
      toast.success("DLQ purged successfully");
      setPurgeConfirm(false);
      loadDLQ();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to purge DLQ");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <AdminLayout activePage="dlq">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
              Dead Letter Queue
            </h1>
            <p className="text-muted-foreground font-mono text-[14px] mt-1">
              Failed tasks after exhausting all retries
            </p>
          </div>
          {entries.length > 0 && (
            <button
              onClick={handlePurge}
              disabled={actionLoading === "purge"}
              className={`border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono transition-all flex items-center gap-2 ${
                purgeConfirm
                  ? "border-red-500/40 text-red-400 bg-red-500/10"
                  : "border-border text-muted-foreground hover:text-red-400 hover:border-red-500/30"
              }`}
            >
              {actionLoading === "purge" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              {purgeConfirm ? "Click again to confirm" : "Purge All"}
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* DLQ Table */}
        <div className="border border-border bg-card/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <span className="text-[16px] font-mono font-bold text-foreground">Failed Tasks</span>
            {!loading && (
              <span className="text-[13px] font-mono text-muted-foreground">
                {total} entr{total !== 1 ? "ies" : "y"}
              </span>
            )}
          </div>

          <div className="px-5 pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-[13px] font-mono text-muted-foreground">Loading DLQ...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Flame className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-[16px] font-mono font-bold text-foreground">No failed tasks in the queue</p>
                <p className="text-[13px] font-mono text-muted-foreground mt-1">
                  All tasks are processing normally.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] font-mono">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="w-8 py-3 px-2"></th>
                      <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Task ID</th>
                      <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Task Name</th>
                      <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Error</th>
                      <th className="text-left py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Timestamp</th>
                      <th className="text-right py-3 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <>
                        <tr
                          key={entry.task_id}
                          className="border-b border-border hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => setExpandedRow(expandedRow === entry.task_id ? null : entry.task_id)}
                        >
                          <td className="py-3 px-2 text-muted-foreground">
                            {expandedRow === entry.task_id ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            )}
                          </td>
                          <td className="py-3 px-3 text-foreground max-w-[120px] truncate" title={entry.task_id}>
                            {entry.task_id?.slice(0, 12)}...
                          </td>
                          <td className="py-3 px-3 text-foreground max-w-[200px] truncate" title={entry.task_name}>
                            {entry.task_name?.split(".").pop() || entry.task_name}
                          </td>
                          <td className="py-3 px-3 text-red-400 max-w-[300px] truncate" title={entry.exception}>
                            {entry.exception?.slice(0, 80) || "-"}
                          </td>
                          <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
                            {entry.timestamp ? timeAgo(entry.timestamp) : "-"}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-emerald-400 transition-colors"
                              onClick={() => handleRetry(entry.task_id)}
                              disabled={actionLoading === entry.task_id}
                              title="Retry task"
                            >
                              {actionLoading === entry.task_id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              className="inline-flex items-center justify-center h-8 w-8 text-muted-foreground hover:text-red-400 transition-colors"
                              onClick={() => handleDelete(entry.task_id)}
                              disabled={actionLoading === entry.task_id}
                              title="Delete entry"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                        {expandedRow === entry.task_id && (
                          <tr key={`${entry.task_id}-detail`} className="border-b border-border">
                            <td colSpan={6} className="px-5 py-4 bg-muted/20">
                              <div className="space-y-3">
                                <div>
                                  <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">Full Task ID</p>
                                  <code className="text-[12px] text-foreground">{entry.task_id}</code>
                                </div>
                                <div>
                                  <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">Exception</p>
                                  <code className="text-[12px] text-red-400">{entry.exception}</code>
                                </div>
                                {entry.traceback && (
                                  <div>
                                    <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">Traceback</p>
                                    <pre className="text-[11px] text-muted-foreground bg-background border border-border p-3 overflow-x-auto max-h-[300px] overflow-y-auto whitespace-pre-wrap">
                                      {entry.traceback}
                                    </pre>
                                  </div>
                                )}
                                {entry.args && entry.args.length > 0 && (
                                  <div>
                                    <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">Args</p>
                                    <code className="text-[12px] text-foreground">{JSON.stringify(entry.args)}</code>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
