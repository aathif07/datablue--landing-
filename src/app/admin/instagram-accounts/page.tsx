"use client";

import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { AlertCircle, KeyRound, Loader2, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";

interface InstagramAccount {
  id: string;
  label?: string | null;
  username: string;
  status: string;
  is_active: boolean;
  proxy_mode: string;
  has_proxy: boolean;
  has_session: boolean;
  last_login_at?: string | null;
  last_used_at?: string | null;
  last_success_at?: string | null;
  cooldown_until?: string | null;
  challenge_required_at?: string | null;
  last_error?: string | null;
  request_count: number;
  success_count: number;
  failure_count: number;
  requests_today: number;
  successes_today: number;
  failures_today: number;
  daily_reset_at?: string | null;
  consecutive_failures: number;
  max_requests_per_window: number;
  rate_window_seconds: number;
  daily_request_limit: number;
  cooldown_minutes: number;
  error_cooldown_minutes: number;
  max_consecutive_failures: number;
  priority: number;
  allowed_operations: string[];
}

const INSTAGRAM_OPERATIONS = [
  ["search", "User search"],
  ["hashtag_search", "Hashtag search"],
  ["hashtag_posts", "Hashtag posts"],
  ["posts", "User posts"],
  ["post", "Single post"],
  ["comments", "Comments"],
] as const;

interface InstagramSafetySettings {
  max_requests_per_window: number;
  rate_window_seconds: number;
  daily_request_limit: number;
  cooldown_minutes: number;
  error_cooldown_minutes: number;
  max_consecutive_failures: number;
  priority: number;
  allowed_operations: string[];
}

const defaultSafety: InstagramSafetySettings = {
  max_requests_per_window: 2,
  rate_window_seconds: 60,
  daily_request_limit: 100,
  cooldown_minutes: 10,
  error_cooldown_minutes: 30,
  max_consecutive_failures: 3,
  priority: 100,
  allowed_operations: INSTAGRAM_OPERATIONS.map(([value]) => value),
};

const statusClass = (status: string) => {
  if (status === "ready") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
  if (status === "challenge_required") return "border-amber-500/30 bg-amber-500/10 text-amber-400";
  if (status === "rate_limited" || status === "cooldown" || status === "daily_limit_reached") return "border-orange-500/30 bg-orange-500/10 text-orange-400";
  if (status === "disabled") return "border-muted bg-muted/20 text-muted-foreground";
  return "border-red-500/30 bg-red-500/10 text-red-400";
};

const fmtDate = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleString();
};

const isRetryBlocked = (account: InstagramAccount) => {
  if (account.status === "rate_limited" || account.status === "cooldown") return true;
  if (!account.cooldown_until) return false;
  return new Date(account.cooldown_until).getTime() > Date.now();
};

