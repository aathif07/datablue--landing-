"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import {
  api,
  type AdminSettingItem,
  type AdminStorageSummaryItem,
} from "@/lib/api";
import { invalidatePageVisibility } from "@/lib/use-page-visibility";
import { toast } from "sonner";
import {
  Settings,
  Loader2,
  RefreshCw,
  AlertCircle,
  Save,
  Shield,
  Clock,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Database,
} from "lucide-react";

type GroupedSettings = Record<string, AdminSettingItem[]>;

const CATEGORY_LABELS: Record<string, string> = {
  rate_limits: "Rate Limits",
  retention: "Data Retention",
  features: "Feature Flags",
  maintenance: "Maintenance Mode",
  pages: "Page Visibility",
};

const CATEGORY_ORDER = ["maintenance", "pages", "features", "rate_limits", "retention"];

function getCategoryIcon(category: string) {
  switch (category) {
    case "rate_limits":
      return <Shield className="h-4 w-4" />;
    case "retention":
      return <Clock className="h-4 w-4" />;
    case "features":
      return <ToggleLeft className="h-4 w-4" />;
    case "maintenance":
      return <AlertTriangle className="h-4 w-4" />;
    case "pages":
      return <ToggleRight className="h-4 w-4" />;
    default:
      return <Settings className="h-4 w-4" />;
  }
}

