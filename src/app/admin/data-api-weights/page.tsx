"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Scale,
  Save,
} from "lucide-react";

interface Weight {
  id: string;
  platform: string;
  operation: string;
  weight: number;
  is_active: boolean;
  created_at: string;
}

export default function AdminDataApiWeightsPage() {
  const router = useRouter();
  const [weights, setWeights] = useState<Weight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    platform: "google",
    operation: "",
    weight: 1,
    is_active: true,
  });

  useEffect(() => {
    loadWeights();
  }, [router]);

  async function loadWeights() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getDataApiWeights();
      setWeights(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load weights");
      }
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setFormData({ platform: "google", operation: "", weight: 1, is_active: true });
    setShowModal(true);
  }

  function openEdit(w: Weight) {
    setFormData({
      platform: w.platform,
      operation: w.operation,
      weight: w.weight,
      is_active: w.is_active,
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!formData.platform.trim() || !formData.operation.trim()) {
      toast.error("Platform and operation are required");
      return;
    }
    if (formData.weight < 1 || formData.weight > 100) {
      toast.error("Weight must be between 1 and 100");
      return;
    }
    setSaving(true);
    try {
      await api.upsertDataApiWeight(formData);
      toast.success("Weight saved successfully");
      setShowModal(false);
      loadWeights();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save weight");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await api.deleteDataApiWeight(id);
      toast.success("Weight deleted");
      loadWeights();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete weight");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminLayout activePage="data-api-weights">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Data API Weights
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Configure credit cost per Scrapper Pool operation
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadWeights}
              disabled={loading}
              className="flex items-center gap-2 border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Refresh
            </button>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Weight
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm font-medium text-red-400 font-mono">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && weights.length === 0 && (
          <div className="border border-border bg-card/50">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-border last:border-0">
                <div className="h-4 w-24 bg-muted animate-pulse" />
                <div className="h-4 w-24 bg-muted animate-pulse" />
                <div className="h-4 w-12 bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && weights.length === 0 && !error && (
          <div className="border border-border bg-card/50 p-16 flex flex-col items-center justify-center text-center">
            <Scale className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-[16px] font-mono font-bold text-foreground">No weights configured</p>
            <p className="text-[13px] font-mono text-muted-foreground mt-1">
              Add weights to control credit costs per Data API operation.
            </p>
            <button
              onClick={openCreate}
              className="mt-4 flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Weight
            </button>
          </div>
        )}

        {/* Table */}
        {weights.length > 0 && (
          <div className="border border-border bg-card/50 overflow-hidden">
            {/* Header row */}
            <div className="grid grid-cols-[1fr_1fr_100px_80px_80px] gap-4 px-5 py-3 border-b border-border bg-muted/30 text-[10px] font-mono uppercase tracking-[0.15em] text-muted-foreground">
              <span>Platform</span>
              <span>Operation</span>
              <span>Weight</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>

            {weights.map((w) => (
              <div
                key={w.id}
                className="grid grid-cols-[1fr_1fr_100px_80px_80px] gap-4 items-center px-5 py-3 border-b border-border/60 last:border-0 hover:bg-muted/10 transition-colors"
              >
                <span className="text-[13px] font-mono font-medium text-foreground capitalize">
                  {w.platform}
                </span>
                <span className="text-[13px] font-mono text-foreground capitalize">
                  {w.operation}
                </span>
                <span className="text-[13px] font-mono font-bold text-foreground tabular-nums">
                  {w.weight}x
                </span>
                <span
                  className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 border w-fit ${
                    w.is_active
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  }`}
                >
                  {w.is_active ? "Active" : "Off"}
                </span>
                <div className="flex items-center gap-1 justify-end">
                  <button
                    onClick={() => openEdit(w)}
                    className="h-7 px-2 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors border border-border hover:border-foreground/30"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(w.id)}
                    disabled={deletingId === w.id}
                    className="h-7 w-7 grid place-items-center text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    {deletingId === w.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══ MODAL ═══ */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />

          <div className="relative z-10 w-full max-w-[440px] border border-border bg-background mx-4">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />

            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-primary/10 grid place-items-center">
                  <Scale className="h-4 w-4 text-primary" />
                </div>
                <h2 className="text-[18px] font-bold font-mono text-foreground">
                  {formData.operation ? "Edit Weight" : "Add Weight"}
                </h2>
              </div>
              <button onClick={() => setShowModal(false)} className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-[11px] font-mono text-muted-foreground block mb-1">Platform</label>
                <select
                  value={formData.platform}
                  onChange={(e) => setFormData((prev) => ({ ...prev, platform: e.target.value }))}
                  className="h-10 w-full bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                >
                  <option value="google">Google</option>
                  <option value="amazon">Amazon</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-muted-foreground block mb-1">Operation</label>
                <input
                  type="text"
                  value={formData.operation}
                  onChange={(e) => setFormData((prev) => ({ ...prev, operation: e.target.value }))}
                  placeholder="e.g. search, flights, products"
                  className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                  Weight (credits per call)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formData.weight}
                  onChange={(e) => setFormData((prev) => ({ ...prev, weight: parseInt(e.target.value) || 1 }))}
                  className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                />
                <p className="text-[10px] font-mono text-muted-foreground/60 mt-1">
                  1 = basic (search, news) · 2 = moderate (maps, shopping) · 3 = expensive (flights, products)
                </p>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-[13px] font-mono text-foreground">Active</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
              <button
                onClick={() => setShowModal(false)}
                className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Weight
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
