"use client";

import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Loader2,
  RefreshCw,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  Megaphone,
  X,
  Eye,
  EyeOff,
  Bell,
  Calendar,
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  is_active: boolean;
  dismissible: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_by_email: string | null;
  created_at: string;
  updated_at: string;
}

interface AnnouncementFormData {
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  is_active: boolean;
  dismissible: boolean;
  starts_at: string;
  ends_at: string;
}

const ANNOUNCEMENT_TYPES = ["info", "warning", "success", "error"] as const;

const TYPE_COLORS: Record<
  string,
  { badge: string; gradient: string; border: string }
> = {
  info: {
    badge: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    gradient: "from-blue-400 to-blue-500",
    border: "border-blue-500/30",
  },
  warning: {
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    gradient: "from-amber-400 to-amber-500",
    border: "border-amber-500/30",
  },
  success: {
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    gradient: "from-emerald-400 to-emerald-500",
    border: "border-emerald-500/30",
  },
  error: {
    badge: "bg-red-500/15 text-red-400 border-red-500/30",
    gradient: "from-red-400 to-red-500",
    border: "border-red-500/30",
  },
};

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

function toDatetimeLocal(dateStr: string | null): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

function emptyForm(): AnnouncementFormData {
  return {
    title: "",
    message: "",
    type: "info",
    is_active: true,
    dismissible: true,
    starts_at: "",
    ends_at: "",
  };
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<AnnouncementFormData>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function loadAnnouncements() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getAdminAnnouncements();
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError(e.message || "Failed to load announcements");
      }
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setFormData(emptyForm());
    setShowCreateForm(true);
  }

  function openEdit(announcement: Announcement) {
    setShowCreateForm(false);
    setEditingId(announcement.id);
    setFormData({
      title: announcement.title,
      message: announcement.message,
      type: announcement.type,
      is_active: announcement.is_active,
      dismissible: announcement.dismissible,
      starts_at: toDatetimeLocal(announcement.starts_at),
      ends_at: toDatetimeLocal(announcement.ends_at),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setShowCreateForm(false);
    setFormData(emptyForm());
  }

  async function handleCreate() {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error("Title and message are required");
      return;
    }
    setSaving(true);
    try {
      const payload: {
        title: string; message: string; type?: string;
        is_active?: boolean; dismissible?: boolean;
        starts_at?: string; ends_at?: string;
      } = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        is_active: formData.is_active,
        dismissible: formData.dismissible,
      };
      if (formData.starts_at) payload.starts_at = new Date(formData.starts_at).toISOString();
      if (formData.ends_at) payload.ends_at = new Date(formData.ends_at).toISOString();
      await api.createAdminAnnouncement(payload);
      toast.success("Announcement created successfully");
      setShowCreateForm(false);
      setFormData(emptyForm());
      loadAnnouncements();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to create announcement");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate() {
    if (!editingId) return;
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error("Title and message are required");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        is_active: formData.is_active,
        dismissible: formData.dismissible,
      };
      if (formData.starts_at) {
        payload.starts_at = new Date(formData.starts_at).toISOString();
      } else {
        payload.starts_at = null;
      }
      if (formData.ends_at) {
        payload.ends_at = new Date(formData.ends_at).toISOString();
      } else {
        payload.ends_at = null;
      }
      await api.updateAdminAnnouncement(editingId, payload);
      toast.success("Announcement updated successfully");
      setEditingId(null);
      setFormData(emptyForm());
      loadAnnouncements();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to update announcement");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) {
      setDeletingId(id);
      return;
    }
    try {
      await api.deleteAdminAnnouncement(id);
      toast.success("Announcement deleted successfully");
      setDeletingId(null);
      loadAnnouncements();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to delete announcement");
      setDeletingId(null);
    }
  }

  function updateFormField(field: string, value: unknown) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function renderForm(isEdit: boolean) {
    return (
      <div className="border border-border bg-card/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-[16px] font-bold text-foreground font-mono">
                {isEdit ? "Edit Announcement" : "New Announcement"}
              </h3>
            </div>
            <button
              onClick={cancelEdit}
              className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateFormField("title", e.target.value)}
                placeholder="Announcement title"
                className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30"
              />
            </div>

            {/* Message */}
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                Message
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => updateFormField("message", e.target.value)}
                placeholder="Announcement message content"
                rows={3}
                className="w-full bg-transparent border border-border px-3 py-2 text-[13px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/30 resize-y"
              />
            </div>

            {/* Type + Toggles */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => updateFormField("type", e.target.value)}
                  className="h-10 w-full bg-background border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                >
                  {ANNOUNCEMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 h-10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => updateFormField("is_active", e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-[13px] font-mono text-foreground">Active</span>
                </label>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 h-10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.dismissible}
                    onChange={(e) => updateFormField("dismissible", e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-[13px] font-mono text-foreground">Dismissible</span>
                </label>
              </div>
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  Starts At (optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.starts_at}
                  onChange={(e) => updateFormField("starts_at", e.target.value)}
                  className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block mb-1">
                  Ends At (optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.ends_at}
                  onChange={(e) => updateFormField("ends_at", e.target.value)}
                  className="h-10 w-full bg-transparent border border-border px-3 text-[13px] font-mono text-foreground focus:outline-none focus:border-foreground/30"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={cancelEdit}
                className="border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono text-foreground hover:bg-foreground hover:text-background transition-all"
              >
                Cancel
              </button>
              <button
                onClick={isEdit ? handleUpdate : handleCreate}
                disabled={saving}
                className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout activePage="announcements">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Announcements
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Manage platform-wide announcements and banners
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadAnnouncements}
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
              Create Announcement
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400 font-mono">
                Failed to load announcements
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Create Form */}
        {showCreateForm && (
          <div className="mb-6">{renderForm(false)}</div>
        )}

        {/* Loading skeleton */}
        {loading && announcements.length === 0 && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border border-border bg-card/50 p-6">
                <div className="flex items-start gap-3">
                  <div className="h-5 w-16 bg-muted animate-pulse" />
                  <div className="flex-1">
                    <div className="h-5 w-48 bg-muted animate-pulse mb-2" />
                    <div className="h-4 w-full bg-muted animate-pulse mb-2" />
                    <div className="h-4 w-3/4 bg-muted animate-pulse mb-4" />
                    <div className="flex gap-3">
                      <div className="h-4 w-24 bg-muted animate-pulse" />
                      <div className="h-4 w-32 bg-muted animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && announcements.length === 0 && !error && (
          <div className="border border-border bg-card/50 p-16 flex flex-col items-center justify-center text-center">
            <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-[16px] font-mono font-bold text-foreground">
              No announcements found
            </p>
            <p className="text-[13px] font-mono text-muted-foreground mt-1">
              Create your first announcement to get started.
            </p>
            <button
              onClick={openCreate}
              className="mt-4 flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Create Announcement
            </button>
          </div>
        )}

        {/* Announcement Cards */}
        {announcements.length > 0 && (
          <div className="space-y-4">
            {announcements.map((announcement) => {
              const colors = TYPE_COLORS[announcement.type] || TYPE_COLORS.info;
              const isEditing = editingId === announcement.id;

              if (isEditing) {
                return (
                  <div key={announcement.id}>{renderForm(true)}</div>
                );
              }

              return (
                <div
                  key={announcement.id}
                  className={`border bg-card/50 relative overflow-hidden transition-all ${
                    announcement.is_active ? "border-border" : "border-border/50 opacity-60"
                  }`}
                >
                  {/* Top gradient bar */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${colors.gradient}`}
                  />

                  <div className="p-5">
                    {/* Card header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {/* Type badge */}
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 border shrink-0 mt-0.5 ${colors.badge}`}
                        >
                          {announcement.type}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-[16px] font-bold text-foreground font-mono">
                            {announcement.title}
                          </h3>
                          <p className="text-[13px] font-mono text-muted-foreground mt-1 whitespace-pre-wrap break-words">
                            {announcement.message}
                          </p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 shrink-0 ml-3">
                        <button
                          onClick={() => openEdit(announcement)}
                          className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
                          title="Edit announcement"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(announcement.id)}
                          onBlur={() => {
                            if (deletingId === announcement.id) {
                              setTimeout(() => setDeletingId(null), 200);
                            }
                          }}
                          className={`h-8 w-8 grid place-items-center transition-colors ${
                            deletingId === announcement.id
                              ? "text-red-400 bg-red-500/10"
                              : "text-muted-foreground hover:text-red-400"
                          }`}
                          title={
                            deletingId === announcement.id
                              ? "Click again to confirm delete"
                              : "Delete announcement"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border/40">
                      {/* Active status */}
                      <span
                        className={`flex items-center gap-1.5 text-[11px] font-mono ${
                          announcement.is_active
                            ? "text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {announcement.is_active ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                        {announcement.is_active ? "Active" : "Inactive"}
                      </span>

                      {/* Dismissible */}
                      {announcement.dismissible && (
                        <span className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
                          <Bell className="h-3.5 w-3.5" />
                          Dismissible
                        </span>
                      )}

                      {/* Date range */}
                      {(announcement.starts_at || announcement.ends_at) && (
                        <span className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {announcement.starts_at
                            ? formatDate(announcement.starts_at)
                            : "..."}
                          {" - "}
                          {announcement.ends_at
                            ? formatDate(announcement.ends_at)
                            : "..."}
                        </span>
                      )}

                      {/* Created by */}
                      {announcement.created_by_email && (
                        <span className="text-[11px] font-mono text-muted-foreground/60">
                          by {announcement.created_by_email}
                        </span>
                      )}

                      {/* Timestamps */}
                      <span className="text-[11px] font-mono text-muted-foreground/40 ml-auto">
                        Created {formatDate(announcement.created_at)}
                        {announcement.updated_at !== announcement.created_at && (
                          <> &middot; Updated {formatDate(announcement.updated_at)}</>
                        )}
                      </span>
                    </div>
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
