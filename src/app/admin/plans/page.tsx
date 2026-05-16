"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Check,
  X,
  Crown,
  Users,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface Plan {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  credits_monthly: number;
  max_pages_per_crawl: number;
  concurrency_limit: number;
  rate_limit_per_min: number;
  monitors_limit: number;
  schedules_limit: number;
  api_keys_limit: number;
  scrape_limit: number;
  crawl_limit: number;
  extract_limit: number;
  search_limit: number;
  map_limit: number;
  monitor_limit: number;
  data_api_limit: number;
  price_monthly: number | null;
  price_yearly: number | null;
  currency: string;
  billing_cycle: string;
  trial_days: number;
  feature_flags: Record<string, boolean>;
  sort_order: number;
  is_default: boolean;
  is_active: boolean;
  user_count: number;
  created_at: string;
}

const ALL_FEATURES = [
  "scrape",
  "crawl",
  "search",
  "map",
  "extract",
  "monitor",
  "schedule",
  "scrapper_pool",
  "data_google",
  "data_amazon",
  "webhook",
  "proxy",
  "llm_keys",
  "export",
];

const CREDIT_FIELDS: { key: string; label: string }[] = [
  { key: "credits_monthly", label: "Credits/mo" },
  { key: "max_pages_per_crawl", label: "Max Pages/Crawl" },
  { key: "concurrency_limit", label: "Concurrency" },
  { key: "rate_limit_per_min", label: "Rate/min" },
  { key: "monitors_limit", label: "Monitors" },
  { key: "schedules_limit", label: "Schedules" },
  { key: "api_keys_limit", label: "API Keys" },
];

const LEGACY_QUOTA_FIELDS: { key: string; label: string }[] = [
  { key: "scrape_limit", label: "Scrape" },
  { key: "crawl_limit", label: "Crawl" },
  { key: "extract_limit", label: "Extract" },
  { key: "search_limit", label: "Search" },
  { key: "map_limit", label: "Map" },
  { key: "monitor_limit", label: "Monitor" },
  { key: "data_api_limit", label: "Data API" },
];

function formatPrice(cents: number | null, currency: string = "USD") {
  if (cents === null || cents === undefined) return "—";
  if (cents === 0) return "Free";
  const amount = cents / 100;
  if (currency === "USD") return `$${amount.toLocaleString()}`;
  if (currency === "INR") return `₹${amount.toLocaleString()}`;
  return `${amount.toLocaleString()} ${currency}`;
}