export default function AdminInstagramAccountsPage() {
  const [accounts, setAccounts] = useState<InstagramAccount[]>([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, ready: 0, challenged: 0, rate_limited: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [limitsAccount, setLimitsAccount] = useState<InstagramAccount | null>(null);
  const [challengeAccount, setChallengeAccount] = useState<InstagramAccount | null>(null);
  const [form, setForm] = useState({ username: "", password: "", label: "", proxy_mode: "direct", proxy_url: "", ...defaultSafety });
  const [limitsForm, setLimitsForm] = useState(defaultSafety);
  const [code, setCode] = useState("");

  useEffect(() => {
    loadAccounts();
  }, []);

  async function loadAccounts() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getInstagramAccounts();
      setAccounts(data.accounts ?? []);
      setSummary({
        total: data.total ?? 0,
        active: data.active ?? 0,
        ready: data.ready ?? 0,
        challenged: data.challenged ?? 0,
        rate_limited: data.rate_limited ?? 0,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load Instagram accounts");
    } finally {
      setLoading(false);
    }
  }

  async function addAccount() {
    if (!form.username.trim() || !form.password.trim()) {
      toast.error("Username and password are required");
      return;
    }
    setSaving(true);
    try {
      const result = await api.createInstagramAccount({
        username: form.username,
        password: form.password,
        label: form.label || undefined,
        proxy_mode: form.proxy_mode as "direct" | "sticky",
        proxy_url: form.proxy_mode === "sticky" ? form.proxy_url : undefined,
        max_requests_per_window: Number(form.max_requests_per_window),
        rate_window_seconds: Number(form.rate_window_seconds),
        daily_request_limit: Number(form.daily_request_limit),
        cooldown_minutes: Number(form.cooldown_minutes),
        error_cooldown_minutes: Number(form.error_cooldown_minutes),
        max_consecutive_failures: Number(form.max_consecutive_failures),
        priority: Number(form.priority),
        allowed_operations: form.allowed_operations,
      });
      toast[result.status === "ready" ? "success" : "warning"](result.message || "Account saved");
      setShowAdd(false);
      setForm({ username: "", password: "", label: "", proxy_mode: "direct", proxy_url: "", ...defaultSafety });
      await loadAccounts();
      if (result.status === "challenge_required") setChallengeAccount(result.account);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add account");
    } finally {
      setSaving(false);
    }
  }

  async function submitChallenge() {
    if (!challengeAccount || !code.trim()) return;
    setSaving(true);
    try {
      const result = await api.submitInstagramChallenge(challengeAccount.id, code);
      toast[result.status === "ready" ? "success" : "warning"](result.message || "Challenge submitted");
      setChallengeAccount(null);
      setCode("");
      await loadAccounts();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit challenge");
    } finally {
      setSaving(false);
    }
  }

  async function reconnect(account: InstagramAccount) {
    setSaving(true);
    try {
      const result = await api.reconnectInstagramAccount(account.id);
      toast[result.status === "ready" ? "success" : "warning"](result.message || "Reconnect attempted");
      await loadAccounts();
      if (result.status === "challenge_required") setChallengeAccount(result.account);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to reconnect");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAccount(account: InstagramAccount) {
    try {
      await api.updateInstagramAccount(account.id, { is_active: !account.is_active });
      toast.success(account.is_active ? "Account disabled" : "Account enabled");
      loadAccounts();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update account");
    }
  }

  function openLimits(account: InstagramAccount) {
    setLimitsAccount(account);
    setLimitsForm({
      max_requests_per_window: account.max_requests_per_window || defaultSafety.max_requests_per_window,
      rate_window_seconds: account.rate_window_seconds || defaultSafety.rate_window_seconds,
      daily_request_limit: account.daily_request_limit || defaultSafety.daily_request_limit,
      cooldown_minutes: account.cooldown_minutes || defaultSafety.cooldown_minutes,
      error_cooldown_minutes: account.error_cooldown_minutes || defaultSafety.error_cooldown_minutes,
      max_consecutive_failures: account.max_consecutive_failures || defaultSafety.max_consecutive_failures,
      priority: account.priority ?? defaultSafety.priority,
      allowed_operations: account.allowed_operations?.length ? account.allowed_operations : defaultSafety.allowed_operations,
    });
  }

  async function saveLimits() {
    if (!limitsAccount) return;
    setSaving(true);
    try {
      await api.updateInstagramAccount(limitsAccount.id, {
        max_requests_per_window: Number(limitsForm.max_requests_per_window),
        rate_window_seconds: Number(limitsForm.rate_window_seconds),
        daily_request_limit: Number(limitsForm.daily_request_limit),
        cooldown_minutes: Number(limitsForm.cooldown_minutes),
        error_cooldown_minutes: Number(limitsForm.error_cooldown_minutes),
        max_consecutive_failures: Number(limitsForm.max_consecutive_failures),
        priority: Number(limitsForm.priority),
        allowed_operations: limitsForm.allowed_operations,
      });
      toast.success("Instagram account limits updated");
      setLimitsAccount(null);
      await loadAccounts();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update limits");
    } finally {
      setSaving(false);
    }
  }

  async function clearSession(account: InstagramAccount) {
    try {
      await api.clearInstagramSession(account.id);
      toast.success("Session cleared");
      loadAccounts();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to clear session");
    }
  }

  async function deleteAccount(account: InstagramAccount) {
    if (!confirm(`Delete Instagram account @${account.username}?`)) return;
    try {
      await api.deleteInstagramAccount(account.id);
      toast.success("Account deleted");
      loadAccounts();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
    }
  }

  const cards = [
    ["Total", summary.total],
    ["Active", summary.active],
    ["Ready", summary.ready],
    ["Challenge", summary.challenged],
    ["Limited", summary.rate_limited],
  ];

  return (
    <AdminLayout activePage="instagram-accounts">
      <div className="px-6 md:px-10 max-w-full mx-auto pb-10">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-[36px] font-extrabold tracking-tight uppercase font-mono animate-gradient-text">
              Instagram Accounts
            </h1>
            <p className="mt-1 text-muted-foreground font-mono text-sm">
              Connect account sessions for Instagram Scraper Pool APIs. Direct mode is default; sticky proxy is optional.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadAccounts} disabled={loading} className="flex items-center gap-2 border border-border px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground hover:text-background transition-all disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Refresh
            </button>
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-foreground text-background px-4 py-2 text-[12px] uppercase tracking-[0.15em] font-mono hover:bg-foreground/90 transition-all">
              <Plus className="h-4 w-4" />
              Add Account
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {cards.map(([label, value]) => (
            <div key={label} className="border border-border bg-card/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">{label}</p>
              <p className="mt-2 text-2xl font-bold font-mono">{value}</p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm font-medium text-red-400 font-mono">{error}</p>
          </div>
        )}

        <div className="border border-border bg-card/50 overflow-x-auto">
          <div className="grid grid-cols-[1.2fr_130px_110px_170px_170px_1fr_310px] gap-4 px-5 py-3 border-b border-border bg-muted/30 text-[10px] font-mono uppercase tracking-[0.15em] text-muted-foreground">
            <span>Account</span>
            <span>Status</span>
            <span>Proxy</span>
            <span>Usage</span>
            <span>Limits</span>
            <span>Last Error</span>
            <span className="text-right">Actions</span>
          </div>
          {loading && accounts.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground font-mono animate-pulse">Loading accounts...</div>
          ) : accounts.length === 0 ? (
            <div className="p-14 flex flex-col items-center justify-center text-center">
              <ShieldCheck className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="font-mono font-bold">No Instagram accounts connected</p>
              <p className="text-sm text-muted-foreground font-mono mt-1">Add one account to enable posts, post detail, and comments APIs.</p>
            </div>
          ) : accounts.map((account) => (
            <div key={account.id} className="grid grid-cols-[1.2fr_130px_110px_170px_170px_1fr_310px] gap-4 items-center px-5 py-4 border-b border-border/60 last:border-0">
              <div>
                <p className="font-mono font-bold">@{account.username}</p>
                <p className="text-[11px] text-muted-foreground font-mono">{account.label || "No label"} | session {account.has_session ? "saved" : "missing"}</p>
              </div>
              <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-1 border w-fit ${statusClass(account.status)}`}>
                {account.status.replace(/_/g, " ")}
              </span>
              <span className="text-[12px] font-mono text-muted-foreground">
                {account.proxy_mode === "sticky" ? "Sticky" : "Direct"}
              </span>
              <div className="text-[12px] font-mono">
                <p>{account.success_count}/{account.request_count} ok</p>
                <p className="text-muted-foreground">Today {account.requests_today}/{account.daily_request_limit}</p>
                <p className="text-muted-foreground">Last {fmtDate(account.last_used_at)}</p>
              </div>
              <div className="text-[12px] font-mono">
                <p>{account.max_requests_per_window}/{account.rate_window_seconds}s</p>
                <p className="text-muted-foreground">P{account.priority} | fail {account.consecutive_failures}/{account.max_consecutive_failures}</p>
                <p className="text-muted-foreground">{account.allowed_operations?.length || 0} ops</p>
              </div>
              <p className="text-[12px] font-mono text-red-300 truncate" title={account.last_error || ""}>
                {account.last_error || "-"}
              </p>
              <div className="flex items-center justify-end gap-2">
                {account.status === "challenge_required" && (
                  <button onClick={() => setChallengeAccount(account)} className="h-8 px-2 text-[11px] font-mono border border-amber-500/40 text-amber-300">OTP</button>
                )}
                <button
                  onClick={() => reconnect(account)}
                  disabled={saving || isRetryBlocked(account)}
                  title={isRetryBlocked(account) ? `Retry after ${fmtDate(account.cooldown_until)}` : "Reconnect"}
                  className="h-8 px-2 text-[11px] font-mono border border-border hover:border-foreground/40 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reconnect
                </button>
                <button onClick={() => openLimits(account)} className="h-8 px-2 text-[11px] font-mono border border-border hover:border-foreground/40">Limits</button>
                <button onClick={() => toggleAccount(account)} className="h-8 px-2 text-[11px] font-mono border border-border hover:border-foreground/40">{account.is_active ? "Disable" : "Enable"}</button>
                <button onClick={() => clearSession(account)} className="h-8 px-2 text-[11px] font-mono border border-border hover:border-foreground/40">Clear</button>
                <button onClick={() => deleteAccount(account)} className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative z-10 w-full max-w-[520px] max-h-[90vh] overflow-y-auto border border-border bg-background mx-4">
            <div className="p-6 border-b border-border flex items-center gap-3">
              <KeyRound className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold font-mono">Connect Instagram Account</h2>
            </div>
            <div className="p-6 space-y-4">
              <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Label (optional)" className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary" />
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Instagram username" className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary" />
              <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" type="password" className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary" />
              <select value={form.proxy_mode} onChange={(e) => setForm({ ...form, proxy_mode: e.target.value })} className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary">
                <option value="direct">Direct / no proxy</option>
                <option value="sticky">Sticky proxy</option>
              </select>
              {form.proxy_mode === "sticky" && (
                <input value={form.proxy_url} onChange={(e) => setForm({ ...form, proxy_url: e.target.value })} placeholder="http://user:pass@host:port" className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary" />
              )}
              <div className="grid grid-cols-2 gap-3">
                <LimitInput label="Req / window" value={form.max_requests_per_window} onChange={(value) => setForm({ ...form, max_requests_per_window: value })} />
                <LimitInput label="Window seconds" value={form.rate_window_seconds} onChange={(value) => setForm({ ...form, rate_window_seconds: value })} />
                <LimitInput label="Daily cap" value={form.daily_request_limit} onChange={(value) => setForm({ ...form, daily_request_limit: value })} />
                <LimitInput label="Priority" value={form.priority} onChange={(value) => setForm({ ...form, priority: value })} />
              </div>
              <OperationPicker
                value={form.allowed_operations}
                onChange={(allowed_operations) => setForm({ ...form, allowed_operations })}
              />
              <p className="text-[12px] text-muted-foreground font-mono">Direct mode is recommended for the current account. Use sticky proxy only when the account was logged in from that same proxy identity.</p>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 border border-border font-mono text-xs uppercase tracking-[0.15em]">Cancel</button>
              <button onClick={addAccount} disabled={saving} className="px-4 py-2 bg-foreground text-background font-mono text-xs uppercase tracking-[0.15em] disabled:opacity-50">
                {saving ? "Connecting..." : "Connect"}
              </button>
            </div>
          </div>
        </div>
      )}

      {limitsAccount && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setLimitsAccount(null)} />
          <div className="relative z-10 w-full max-w-[640px] max-h-[90vh] overflow-y-auto border border-border bg-background mx-4">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-bold font-mono">Account Safety Limits</h2>
              <p className="text-sm text-muted-foreground font-mono mt-1">@{limitsAccount.username}</p>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <LimitInput label="Req / window" value={limitsForm.max_requests_per_window} onChange={(value) => setLimitsForm({ ...limitsForm, max_requests_per_window: value })} />
                <LimitInput label="Window seconds" value={limitsForm.rate_window_seconds} onChange={(value) => setLimitsForm({ ...limitsForm, rate_window_seconds: value })} />
                <LimitInput label="Daily cap" value={limitsForm.daily_request_limit} onChange={(value) => setLimitsForm({ ...limitsForm, daily_request_limit: value })} />
                <LimitInput label="Cooldown min" value={limitsForm.cooldown_minutes} onChange={(value) => setLimitsForm({ ...limitsForm, cooldown_minutes: value })} />
                <LimitInput label="Error cooldown min" value={limitsForm.error_cooldown_minutes} onChange={(value) => setLimitsForm({ ...limitsForm, error_cooldown_minutes: value })} />
                <LimitInput label="Max failures" value={limitsForm.max_consecutive_failures} onChange={(value) => setLimitsForm({ ...limitsForm, max_consecutive_failures: value })} />
                <LimitInput label="Priority" value={limitsForm.priority} onChange={(value) => setLimitsForm({ ...limitsForm, priority: value })} />
              </div>
              <OperationPicker
                value={limitsForm.allowed_operations}
                onChange={(allowed_operations) => setLimitsForm({ ...limitsForm, allowed_operations })}
              />
              <p className="text-[12px] text-muted-foreground font-mono">
                Higher priority accounts are selected first, but the pool still avoids cooldown, daily-cap, and operation-disabled accounts.
              </p>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button onClick={() => setLimitsAccount(null)} className="px-4 py-2 border border-border font-mono text-xs uppercase tracking-[0.15em]">Cancel</button>
              <button onClick={saveLimits} disabled={saving} className="px-4 py-2 bg-foreground text-background font-mono text-xs uppercase tracking-[0.15em] disabled:opacity-50">
                {saving ? "Saving..." : "Save Limits"}
              </button>
            </div>
          </div>
        </div>
      )}

      {challengeAccount && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setChallengeAccount(null)} />
          <div className="relative z-10 w-full max-w-[420px] border border-border bg-background mx-4">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-bold font-mono">Submit Instagram OTP</h2>
              <p className="text-sm text-muted-foreground font-mono mt-1">@{challengeAccount.username} is waiting for a challenge code.</p>
            </div>
            <div className="p-6">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="6 digit code" className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary" />
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button onClick={() => setChallengeAccount(null)} className="px-4 py-2 border border-border font-mono text-xs uppercase tracking-[0.15em]">Cancel</button>
              <button onClick={submitChallenge} disabled={saving} className="px-4 py-2 bg-foreground text-background font-mono text-xs uppercase tracking-[0.15em] disabled:opacity-50">
                {saving ? "Submitting..." : "Submit OTP"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function LimitInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-mono">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full bg-background border border-border px-3 py-2 font-mono text-sm outline-none focus:border-primary"
      />
    </label>
  );
}

function OperationPicker({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const toggle = (operation: string) => {
    if (value.includes(operation)) {
      onChange(value.filter((item) => item !== operation));
      return;
    }
    onChange([...value, operation]);
  };

  return (
    <div>
      <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-mono">Allowed Operations</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {INSTAGRAM_OPERATIONS.map(([operation, label]) => (
          <button
            key={operation}
            type="button"
            onClick={() => toggle(operation)}
            className={`border px-3 py-2 text-left text-[12px] font-mono ${
              value.includes(operation)
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-border text-muted-foreground"
            }`}
          >
            {value.includes(operation) ? "[on]" : "[off]"} {label}
          </button>
        ))}
      </div>
    </div>
  );
}