function formatLabel(key: string): string {
  const parts = key.split(".");
  const label = parts.length > 1 ? parts.slice(1).join(" ") : parts[0];
  return label
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<GroupedSettings>({});
  const [storageSummary, setStorageSummary] = useState<AdminStorageSummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingKeys, setSavingKeys] = useState<Set<string>>(new Set());

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAdminSettings();
      setSettings(res.settings ?? {});
      setStorageSummary(res.storage_summary ?? []);
      setEditValues({});
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load settings");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleToggle = async (setting: AdminSettingItem) => {
    const newValue = setting.value === "true" ? "false" : "true";
    setSavingKeys((prev) => new Set(prev).add(setting.key));
    try {
      await api.updateAdminSetting(setting.key, newValue);
      if (setting.key.startsWith("pages.")) invalidatePageVisibility();
      toast.success(`${formatLabel(setting.key)} updated`);
      await loadSettings();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to update setting");
    } finally {
      setSavingKeys((prev) => {
        const next = new Set(prev);
        next.delete(setting.key);
        return next;
      });
    }
  };

  const handleSave = async (setting: AdminSettingItem) => {
    const newValue = editValues[setting.key];
    if (newValue === undefined || newValue === setting.value) return;
    setSavingKeys((prev) => new Set(prev).add(setting.key));
    try {
      await api.updateAdminSetting(setting.key, newValue);
      toast.success(`${formatLabel(setting.key)} updated`);
      await loadSettings();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to update setting");
    } finally {
      setSavingKeys((prev) => {
        const next = new Set(prev);
        next.delete(setting.key);
        return next;
      });
    }
  };

  const startEdit = (key: string, currentValue: string) => {
    setEditValues((prev) => ({ ...prev, [key]: currentValue }));
  };

  const updateEditValue = (key: string, value: string) => {
    setEditValues((prev) => ({ ...prev, [key]: value }));
  };

  const isMaintenanceEnabled = Object.values(settings)
    .flat()
    .some(
      (s) =>
        s.key === "maintenance.enabled" &&
        s.value === "true"
    );

  const sortedCategories = CATEGORY_ORDER.filter((c) => settings[c]).concat(
    Object.keys(settings).filter((c) => !CATEGORY_ORDER.includes(c))
  );
  const retentionItems = settings.retention ?? [];

  return (
    <AdminLayout activePage="settings">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text-blue">
              System Settings
            </h1>
            <p className="text-muted-foreground font-mono text-[14px] mt-1">
              Global configuration for the platform
            </p>
          </div>
          <button
            onClick={loadSettings}
            disabled={loading}
            className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:bg-foreground hover:text-background transition-all flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-4 border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-[13px] font-mono text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
            <p className="text-[13px] font-mono text-muted-foreground">
              Loading settings...
            </p>
          </div>
        ) : sortedCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Settings className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-[16px] font-mono font-bold text-foreground">
              No settings found
            </p>
            <p className="text-[13px] font-mono text-muted-foreground mt-1">
              System settings have not been configured yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="border border-border bg-card/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
              <div className="grid gap-0 lg:grid-cols-2">
                <div className="px-6 py-5 border-b border-border lg:border-b-0 lg:border-r">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <h2 className="text-[16px] font-mono font-bold text-foreground">
                      Retention Windows
                    </h2>
                  </div>
                  {retentionItems.length === 0 ? (
                    <p className="text-[12px] font-mono text-muted-foreground">
                      No retention settings available.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {retentionItems.map((setting) => (
                        <div
                          key={setting.key}
                          className="flex items-center justify-between gap-4 border border-border/60 bg-background/50 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[12px] font-mono font-semibold text-foreground">
                              {formatLabel(setting.key)}
                            </p>
                            {setting.description && (
                              <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                                {setting.description}
                              </p>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[18px] font-mono font-bold text-foreground">
                              {setting.value}
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                              days
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="px-6 py-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    <h2 className="text-[16px] font-mono font-bold text-foreground">
                      Current Storage Signals
                    </h2>
                  </div>
                  {storageSummary.length === 0 ? (
                    <p className="text-[12px] font-mono text-muted-foreground">
                      No storage summary available.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {storageSummary.map((item) => (
                        <div
                          key={item.key}
                          className="border border-border/60 bg-background/50 px-3 py-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[12px] font-mono font-semibold text-foreground">
                                {item.label}
                              </p>
                              <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                                Retained for {item.retention_days} days
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[18px] font-mono font-bold text-foreground">
                                {formatCount(item.record_count)}
                              </p>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                records
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            <div className="border border-border/50 px-2.5 py-2">
                              <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                Older Than Window
                              </p>
                              <p className="text-[13px] font-mono font-semibold text-foreground mt-1">
                                {formatCount(item.expired_record_count)}
                              </p>
                            </div>
                            <div className="border border-border/50 px-2.5 py-2">
                              <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                Oldest Record
                              </p>
                              <p className="text-[12px] font-mono text-foreground mt-1">
                                {item.oldest_record_at
                                  ? formatDate(item.oldest_record_at)
                                  : "None"}
                              </p>
                            </div>
                            <div className="border border-border/50 px-2.5 py-2">
                              <p className="text-[10px] uppercase tracking-[0.15em] font-mono text-muted-foreground">
                                Newest Record
                              </p>
                              <p className="text-[12px] font-mono text-foreground mt-1">
                                {item.newest_record_at
                                  ? formatDate(item.newest_record_at)
                                  : "None"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {sortedCategories.map((category) => {
              const items = settings[category];
              const isMaintenance = category === "maintenance";
              const maintenanceActive = isMaintenance && isMaintenanceEnabled;

              return (
                <div
                  key={category}
                  className={`border bg-card/50 relative overflow-hidden ${
                    maintenanceActive
                      ? "border-amber-500/40"
                      : "border-border"
                  }`}
                >
                  {/* Gradient strip */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-[2px] ${
                      isMaintenance
                        ? "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"
                        : "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500"
                    }`}
                  />

                  {/* Category header */}
                  <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
                    <span
                      className={
                        maintenanceActive
                          ? "text-amber-400"
                          : "text-muted-foreground"
                      }
                    >
                      {getCategoryIcon(category)}
                    </span>
                    <span className="text-[16px] font-mono font-bold text-foreground">
                      {CATEGORY_LABELS[category] || category}
                    </span>
                    {maintenanceActive && (
                      <span className="ml-2 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        Active
                      </span>
                    )}
                  </div>

                  {/* Settings rows */}
                  <div className="divide-y divide-border">
                    {items.map((setting) => {
                      const isSaving = savingKeys.has(setting.key);
                      const isEditing = editValues[setting.key] !== undefined;
                      const editValue = editValues[setting.key] ?? setting.value;

                      return (
                        <div
                          key={setting.key}
                          className="px-6 py-4 flex items-start justify-between gap-6 hover:bg-muted/20 transition-colors"
                        >
                          {/* Label + description */}
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-mono font-semibold text-foreground">
                              {formatLabel(setting.key)}
                            </p>
                            {setting.description && (
                              <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                                {setting.description}
                              </p>
                            )}
                            {(setting.updated_by || setting.updated_at) && (
                              <p className="text-[11px] font-mono text-muted-foreground/60 mt-1">
                                {setting.updated_by
                                  ? `Last updated by ${setting.updated_by}`
                                  : "Last updated"}
                                {setting.updated_at
                                  ? ` at ${formatDate(setting.updated_at)}`
                                  : ""}
                              </p>
                            )}
                          </div>

                          {/* Edit control */}
                          <div className="flex items-center gap-2 shrink-0">
                            {isSaving ? (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            ) : setting.value_type === "bool" ? (
                              <button
                                onClick={() => handleToggle(setting)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  setting.value === "true"
                                    ? "bg-emerald-500"
                                    : "bg-muted"
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                                    setting.value === "true"
                                      ? "translate-x-6"
                                      : "translate-x-1"
                                  }`}
                                />
                              </button>
                            ) : (
                              <div className="flex items-center gap-2">
                                <input
                                  type={
                                    setting.value_type === "int" ||
                                    setting.value_type === "float"
                                      ? "number"
                                      : "text"
                                  }
                                  step={
                                    setting.value_type === "float"
                                      ? "0.01"
                                      : undefined
                                  }
                                  value={editValue}
                                  onFocus={() =>
                                    startEdit(setting.key, setting.value)
                                  }
                                  onChange={(e) =>
                                    updateEditValue(setting.key, e.target.value)
                                  }
                                  className="border border-border bg-background px-3 py-1.5 text-[13px] font-mono text-foreground w-[180px] focus:outline-none focus:border-blue-500/50"
                                />
                                {isEditing && editValue !== setting.value && (
                                  <button
                                    onClick={() => handleSave(setting)}
                                    className="border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.15em] font-mono text-muted-foreground hover:bg-foreground hover:text-background transition-all flex items-center gap-1.5"
                                  >
                                    <Save className="h-3 w-3" />
                                    Save
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