function formatLimit(val: number) {
  if (val === -1) return "Unlimited";
  return val.toLocaleString();
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminPlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null);
  const [fallbackPlanId, setFallbackPlanId] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    display_name: "",
    description: "",
    credits_monthly: 500,
    max_pages_per_crawl: 100,
    concurrency_limit: 2,
    rate_limit_per_min: 5,
    monitors_limit: 0,
    schedules_limit: 0,
    api_keys_limit: 1,
    scrape_limit: 100,
    crawl_limit: 10,
    extract_limit: 25,
    search_limit: 25,
    map_limit: 25,
    monitor_limit: 2,
    data_api_limit: 50,
    price_monthly: null as number | null,
    price_yearly: null as number | null,
    currency: "USD",
    billing_cycle: "monthly",
    trial_days: 0,
    feature_flags: {} as Record<string, boolean>,
    sort_order: 0,
    is_active: true,
  });
  const [showLegacyLimits, setShowLegacyLimits] = useState(false);

  useEffect(() => {
    loadPlans();
  }, [router]);

  async function loadPlans() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getAdminPlans(true);
      setPlans(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load plans");
      }
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setFormData({
      name: "",
      display_name: "",
      description: "",
      credits_monthly: 500,
      max_pages_per_crawl: 100,
      concurrency_limit: 2,
      rate_limit_per_min: 5,
      monitors_limit: 0,
      schedules_limit: 0,
      api_keys_limit: 1,
      scrape_limit: 100,
      crawl_limit: 10,
      extract_limit: 25,
      search_limit: 25,
      map_limit: 25,
      monitor_limit: 2,
      data_api_limit: 50,
      price_monthly: null,
      price_yearly: null,
      currency: "USD",
      billing_cycle: "monthly",
      trial_days: 0,
      feature_flags: Object.fromEntries(ALL_FEATURES.map((f) => [f, false])),
      sort_order: plans.length,
      is_active: true,
    });
    setShowLegacyLimits(false);
  }

  function openCreate() {
    resetForm();
    setEditingPlan(null);
    setShowModal(true);
  }

  function openEdit(plan: Plan) {
    setFormData({
      name: plan.name,
      display_name: plan.display_name,
      description: plan.description || "",
      credits_monthly: plan.credits_monthly ?? 500,
      max_pages_per_crawl: plan.max_pages_per_crawl ?? 100,
      concurrency_limit: plan.concurrency_limit ?? 2,
      rate_limit_per_min: plan.rate_limit_per_min ?? 5,
      monitors_limit: plan.monitors_limit ?? 0,
      schedules_limit: plan.schedules_limit ?? 0,
      api_keys_limit: plan.api_keys_limit ?? 1,
      scrape_limit: plan.scrape_limit,
      crawl_limit: plan.crawl_limit,
      extract_limit: plan.extract_limit,
      search_limit: plan.search_limit,
      map_limit: plan.map_limit,
      monitor_limit: plan.monitor_limit,
      data_api_limit: plan.data_api_limit,
      price_monthly: plan.price_monthly,
      price_yearly: plan.price_yearly,
      currency: plan.currency || "USD",
      billing_cycle: plan.billing_cycle || "monthly",
      trial_days: plan.trial_days || 0,
      feature_flags: { ...plan.feature_flags },
      sort_order: plan.sort_order,
      is_active: plan.is_active,
    });
    setEditingPlan(plan);
    setShowLegacyLimits(false);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingPlan(null);
  }

  async function handleSave() {
    if (!formData.name.trim() || !formData.display_name.trim()) {
      toast.error("Name and display name are required");
      return;
    }
    setSaving(true);
    try {
      if (editingPlan) {
        await api.updatePlan(editingPlan.id, formData);
      invalidatePlans();
        toast.success("Plan updated successfully");
      } else {
        await api.createPlan(formData);
      invalidatePlans();
        toast.success("Plan created successfully");
      }
      closeModal();
      loadPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save plan");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingPlan || !fallbackPlanId) {
      toast.error("Please select a fallback plan");
      return;
    }
    setDeleting(true);
    try {
      await api.deletePlan(deletingPlan.id, fallbackPlanId);
      invalidatePlans();
      toast.success("Plan deleted successfully");
      setDeletingPlan(null);
      setFallbackPlanId("");
      loadPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete plan");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSetDefault(planId: string) {
    try {
      await api.setDefaultPlan(planId);
      invalidatePlans();
      toast.success("Default plan updated");
      loadPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to set default");
    }
  }

  function updateFormField(field: string, value: string | number | boolean | null | Record<string, boolean>) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function toggleFeature(feature: string) {
    setFormData((prev) => ({
      ...prev,
      feature_flags: {
        ...prev.feature_flags,
        [feature]: !prev.feature_flags[feature],
      },
    }));
  }

  return (
    <AdminLayout activePage="plans">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Plan Management
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Create and manage subscription plans and their quotas
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadPlans}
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
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Create Plan
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">
                Failed to load plans
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && plans.length === 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border border-border bg-card/50 p-6">
                <div className="h-5 w-32 bg-muted animate-pulse mb-3" />
                <div className="h-4 w-48 bg-muted animate-pulse mb-4" />
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[...Array(6)].map((_, j) => (
                    <div key={j} className="h-12 bg-muted animate-pulse" />
                  ))}
                </div>
                <div className="h-8 w-full bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* Plans Grid */}
        {!loading && plans.length === 0 && !error && (
          <div className="border border-border bg-card/50 p-16 flex flex-col items-center justify-center text-center">
            <Crown className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-[16px] font-mono font-bold text-foreground">
              No plans found
            </p>
            <p className="text-[13px] font-mono text-muted-foreground mt-1">
              Create your first plan to get started.
            </p>
            <button
              onClick={openCreate}
              className="mt-4 flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Create Plan
            </button>
          </div>
        )}

        {plans.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`border bg-card/50 relative overflow-hidden transition-all ${
                  plan.is_active
                    ? "border-border"
                    : "border-border/50 opacity-60"
                }`}
              >
                {/* Top gradient bar */}
                <div
                  className={`absolute top-0 left-0 right-0 h-[2px] ${
                    plan.is_default
                      ? "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500"
                      : "bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500"
                  }`}
                />

                <div className="p-5">
                  {/* Plan header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[16px] font-bold text-foreground font-mono">
                          {plan.display_name}
                        </h3>
                        {plan.is_default && (
                          <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Default
                          </span>
                        )}
                        {!plan.is_active && (
                          <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground">
                        {plan.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(plan)}
                        className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
                        title="Edit plan"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {!plan.is_default && (
                        <button
                          onClick={() => {
                            setDeletingPlan(plan);
                            setFallbackPlanId("");
                          }}
                          className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-red-400 transition-colors"
                          title="Delete plan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-3">
                    <span className="text-[20px] font-bold font-mono text-foreground">
                      {formatPrice(plan.price_monthly, plan.currency)}
                    </span>
                    {plan.price_monthly !== null && plan.price_monthly > 0 && (
                      <span className="text-[11px] font-mono text-muted-foreground">/mo</span>
                    )}
                    {plan.price_yearly !== null && plan.price_yearly > 0 && (
                      <span className="text-[11px] font-mono text-muted-foreground ml-2">
                        ({formatPrice(plan.price_yearly, plan.currency)}/yr)
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {plan.description && (
                    <p className="text-[12px] font-mono text-muted-foreground mb-3 line-clamp-2">
                      {plan.description}
                    </p>
                  )}

                  {/* User count */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[12px] font-mono text-muted-foreground">
                      {plan.user_count} user{plan.user_count !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Credits highlight */}
                  <div className="border border-cyan-500/30 bg-cyan-500/5 p-3 mb-3">
                    <p className="text-[9px] font-mono uppercase tracking-wider text-cyan-400 mb-0.5">
                      Credits/mo
                    </p>
                    <p className="text-[22px] font-mono font-extrabold text-cyan-400 tabular-nums">
                      {formatLimit(plan.credits_monthly ?? 0)}
                    </p>
                  </div>

                  {/* Credit & Limits Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {CREDIT_FIELDS.filter((f) => f.key !== "credits_monthly").map(({ key, label }) => (
                      <div
                        key={key}
                        className="border border-border/60 bg-background/50 p-2"
                      >
                        <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-0.5">
                          {label}
                        </p>
                        <p className="text-[13px] font-mono font-bold text-foreground tabular-nums">
                          {formatLimit(
                            (plan[key as keyof Plan] as number) ?? 0
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Feature flags */}
                  <div className="mb-4">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-2">
                      Features
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_FEATURES.map((feature) => {
                        const enabled = plan.feature_flags?.[feature] === true;
                        return (
                          <span
                            key={feature}
                            className={`text-[10px] font-mono px-1.5 py-0.5 border ${
                              enabled
                                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                : "bg-muted/30 text-muted-foreground/50 border-border/40 line-through"
                            }`}
                          >
                            {feature}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-border/40">
                    {!plan.is_default && (
                      <button
                        onClick={() => handleSetDefault(plan.id)}
                        className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground hover:text-amber-400 transition-colors"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Set Default
                      </button>
                    )}
                    <span className="text-[11px] font-mono text-muted-foreground/40 ml-auto">
                      Created {formatDate(plan.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══ CREATE / EDIT MODAL ═══ */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />

          {/* Modal */}
          <div className="relative z-10 w-full max-w-[640px] max-h-[90vh] overflow-y-auto border border-border bg-background mx-4">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-primary/10 grid place-items-center">
                  <Crown className="h-4 w-4 text-primary" />
                </div>
                <h2 className="text-[18px] font-bold font-mono text-foreground">
                  {editingPlan ? "Edit Plan" : "Create Plan"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-5">
              {/* Basic Info */}
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3">
                  Basic Information
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Internal Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateFormField("name", e.target.value)}
                      placeholder="e.g. pro"
                      disabled={!!editingPlan}
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={formData.display_name}
                      onChange={(e) =>
                        updateFormField("display_name", e.target.value)
                      }
                      placeholder="e.g. Pro Plan"
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) =>
                      updateFormField("description", e.target.value)
                    }
                    placeholder="Optional plan description"
                    className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) =>
                        updateFormField(
                          "sort_order",
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 h-10 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) =>
                          updateFormField("is_active", e.target.checked)
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-[13px] font-mono text-foreground">
                        Active
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3">
                  Pricing
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Price Monthly (cents)
                    </label>
                    <input
                      type="number"
                      value={formData.price_monthly ?? ""}
                      onChange={(e) =>
                        updateFormField(
                          "price_monthly",
                          e.target.value === "" ? null : parseInt(e.target.value) || 0
                        )
                      }
                      placeholder={formData.currency === "USD" ? "e.g. 999 = $9.99" : "e.g. 79900 = ₹799"}
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
                    />
                    {formData.price_monthly !== null && formData.price_monthly > 0 && (
                      <p className="text-[10px] font-mono text-muted-foreground/60 mt-0.5">
                        = {formatPrice(formData.price_monthly, formData.currency)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Price Yearly (cents)
                    </label>
                    <input
                      type="number"
                      value={formData.price_yearly ?? ""}
                      onChange={(e) =>
                        updateFormField(
                          "price_yearly",
                          e.target.value === "" ? null : parseInt(e.target.value) || 0
                        )
                      }
                      placeholder={formData.currency === "USD" ? "e.g. 9999 = $99.99" : "e.g. 799900 = ₹7,999"}
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
                    />
                    {formData.price_yearly !== null && formData.price_yearly > 0 && (
                      <p className="text-[10px] font-mono text-muted-foreground/60 mt-0.5">
                        = {formatPrice(formData.price_yearly, formData.currency)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Currency
                    </label>
                    <select
                      value={formData.currency}
                      onChange={(e) => updateFormField("currency", e.target.value)}
                      className="h-10 w-full bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Billing Cycle
                    </label>
                    <select
                      value={formData.billing_cycle}
                      onChange={(e) => updateFormField("billing_cycle", e.target.value)}
                      className="h-10 w-full bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                      Trial Days
                    </label>
                    <input
                      type="number"
                      value={formData.trial_days}
                      onChange={(e) =>
                        updateFormField("trial_days", parseInt(e.target.value) || 0)
                      }
                      className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                    />
                  </div>
                </div>
              </div>

              {/* Credit & Limits */}
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3">
                  Credit & Limits
                </p>
                <p className="text-[11px] font-mono text-muted-foreground/60 mb-3">
                  Use -1 for unlimited
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {CREDIT_FIELDS.map(({ key, label }) => (
                    <div key={key}>
                      <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                        {label}
                      </label>
                      <input
                        type="number"
                        value={formData[key as keyof typeof formData] as number}
                        onChange={(e) =>
                          updateFormField(
                            key,
                            parseInt(e.target.value) || 0
                          )
                        }
                        className={`h-10 w-full bg-transparent border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30 ${
                          key === "credits_monthly"
                            ? "border-cyan-500/40 bg-cyan-500/5"
                            : "border-border"
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Legacy Limits (collapsed) */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowLegacyLimits(!showLegacyLimits)}
                  className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground/60 hover:text-muted-foreground transition-colors mb-3"
                >
                  <span className="text-[10px]">{showLegacyLimits ? "▼" : "▶"}</span>
                  Legacy Limits
                </button>
                {showLegacyLimits && (
                  <div>
                    <p className="text-[11px] font-mono text-muted-foreground/60 mb-3">
                      Use -1 for unlimited
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {LEGACY_QUOTA_FIELDS.map(({ key, label }) => (
                        <div key={key}>
                          <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                            {label}
                          </label>
                          <input
                            type="number"
                            value={formData[key as keyof typeof formData] as number}
                            onChange={(e) =>
                              updateFormField(
                                key,
                                parseInt(e.target.value) || 0
                              )
                            }
                            className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Feature Flags */}
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3">
                  Feature Flags
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_FEATURES.map((feature) => {
                    const enabled =
                      formData.feature_flags[feature] === true;
                    return (
                      <button
                        key={feature}
                        type="button"
                        onClick={() => toggleFeature(feature)}
                        className={`flex items-center gap-2 px-3 py-2 border text-[12px] font-mono transition-all ${
                          enabled
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-transparent text-muted-foreground border-border hover:border-foreground/20"
                        }`}
                      >
                        {enabled ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5 opacity-40" />
                        )}
                        {feature}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
              <button
                onClick={closeModal}
                className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingPlan ? "Update Plan" : "Create Plan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION MODAL ═══ */}
      {deletingPlan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setDeletingPlan(null);
              setFallbackPlanId("");
            }}
          />

          {/* Modal */}
          <div className="relative z-10 w-full max-w-[440px] border border-red-500/30 bg-background mx-4">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-rose-500" />

            <div className="px-6 py-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-8 w-8 bg-red-500/10 grid place-items-center">
                  <Trash2 className="h-4 w-4 text-red-400" />
                </div>
                <h2 className="text-[16px] font-bold font-mono text-foreground">
                  Delete Plan
                </h2>
              </div>

              <p className="text-[13px] font-mono text-muted-foreground mb-2">
                Are you sure you want to delete{" "}
                <span className="text-foreground font-bold">
                  {deletingPlan.display_name}
                </span>
                ?
              </p>

              {deletingPlan.user_count > 0 && (
                <div className="border border-amber-500/30 bg-amber-500/10 p-3 mb-4">
                  <p className="text-[12px] font-mono text-amber-400">
                    This plan has {deletingPlan.user_count} active user
                    {deletingPlan.user_count !== 1 ? "s" : ""}. They will be
                    migrated to the fallback plan.
                  </p>
                </div>
              )}

              <div className="mb-4">
                <label className="text-[11px] font-mono text-muted-foreground block mb-1">
                  Fallback Plan (required)
                </label>
                <select
                  value={fallbackPlanId}
                  onChange={(e) => setFallbackPlanId(e.target.value)}
                  className="h-10 w-full bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                >
                  <option value="">Select a fallback plan...</option>
                  {plans
                    .filter((p) => p.id !== deletingPlan.id && p.is_active)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.display_name}
                        {p.is_default ? " (default)" : ""}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
              <button
                onClick={() => {
                  setDeletingPlan(null);
                  setFallbackPlanId("");
                }}
                className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting || !fallbackPlanId}
                className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-red-600 transition-all disabled:opacity-50"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
