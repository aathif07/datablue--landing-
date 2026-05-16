// All requests go through the Next.js proxy rewrite (/api/* → backend).
// This keeps cookies on the same origin as the frontend, enabling HttpOnly cookie auth.
const API_PREFIX = "/api";

export interface AdminSettingItem {
  key: string;
  value: string;
  value_type: string;
  category: string;
  description: string | null;
  updated_by: string | null;
  updated_at: string;
}

export interface AdminStorageSummaryItem {
  key: string;
  label: string;
  retention_key: string;
  retention_days: number;
  record_count: number;
  expired_record_count: number;
  oldest_record_at: string | null;
  newest_record_at: string | null;
}

export interface AdminSettingsResponse {
  settings: Record<string, AdminSettingItem[]>;
  storage_summary: AdminStorageSummaryItem[];
}

export interface AdminTopError {
  message: string;
  count: number;
  last_seen: string;
  job_types: string[];
}

export interface AdminDomainFailure {
  domain: string;
  failures: number;
  total: number;
  error_rate: number;
}

export interface AdminFailureTrendEntry {
  date: string;
  failed: number;
  total: number;
  rate: number;
}

export interface AdminErrorByType {
  job_type: string;
  failed: number;
  total: number;
  rate: number;
}

export interface AdminErrorBreakdownItem {
  label?: string;
  name?: string;
  key?: string;
  value?: string;
  code?: string;
  type?: string;
  category?: string;
  status?: string;
  provider?: string;
  source?: string;
  stage?: string;
  reason?: string;
  count?: number;
  failed?: number;
  total?: number;
  rate?: number;
  error_rate?: number;
  last_seen?: string | null;
  job_types?: string[];
  domains?: string[];
}

export interface AdminErrorAnalyticsResponse {
  total_failed: number;
  total_jobs: number;
  error_rate: number;
  top_errors: AdminTopError[];
  domain_failures: AdminDomainFailure[];
  failure_trend: AdminFailureTrendEntry[];
  error_by_type: AdminErrorByType[];
  error_breakdown?: AdminErrorBreakdownItem[];
  failure_breakdown?: AdminErrorBreakdownItem[];
  error_groups?: AdminErrorBreakdownItem[];
  error_codes?: AdminErrorBreakdownItem[];
  provider_breakdown?: AdminErrorBreakdownItem[];
  source_breakdown?: AdminErrorBreakdownItem[];
  stage_breakdown?: AdminErrorBreakdownItem[];
  status_breakdown?: AdminErrorBreakdownItem[];
}

export interface AdminOpsAlert {
  severity: "info" | "warn" | "critical";
  code: string;
  title: string;
  message: string;
  link?: string | null;
}

export interface AdminOpsSummaryResponse {
  generated_at: string;
  overall_status: "healthy" | "degraded" | "critical";
  maintenance_enabled: boolean;
  active_alerts: AdminOpsAlert[];
  component_status: Record<string, string>;
  total_workers: number;
  online_workers: number;
  queue_backlog_total: number;
  queue_lengths: Record<string, number>;
  recent_failures_24h: number;
  recent_failure_rate_24h: number;
  browser_pool_mode: string;
}

export interface AdminHealthDetailedResponse {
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
    mode?: string;
    chromium_total?: number;
    chromium_available?: number;
    firefox_total?: number;
    firefox_available?: number;
    active_contexts?: number;
  };
}

export interface AdminWorkersResponse {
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

class ApiClient {
  // In-memory token — used as fallback for Authorization header (e.g. API keys).
  // Browser sessions rely on the HttpOnly wh_token cookie set by the backend.
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  /** Set an impersonation token that persists in sessionStorage (tab-scoped). */
  setImpersonationToken(token: string) {
    this.token = token;
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("wh_impersonate_token", token);
    }
  }

  clearImpersonationToken() {
    this.token = null;
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("wh_impersonate_token");
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    // Check sessionStorage for impersonation token (persists across navigations within tab)
    if (typeof sessionStorage !== "undefined") {
      const imp = sessionStorage.getItem("wh_impersonate_token");
      if (imp) {
        this.token = imp;
        return imp;
      }
    }
    // Fallback: read wh_token from cookie (set by new landing login page)
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(?:^|;\s*)wh_token=([^;]*)/);
      if (match?.[1]) return match[1];
    }
    return null;
  }

  async clearToken() {
    this.token = null;
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem("wh_impersonate_token");
    }
    // Ask the backend to clear the HttpOnly cookie (we can't do it from JS).
    await this.request("/v1/auth/logout", { method: "POST" }).catch(() => {});
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    // Include Authorization header only when an explicit token is set (e.g. API key auth).
    // Cookie auth is automatic via `credentials: "include"`.
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_PREFIX}${path}`, {
      ...options,
      headers,
      credentials: "include",
      signal: options.signal ?? AbortSignal.timeout(
        path.startsWith("/v1/data/") || path.startsWith("/v1/crawl") || path.startsWith("/v1/search")
          ? 120_000  // 2 min for data APIs, crawl, search (Google SERP pagination is slow)
          : 30_000   // 30s default for everything else
      ),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: "Request failed" }));
      if (res.status === 401) {
        // Do not auto-redirect for auth/session-check endpoints — callers handle the 401 themselves
        const skipRedirect =
          path.startsWith("/v1/auth/login") ||
          path.startsWith("/v1/auth/register") ||
          path === "/v1/auth/me";
        if (!skipRedirect) {
          const wasImpersonating = typeof sessionStorage !== "undefined" && !!sessionStorage.getItem("wh_impersonate_token");
          this.token = null;
          if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("wh_impersonate_token");
          if (typeof window !== "undefined") {
            window.location.href = wasImpersonating ? "/admin/users" : "/auth/login";
          }
        }
      }
      const detail = error.detail;
      const message = Array.isArray(detail)
        ? detail.map((e: any) => e.msg ?? String(e)).join("; ")
        : (typeof detail === "string" ? detail : null) ?? `HTTP ${res.status}`;
      const err: any = new Error(message);
      err.status = res.status;
      if (res.status === 429) {
        err.retryAfter = parseInt(res.headers.get("Retry-After") || "60", 10);
      }
      throw err;
    }

    return res.json();
  }

  private async downloadFile(path: string, filename: string) {
    const res = await fetch(`${API_PREFIX}${path}`, { credentials: "include" });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: "Export failed" }));
      throw new Error(error.detail || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── Auth ──────────────────────────────────────────────────
  async register(email: string, password: string, name?: string) {
    return this.request<{ access_token: string }>("/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });
  }

  async login(email: string, password: string) {
    return this.request<{ access_token: string }>("/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe() {
    return this.request<{ id: string; email: string; name: string; is_verified: boolean; role?: string; status?: string; plan?: string; plan_display_name?: string | null; plan_features?: Record<string, boolean> | null; last_login_at?: string }>("/v1/auth/me");
  }

  /** Fetch profile without triggering 401 redirect — safe to call during login */
  async getMeDirect(): Promise<{ id: string; email: string; name: string; is_verified: boolean; role?: string; status?: string; plan?: string }> {
    const res = await fetch(`${API_PREFIX}/v1/auth/me`, { credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async forgotPassword(email: string) {
    return this.request<{ message: string; token: string | null }>("/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, new_password: string) {
    return this.request<{ success: boolean; message: string }>("/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, new_password }),
    });
  }

  async verifyEmail(token: string) {
    return this.request<{ message: string; verified: boolean }>("/v1/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  // ── API Keys ──────────────────────────────────────────────
  async createApiKey(name?: string) {
    return this.request<{ id: string; full_key: string; key_prefix: string }>("/v1/auth/api-keys", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  }

  async listApiKeys() {
    return this.request<Array<{ id: string; key_prefix: string; name: string; is_active: boolean; created_at: string }>>("/v1/auth/api-keys");
  }

  async revokeApiKey(keyId: string) {
    return this.request(`/v1/auth/api-keys/${keyId}`, { method: "DELETE" });
  }

  // ── Scrape ────────────────────────────────────────────────
  async scrape(params: {
    url: string;
    formats?: string[];
    only_main_content?: boolean;
    wait_for?: number;
    extract?: { prompt?: string; schema_?: object };
    use_proxy?: boolean;
    headers?: Record<string, string>;
    cookies?: Record<string, string>;
    mobile?: boolean;
    mobile_device?: string;
  }) {
    return this.request<{ success: boolean; data: any; error?: string; error_code?: string; job_id?: string }>("/v1/scrape", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async getScrapeStatus(jobId: string) {
    return this.request<{
      success: boolean; job_id: string; status: string;
      total_pages: number; completed_pages: number;
      data?: Array<{
        url: string; markdown?: string; html?: string; links?: string[];
        links_detail?: any; screenshot?: string; structured_data?: any;
        headings?: any[]; images?: any[]; extract?: any; metadata?: any;
      }>;
      error?: string;
    }>(`/v1/scrape/${jobId}`);
  }

  async downloadScrapeExport(
    jobId: string,
    format: "zip" | "json" | "csv" | "jsonl" | "trainpack",
    trainpackParams?: { profile?: string; chunk_size?: number; chunk_overlap?: number; min_quality?: number; redact_pii?: boolean; dedup?: string },
  ) {
    const ext = format === "zip" ? "zip" : format === "csv" ? "csv" : "jsonl";
    let url = `/v1/scrape/${jobId}/export?format=${format}`;
    if (format === "trainpack" && trainpackParams) {
      const p = trainpackParams;
      if (p.profile) url += `&profile=${p.profile}`;
      if (p.chunk_size != null) url += `&chunk_size=${p.chunk_size}`;
      if (p.chunk_overlap != null) url += `&chunk_overlap=${p.chunk_overlap}`;
      if (p.min_quality != null) url += `&min_quality=${p.min_quality}`;
      if (p.redact_pii) url += `&redact_pii=true`;
      if (p.dedup) url += `&dedup=${p.dedup}`;
    }
    const filename = format === "trainpack" ? `trainpack-scrape-${jobId.slice(0, 8)}.jsonl` : `scrape-${jobId.slice(0, 8)}.${ext}`;
    await this.downloadFile(url, filename);
  }

  // ── Crawl ─────────────────────────────────────────────────
  async startCrawl(params: {
    url: string;
    max_pages?: number;
    max_depth?: number;
    concurrency?: number;
    include_paths?: string[];
    exclude_paths?: string[];
    scrape_options?: object;
    extract?: { prompt?: string; schema_?: object };
    use_proxy?: boolean;
    webhook_url?: string;
    webhook_secret?: string;
  }) {
    return this.request<{ success: boolean; job_id: string }>("/v1/crawl", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async getCrawlStatus(jobId: string, page: number = 1, perPage: number = 20) {
    return this.request<{
      success: boolean; job_id: string; status: string;
      total_pages: number; completed_pages: number;
      total_results: number; page: number; per_page: number;
      data?: Array<{
        url: string; markdown?: string; html?: string; links?: string[];
        links_detail?: any; screenshot?: string; structured_data?: any;
        headings?: any[]; images?: any[]; extract?: any; metadata?: any;
      }>;
    }>(`/v1/crawl/${jobId}?page=${page}&per_page=${perPage}`);
  }

  async cancelCrawl(jobId: string) {
    return this.request(`/v1/crawl/${jobId}`, { method: "DELETE" });
  }

  async downloadCrawlExport(
    jobId: string,
    format: "zip" | "json" | "csv" | "jsonl" | "trainpack",
    trainpackParams?: { profile?: string; chunk_size?: number; chunk_overlap?: number; min_quality?: number; redact_pii?: boolean; dedup?: string },
  ) {
    const ext = format === "zip" ? "zip" : format === "csv" ? "csv" : "jsonl";
    let url = `/v1/crawl/${jobId}/export?format=${format}`;
    if (format === "trainpack" && trainpackParams) {
      const p = trainpackParams;
      if (p.profile) url += `&profile=${p.profile}`;
      if (p.chunk_size != null) url += `&chunk_size=${p.chunk_size}`;
      if (p.chunk_overlap != null) url += `&chunk_overlap=${p.chunk_overlap}`;
      if (p.min_quality != null) url += `&min_quality=${p.min_quality}`;
      if (p.redact_pii) url += `&redact_pii=true`;
      if (p.dedup) url += `&dedup=${p.dedup}`;
    }
    const filename = format === "trainpack" ? `trainpack-crawl-${jobId.slice(0, 8)}.jsonl` : `crawl-${jobId.slice(0, 8)}.${ext}`;
    await this.downloadFile(url, filename);
  }

  // ── Map ───────────────────────────────────────────────────
  async mapSite(params: {
    url: string;
    search?: string;
    limit?: number;
    include_subdomains?: boolean;
    use_sitemap?: boolean;
  }) {
    return this.request<{
      success: boolean; total: number;
      links: Array<{ url: string; title?: string; description?: string; lastmod?: string; priority?: number }>;
      job_id?: string;
    }>("/v1/map", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async getMapStatus(jobId: string) {
    return this.request<{
      success: boolean; job_id: string; status: string; url: string; total: number;
      links: Array<{ url: string; title?: string; description?: string; lastmod?: string; priority?: number }>;
      error?: string;
    }>(`/v1/map/${jobId}`);
  }

  async downloadMapExport(jobId: string, format: "json" | "csv" | "jsonl") {
    const ext = format === "csv" ? "csv" : format === "jsonl" ? "jsonl" : "json";
    await this.downloadFile(`/v1/map/${jobId}/export?format=${format}`, `map-${jobId.slice(0, 8)}.${ext}`);
  }

  // ── Search ────────────────────────────────────────────────
  async startSearch(params: {
    query: string;
    num_results?: number;
    engine?: string;
    google_api_key?: string;
    google_cx?: string;
    brave_api_key?: string;
    formats?: string[];
    only_main_content?: boolean;
    extract?: { prompt?: string; schema_?: object };
    use_proxy?: boolean;
    mobile?: boolean;
    mobile_device?: string;
    webhook_url?: string;
    webhook_secret?: string;
  }) {
    return this.request<{ success: boolean; job_id: string; status: string }>("/v1/search", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async getSearchStatus(jobId: string) {
    return this.request<{
      success: boolean; job_id: string; status: string; query?: string;
      total_results: number; completed_results: number;
      data?: Array<{
        url: string; title?: string; snippet?: string; success: boolean;
        markdown?: string; html?: string; links?: string[];
        links_detail?: any; screenshot?: string; structured_data?: any;
        headings?: any[]; images?: any[]; extract?: any;
        metadata?: any; error?: string;
      }>;
      error?: string;
    }>(`/v1/search/${jobId}`);
  }

  async downloadSearchExport(jobId: string, format: "zip" | "json" | "csv" | "jsonl") {
    const ext = format === "zip" ? "zip" : format === "csv" ? "csv" : format === "jsonl" ? "jsonl" : "json";
    await this.downloadFile(`/v1/search/${jobId}/export?format=${format}`, `search-${jobId.slice(0, 8)}.${ext}`);
  }

  // ── Extract ───────────────────────────────────────────────
  async extract(params: {
    content?: string;
    html?: string;
    url?: string;
    urls?: string[];
    prompt?: string;
    schema_?: object;
    provider?: string;
    only_main_content?: boolean;
    use_proxy?: boolean;
  }) {
    return this.request<{
      success: boolean;
      data?: { url?: string; extract?: any; content_length?: number; error?: string } | Array<{ url?: string; extract?: any; content_length?: number; error?: string }>;
      error?: string;
      job_id?: string;
    }>("/v1/extract", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // ── Job Result Detail (on-demand screenshot loading) ─────
  async getJobResultDetail(jobId: string, resultId: string) {
    return this.request<{
      id: string; url: string; markdown?: string; html?: string;
      links?: string[]; links_detail?: any; screenshot?: string;
      structured_data?: any; headings?: any[]; images?: any[];
      extract?: any; metadata?: any;
    }>(`/v1/jobs/${jobId}/results/${resultId}`);
  }

  async getExtractStatus(jobId: string) {
    return this.request<{
      success: boolean; job_id: string; status: string;
      total_urls: number; completed_urls: number;
      data?: Array<{ url?: string; extract?: any; content_length?: number; error?: string }>;
      error?: string;
    }>(`/v1/extract/${jobId}`);
  }

  // ── Monitors ──────────────────────────────────────────────
  async createMonitor(params: {
    name: string;
    url: string;
    check_interval_minutes?: number;
    css_selector?: string;
    notify_on?: string;
    keywords?: string[];
    webhook_url?: string;
    webhook_secret?: string;
    threshold?: number;
  }) {
    return this.request<{ success: boolean; monitor: any }>("/v1/monitors", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async listMonitors(activeOnly?: boolean) {
    const qs = activeOnly ? "?active_only=true" : "";
    return this.request<{ success: boolean; monitors: any[]; total: number }>(`/v1/monitors${qs}`);
  }

  async getMonitor(monitorId: string) {
    return this.request<{ success: boolean; monitor: any }>(`/v1/monitors/${monitorId}`);
  }

  async updateMonitor(monitorId: string, params: {
    name?: string;
    check_interval_minutes?: number;
    css_selector?: string;
    notify_on?: string;
    keywords?: string[];
    webhook_url?: string;
    is_active?: boolean;
    threshold?: number;
  }) {
    return this.request<{ success: boolean; monitor: any }>(`/v1/monitors/${monitorId}`, {
      method: "PATCH",
      body: JSON.stringify(params),
    });
  }

  async deleteMonitor(monitorId: string) {
    return this.request(`/v1/monitors/${monitorId}`, { method: "DELETE" });
  }

  async triggerMonitorCheck(monitorId: string) {
    return this.request<{ success: boolean }>(`/v1/monitors/${monitorId}/check`, { method: "POST" });
  }

  async getMonitorHistory(monitorId: string, limit = 50, offset = 0) {
    return this.request<{
      success: boolean; monitor_id: string;
      checks: Array<{
        id: string; checked_at: string; status_code: number;
        content_hash: string; has_changed: boolean;
        change_detail?: any; word_count: number; response_time_ms: number;
      }>;
      total: number;
    }>(`/v1/monitors/${monitorId}/history?limit=${limit}&offset=${offset}`);
  }

  // ── Webhooks ──────────────────────────────────────────────
  async listWebhookDeliveries(params: {
    limit?: number;
    offset?: number;
    event?: string;
    success?: boolean;
    job_id?: string;
  } = {}) {
    const query = new URLSearchParams();
    if (params.limit) query.set("limit", String(params.limit));
    if (params.offset) query.set("offset", String(params.offset));
    if (params.event) query.set("event", params.event);
    if (params.success !== undefined) query.set("success", String(params.success));
    if (params.job_id) query.set("job_id", params.job_id);
    const qs = query.toString();
    return this.request<{
      success: boolean;
      deliveries: Array<{
        id: string; job_id?: string; url: string; event: string;
        payload: any; status_code?: number; response_body?: string;
        response_time_ms?: number; success: boolean; attempt: number;
        max_attempts: number; error?: string; created_at: string;
      }>;
      total: number;
    }>(`/v1/webhooks/deliveries${qs ? `?${qs}` : ""}`);
  }

  async getWebhookDelivery(deliveryId: string) {
    return this.request<{ success: boolean; delivery: any }>(`/v1/webhooks/deliveries/${deliveryId}`);
  }

  async testWebhook(url: string, secret?: string) {
    const query = new URLSearchParams({ url });
    if (secret) query.set("secret", secret);
    return this.request<{
      success: boolean;
      test_result: {
        success: boolean; status_code?: number; response_body?: string;
        response_time_ms: number; error?: string;
      };
    }>(`/v1/webhooks/test?${query.toString()}`, { method: "POST" });
  }

  async getWebhookStats() {
    return this.request<{
      success: boolean;
      stats: {
        total_deliveries: number; successful: number; failed: number;
        success_rate: number; avg_response_time_ms: number;
        events_breakdown: Record<string, number>;
      };
    }>("/v1/webhooks/stats");
  }

  // ── Settings / BYOK ───────────────────────────────────────
  async saveLlmKey(params: { provider: string; api_key: string; model?: string; is_default?: boolean }) {
    return this.request("/v1/settings/llm-keys", { method: "PUT", body: JSON.stringify(params) });
  }

  async listLlmKeys() {
    return this.request<{ keys: Array<{ id: string; provider: string; model?: string; is_default: boolean; key_preview: string; created_at: string }> }>("/v1/settings/llm-keys");
  }

  async deleteLlmKey(keyId: string) {
    return this.request(`/v1/settings/llm-keys/${keyId}`, { method: "DELETE" });
  }

  // ── Proxy ─────────────────────────────────────────────────
  async addProxies(proxies: string[], proxyType: string = "http") {
    return this.request<{ proxies: Array<{ id: string; proxy_url_masked: string; proxy_type: string; label: string | null; is_active: boolean; created_at: string }>; total: number }>("/v1/settings/proxies", {
      method: "POST",
      body: JSON.stringify({ proxies, proxy_type: proxyType }),
    });
  }

  async listProxies() {
    return this.request<{ proxies: Array<{ id: string; proxy_url_masked: string; proxy_type: string; label: string | null; is_active: boolean; created_at: string }>; total: number }>("/v1/settings/proxies");
  }

  async deleteProxy(proxyId: string) {
    return this.request(`/v1/settings/proxies/${proxyId}`, { method: "DELETE" });
  }

  // ── Usage / Analytics ─────────────────────────────────────
  async getUsageStats() {
    return this.request<{
      total_jobs: number; total_pages_scraped: number;
      avg_pages_per_job: number; avg_duration_seconds: number;
      success_rate: number; jobs_by_type: Record<string, number>;
      jobs_by_status: Record<string, number>;
      jobs_per_day: Array<{ date: string; count: number }>;
    }>("/v1/usage/stats");
  }

  async getUsageHistory(params: {
    page?: number; per_page?: number; type?: string;
    status?: string; search?: string; sort_by?: string; sort_dir?: string;
  } = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.type && params.type !== "all") query.set("type", params.type);
    if (params.status && params.status !== "all") query.set("status", params.status);
    if (params.search) query.set("search", params.search);
    if (params.sort_by) query.set("sort_by", params.sort_by);
    if (params.sort_dir) query.set("sort_dir", params.sort_dir);
    const qs = query.toString();
    return this.request<{
      total: number; page: number; per_page: number; total_pages: number;
      jobs: Array<{
        id: string; type: string; status: string; config: Record<string, unknown>;
        total_pages: number; completed_pages: number; error: string | null;
        started_at: string | null; completed_at: string | null; created_at: string | null;
        duration_seconds: number | null;
      }>;
    }>(`/v1/usage/history${qs ? `?${qs}` : ""}`);
  }

  async getTopDomains() {
    return this.request<{
      domains: Array<{ domain: string; count: number }>;
      total_unique_domains: number;
    }>("/v1/usage/top-domains");
  }

  async getQuota() {
    return this.request<{
      success: boolean; period: string;
      total_pages_scraped: number; total_bytes_processed: number;
      operations: Record<string, { limit: number; used: number; remaining: number; unlimited: boolean }>;
    }>("/v1/usage/quota");
  }

  async getDevicePresets() {
    return this.request<{
      success: boolean;
      devices: Array<{ id: string; name: string; width: number; height: number; type: string }>;
    }>("/v1/usage/devices");
  }

  async deleteJob(jobId: string) {
    return this.request(`/v1/usage/jobs/${jobId}`, { method: "DELETE" });
  }

  // ── Schedules ─────────────────────────────────────────────
  async createSchedule(params: {
    name: string; schedule_type: string; config: any;
    cron_expression: string; timezone?: string; webhook_url?: string;
  }) {
    return this.request<any>("/v1/schedules", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async listSchedules() {
    return this.request<{
      schedules: Array<{
        id: string; name: string; schedule_type: string; config: any;
        cron_expression: string; timezone: string; is_active: boolean;
        last_run_at: string | null; next_run_at: string | null;
        next_run_human: string | null; run_count: number;
        webhook_url: string | null; created_at: string; updated_at: string;
      }>;
      total: number;
    }>("/v1/schedules");
  }

  async getSchedule(scheduleId: string) {
    return this.request<any>(`/v1/schedules/${scheduleId}`);
  }

  async getScheduleRuns(scheduleId: string) {
    return this.request<{ runs: any[] }>(`/v1/schedules/${scheduleId}/runs`);
  }

  async updateSchedule(scheduleId: string, params: {
    name?: string; cron_expression?: string; timezone?: string;
    is_active?: boolean; config?: any; webhook_url?: string;
  }) {
    return this.request<any>(`/v1/schedules/${scheduleId}`, {
      method: "PUT",
      body: JSON.stringify(params),
    });
  }

  async deleteSchedule(scheduleId: string) {
    return this.request(`/v1/schedules/${scheduleId}`, { method: "DELETE" });
  }

  async triggerSchedule(scheduleId: string) {
    return this.request<{ success: boolean; job_id: string }>(`/v1/schedules/${scheduleId}/trigger`, {
      method: "POST",
    });
  }

  // ── Job Management ──────────────────────────────────────────
  async retryJob(jobId: string) {
    return this.request<{
      success: boolean; message: string;
      original_job_id: string; new_job_id: string; type: string;
    }>(`/v1/jobs/${jobId}/retry`, { method: "POST" });
  }

  async cancelJob(jobId: string) {
    return this.request<{ success: boolean; message: string; job_id: string }>(
      `/v1/jobs/${jobId}/cancel`,
      { method: "POST" },
    );
  }

  // ── SSE ───────────────────────────────────────────────────
  getSSEUrl(jobId: string): string {
    // SSE uses the proxy path; token in query string for EventSource (no custom headers support).
    return `${API_PREFIX}/v1/jobs/${jobId}/events?token=${encodeURIComponent(this.getToken() || "")}`;
  }

  // ── Scrapper Pool: Google ────────────────────────────────
  async googleSearch(params: {
    query: string;
    num_results?: number;
    page?: number;
    language?: string;
    country?: string;
    safe_search?: boolean;
    time_range?: string;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      total_results?: string;
      time_taken: number;
      organic_results: Array<{
        position: number;
        title: string;
        url: string;
        displayed_url?: string;
        snippet?: string;
        date?: string;
        sitelinks?: Array<{ title: string; url: string }>;
      }>;
      featured_snippet?: {
        title: string;
        url: string;
        content: string;
        type: string;
      };
      people_also_ask?: Array<{ question: string; snippet?: string }>;
      related_searches?: Array<{ query: string }>;
      knowledge_panel?: {
        title: string;
        type?: string;
        description?: string;
        source?: string;
        image_url?: string;
        attributes?: Record<string, string>;
      };
    }>("/v1/data/google/search", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleShopping(params: {
    query: string;
    num_results?: number;
    page?: number;
    language?: string;
    country?: string;
    sort_by?: string;
    min_rating?: number;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      total_results?: string;
      time_taken: number;
      filters_applied?: Record<string, string | number | boolean>;
      products: Array<{
        position: number;
        title: string;
        url: string;
        image_url?: string;
        price?: string;
        price_value?: number;
        currency?: string;
        original_price?: string;
        merchant?: string;
        rating?: number;
        review_count?: number;
        shipping?: string;
        badge?: string;
      }>;
      related_searches?: Array<{ query: string }>;
    }>("/v1/data/google/shopping", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleNews(params: {
    query: string;
    num_results?: number;
    language?: string;
    country?: string;
    time_range?: string;
    sort_by?: string;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      total_results?: string;
      time_taken: number;
      source_strategy: string;
      articles: Array<{
        position: number;
        title: string;
        url: string;
        source?: string;
        source_url?: string;
        date?: string;
        published_date?: string;
        snippet?: string;
        thumbnail?: string;
      }>;
      related_searches?: Array<{ query: string }>;
    }>("/v1/data/google/news", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleJobs(params: {
    query: string;
    num_results?: number;
    has_remote?: boolean;
    target_level?: string[];
    employment_type?: string[];
    company?: string[];
    location?: string[];
    degree?: string;
    skills?: string;
    sort_by?: string;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      total_results?: number;
      time_taken: number;
      jobs: Array<{
        position: number;
        job_id: string;
        title: string;
        company: string;
        locations: Array<{
          display_name: string;
          city?: string;
          state?: string;
          country?: string;
        }>;
        apply_url?: string;
        detail_url?: string;
        description_html?: string;
        responsibilities_html?: string;
        qualifications_html?: string;
        min_qualifications_html?: string;
        benefits_html?: string;
        experience_level?: string;
        category_ids?: number[];
        created_at?: string;
        updated_at?: string;
      }>;
      companies?: string[];
    }>("/v1/data/google/jobs", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleImages(params: {
    query: string;
    num_results?: number;
    language?: string;
    country?: string;
    safe_search?: boolean;
    colour?: string;
    size?: string;
    type?: string;
    time_range?: string;
    aspect_ratio?: string;
    licence?: string;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      total_results?: number;
      time_taken: number;
      images: Array<{
        position: number;
        title: string;
        url: string;
        image_url: string;
        image_width?: number;
        image_height?: number;
        thumbnail_url?: string;
        thumbnail_width?: number;
        thumbnail_height?: number;
        domain?: string;
        file_size?: string;
        site_name?: string;
        dominant_color?: string;
        doc_id?: string;
        licence_page?: string;
        licence_url?: string;
        licensor?: string;
      }>;
    }>("/v1/data/google/images", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleFlights(params: {
    origin: string;
    destination: string;
    departure_date: string;
    return_date?: string;
    adults?: number;
    children?: number;
    infants?: number;
    seat?: string;
    max_stops?: number;
    language?: string;
    currency?: string;
    country?: string;
  }) {
    return this.request<{
      success: boolean;
      origin: string;
      destination: string;
      dates: { departure: string; return?: string };
      trip_type: string;
      adults: number;
      seat: string;
      time_taken: number;
      total_results: number;
      price_trend?: string;
      flights: Array<{
        position: number;
        is_best: boolean;
        airline: string;
        flight_number: string;
        origin: string;
        destination: string;
        departure_time: string;
        arrival_time: string;
        arrival_time_ahead?: string;
        duration: string;
        duration_minutes: number;
        stops: number;
        stops_text: string;
        layover_airports: string[];
        price: string;
        price_value: number;
        currency_symbol: string;
        aircraft?: string;
        delay?: string;
        emissions?: string;
      }>;
      search_url: string;
      error?: string;
    }>("/v1/data/google/flights", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  async googleFinance(params: {
    query?: string;
    language?: string;
    country?: string;
  }) {
    return this.request<{
      success: boolean;
      time_taken: number;
      // Market overview fields
      markets?: Record<
        string,
        Array<{
          stock: string;
          link: string;
          name: string;
          price: string;
          price_movement?: { percentage: string; value: string; movement: string };
          currency?: string;
        }>
      >;
      market_trends?: Record<
        string,
        Array<{
          stock: string;
          link: string;
          name: string;
          price: string;
          price_movement?: { percentage: string; value: string; movement: string };
        }>
      >;
      // Quote fields
      stock?: string;
      name?: string;
      price?: string;
      price_movement?: { percentage: string; value: string; movement: string };
      currency?: string;
      previous_close?: string;
      after_hours_price?: string;
      after_hours_movement?: { percentage: string; value: string; movement: string };
      similar_stocks?: Array<{
        stock: string;
        link: string;
        name: string;
        price: string;
        price_movement?: { percentage: string; value: string; movement: string };
      }>;
      // Shared
      news?: Array<{
        title: string;
        url: string;
        source?: string;
        thumbnail?: string;
        snippet?: string;
        published_timestamp?: number;
      }>;
      error?: string;
    }>("/v1/data/google/finance", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // ── Scrapper Pool: Amazon ───────────────────────────────
  async amazonProducts(params: {
    query: string;
    num_results?: number;
    page?: number;
    domain?: string;
    sort_by?: string;
    min_price?: number;
    max_price?: number;
    prime_only?: boolean;
    language?: string;
  }) {
    return this.request<{
      success: boolean;
      query: string;
      domain: string;
      total_results?: string;
      pages_fetched: number;
      time_taken: number;
      products: Array<{
        position: number;
        asin: string;
        title: string;
        url: string;
        image_url?: string;
        price?: string;
        price_value?: number;
        currency?: string;
        original_price?: string;
        discount?: string;
        rating?: number;
        review_count?: number;
        is_prime: boolean;
        is_sponsored: boolean;
        badge?: string;
        delivery?: string;
        seller?: string;
        coupon?: string;
      }>;
      search_url?: string;
      error?: string;
    }>("/v1/data/amazon/products", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // ── Scrapper Pool: Data History ─────────────────────────
  async getDataHistory(params: {
    platform?: string;
    operation?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const query = new URLSearchParams();
    if (params.platform) query.set("platform", params.platform);
    if (params.operation) query.set("operation", params.operation);
    if (params.limit) query.set("limit", String(params.limit));
    if (params.offset) query.set("offset", String(params.offset));
    const qs = query.toString();
    return this.request<{
      success: boolean;
      queries: Array<{
        id: string;
        platform: string;
        operation: string;
        query_summary: string;
        result_count: number;
        time_taken: number | null;
        status: string;
        created_at: string | null;
      }>;
      total: number;
      limit: number;
      offset: number;
    }>(`/v1/data/history${qs ? `?${qs}` : ""}`);
  }

  async getDataQueryStats() {
    return this.request<{
      success: boolean;
      total_queries: number;
      by_platform: Record<string, number>;
      by_operation: Record<string, number>;
    }>("/v1/data/history/stats");
  }

  async getDataQuery(queryId: string) {
    return this.request<{
      success: boolean;
      query: {
        id: string;
        platform: string;
        operation: string;
        query_params: any;
        result: any;
        result_count: number;
        time_taken: number | null;
        status: string;
        error_message: string | null;
        created_at: string | null;
      };
    }>(`/v1/data/history/${queryId}`);
  }

  async deleteDataQuery(queryId: string) {
    return this.request<{ success: boolean; message: string }>(
      `/v1/data/history/${queryId}`,
      { method: "DELETE" }
    );
  }

  // ── Admin: Users ──────────────────────────────────────────────

  async getAdminUsers(params: {
    page?: number;
    per_page?: number;
    search?: string;
    role?: string;
    status?: string;
    plan?: string;
    sort_by?: string;
    sort_order?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.search) query.set("search", params.search);
    if (params.role) query.set("role", params.role);
    if (params.status) query.set("status", params.status);
    if (params.plan) query.set("plan", params.plan);
    if (params.sort_by) query.set("sort_by", params.sort_by);
    if (params.sort_order) query.set("sort_order", params.sort_order);
    return this.request(`/v1/admin/users?${query.toString()}`);
  }

  async getAdminUser(userId: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}`);
  }

  async updateAdminUser(userId: string, data: { name?: string; role?: string; plan?: string }): Promise<any> {
    return this.request(`/v1/admin/users/${userId}`, { method: "PATCH", body: JSON.stringify(data) });
  }

  async suspendUser(userId: string, reason: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}/suspend`, { method: "POST", body: JSON.stringify({ reason }) });
  }

  async unsuspendUser(userId: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}/unsuspend`, { method: "POST" });
  }

  async deleteUser(userId: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}`, { method: "DELETE" });
  }

  async getUserQuota(userId: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}/quota`);
  }

  async updateUserQuota(userId: string, data: Record<string, number>): Promise<any> {
    return this.request(`/v1/admin/users/${userId}/quota`, { method: "PUT", body: JSON.stringify(data) });
  }

  // ── Admin: Stats ──────────────────────────────────────────────

  async grantUserCredits(userId: string, amount: number, reason: string): Promise<{
    user_id: string;
    credits_added: number;
    previous_balance: number;
    new_balance: number;
  }> {
    return this.request(`/v1/admin/users/${userId}/credits`, {
      method: "POST",
      body: JSON.stringify({ amount, reason }),
    });
  }

  async getAdminStatsOverview() {
    return this.request<{
      total_users: number;
      new_users_this_week: number;
      new_users_this_month: number;
      jobs_today: number;
      jobs_this_week: number;
      jobs_this_month: number;
      success_rate: number;
      total_pages_scraped: number;
      active_monitors: number;
      active_schedules: number;
      plan_distribution: Array<{ plan: string; count: number }>;
    }>("/v1/admin/stats/overview");
  }

  async getAdminTopUsers(metric: string = "jobs", limit: number = 10) {
    return this.request<{
      users: Array<{ id: string; email: string; name: string | null; plan: string; value: number }>;
    }>(`/v1/admin/stats/top-users?metric=${metric}&limit=${limit}`);
  }

  async getAdminTopUserSpotlight(days: number = 30) {
    return this.request<{
      window_days: number;
      user: { id: string; email: string; name: string | null; plan: string; created_at: string | null };
      stats: {
        total_requests: number;
        credits_used: number;
        successful: number;
        failed: number;
        success_rate: number;
        total_pages: number;
        last_active: string | null;
      };
      top_features: Array<{ type: string; count: number; pct_of_user: number }>;
      daily_activity: Array<{ date: string; count: number }>;
    } | null>(`/v1/admin/stats/top-user-spotlight?days=${days}`);
  }

  async getAdminMostActiveUsers(days: number = 30, limit: number = 10, offset: number = 0) {
    return this.request<{
      window_days: number;
      total_count: number;
      limit: number;
      offset: number;
      users: Array<{
        id: string;
        email: string;
        name: string | null;
        plan: string;
        created_at: string | null;
        is_active: boolean;
        is_suspended: boolean;
        status: string;
        stats_30d: {
          requests: number;
          successful: number;
          failed: number;
          success_rate: number;
          pages: number;
          last_active: string | null;
          top_feature: string;
        };
        credits_used_curr_month: number;
      }>;
    }>(`/v1/admin/stats/most-active-users?days=${days}&limit=${limit}&offset=${offset}`);
  }

  async getAdminJobsTimeline(days: number = 30) {
    return this.request<{
      timeline: Array<{ date: string; total: number }>;
    }>(`/v1/admin/stats/jobs-timeline?days=${days}`);
  }

  // ── Admin: Jobs ──────────────────────────────────────────────

  async getAdminJobs(params: {
    page?: number;
    per_page?: number;
    type?: string;
    status?: string;
    user_id?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.type) query.set("type", params.type);
    if (params.status) query.set("status", params.status);
    if (params.user_id) query.set("user_id", params.user_id);
    if (params.search) query.set("search", params.search);
    if (params.sort_by) query.set("sort_by", params.sort_by);
    if (params.sort_order) query.set("sort_order", params.sort_order);
    return this.request(`/v1/admin/jobs?${query.toString()}`);
  }

  async adminCancelJob(jobId: string): Promise<any> {
    return this.request(`/v1/admin/jobs/${jobId}/cancel`, { method: "POST" });
  }

  async adminDeleteJob(jobId: string): Promise<any> {
    return this.request(`/v1/admin/jobs/${jobId}`, { method: "DELETE" });
  }

  // ── Admin: DLQ ──────────────────────────────────────────────

  async getAdminDLQ(limit: number = 50, offset: number = 0): Promise<any> {
    return this.request(`/v1/admin/dlq?limit=${limit}&offset=${offset}`);
  }

  async purgeAdminDLQ(): Promise<any> {
    return this.request("/v1/admin/dlq", { method: "DELETE" });
  }

  async retryDLQTask(taskId: string): Promise<any> {
    return this.request(`/v1/admin/dlq/${taskId}/retry`, { method: "POST" });
  }

  async deleteDLQTask(taskId: string): Promise<any> {
    return this.request(`/v1/admin/dlq/${taskId}`, { method: "DELETE" });
  }

  // ── Admin: Health ──────────────────────────────────────────────

  async getAdminHealthDetailed(): Promise<AdminHealthDetailedResponse> {
    return this.request("/v1/admin/health/detailed");
  }

  async getAdminCeleryWorkers(): Promise<AdminWorkersResponse> {
    return this.request("/v1/admin/health/workers");
  }

  async getAdminHealthSummary(): Promise<AdminOpsSummaryResponse> {
    return this.request("/v1/admin/health/summary");
  }

  // ── Admin: Monitors & Schedules ──────────────────────────────

  async getAdminMonitors(params: {
    page?: number;
    per_page?: number;
    user_id?: string;
    is_active?: boolean;
    search?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.user_id) query.set("user_id", params.user_id);
    if (params.is_active !== undefined) query.set("is_active", String(params.is_active));
    if (params.search) query.set("search", params.search);
    return this.request(`/v1/admin/monitors?${query.toString()}`);
  }

  async getAdminSchedules(params: {
    page?: number;
    per_page?: number;
    user_id?: string;
    schedule_type?: string;
    is_active?: boolean;
    search?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.user_id) query.set("user_id", params.user_id);
    if (params.schedule_type) query.set("schedule_type", params.schedule_type);
    if (params.is_active !== undefined) query.set("is_active", String(params.is_active));
    if (params.search) query.set("search", params.search);
    return this.request(`/v1/admin/schedules?${query.toString()}`);
  }

  // ── Admin: Audit Log ──────────────────────────────────────────

  async getAdminAuditLog(params: {
    page?: number;
    per_page?: number;
    admin_id?: string;
    action?: string;
    target_type?: string;
    target_id?: string;
    search?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.admin_id) query.set("admin_id", params.admin_id);
    if (params.action) query.set("action", params.action);
    if (params.target_type) query.set("target_type", params.target_type);
    if (params.target_id) query.set("target_id", params.target_id);
    if (params.search) query.set("search", params.search);
    return this.request(`/v1/admin/audit-log?${query.toString()}`);
  }

  // ── Admin: Job Retry ──────────────────────────────────────────

  async adminRetryJob(jobId: string): Promise<any> {
    return this.request(`/v1/admin/jobs/${jobId}/retry`, { method: "POST" });
  }

  // ── Admin: API Keys ──────────────────────────────────────────

  async getAdminApiKeys(params: {
    page?: number;
    per_page?: number;
    user_id?: string;
    is_active?: boolean;
    search?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.user_id) query.set("user_id", params.user_id);
    if (params.is_active !== undefined) query.set("is_active", String(params.is_active));
    if (params.search) query.set("search", params.search);
    return this.request(`/v1/admin/api-keys?${query.toString()}`);
  }

  async adminRevokeApiKey(keyId: string): Promise<any> {
    return this.request(`/v1/admin/api-keys/${keyId}/revoke`, { method: "POST" });
  }

  async adminDeleteApiKey(keyId: string): Promise<any> {
    return this.request(`/v1/admin/api-keys/${keyId}`, { method: "DELETE" });
  }

  // ── Admin: Monitor Controls ──────────────────────────────────

  async adminPauseMonitor(monitorId: string): Promise<any> {
    return this.request(`/v1/admin/monitors/${monitorId}/pause`, { method: "POST" });
  }

  async adminResumeMonitor(monitorId: string): Promise<any> {
    return this.request(`/v1/admin/monitors/${monitorId}/resume`, { method: "POST" });
  }

  async adminDeleteMonitor(monitorId: string): Promise<any> {
    return this.request(`/v1/admin/monitors/${monitorId}`, { method: "DELETE" });
  }

  // ── Admin: Schedule Controls ──────────────────────────────────

  async adminPauseSchedule(scheduleId: string): Promise<any> {
    return this.request(`/v1/admin/schedules/${scheduleId}/pause`, { method: "POST" });
  }

  async adminResumeSchedule(scheduleId: string): Promise<any> {
    return this.request(`/v1/admin/schedules/${scheduleId}/resume`, { method: "POST" });
  }

  async adminDeleteSchedule(scheduleId: string): Promise<any> {
    return this.request(`/v1/admin/schedules/${scheduleId}`, { method: "DELETE" });
  }

  // ── Admin: Bulk User Operations ──────────────────────────────

  async adminBulkUserAction(data: {
    user_ids: string[];
    action: string;
    reason?: string;
    plan?: string;
    role?: string;
  }): Promise<any> {
    return this.request("/v1/admin/users/bulk", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // ── Admin: Error Analytics ──────────────────────────────────

  async getAdminErrorAnalytics(days: number = 30): Promise<AdminErrorAnalyticsResponse> {
    return this.request(`/v1/admin/stats/error-analytics?days=${days}`);
  }

  // ── Admin: User Growth ──────────────────────────────────────

  async getAdminUserGrowth(days: number = 90): Promise<any> {
    return this.request(`/v1/admin/stats/user-growth?days=${days}`);
  }

  // ── Admin: Feature Usage ────────────────────────────────────

  async getAdminFeatureUsage(days: number = 30): Promise<any> {
    return this.request(`/v1/admin/stats/feature-usage?days=${days}`);
  }

  // ── Admin: Instagram Accounts ────────────────────────────────

  async getInstagramAccounts(): Promise<any> {
    return this.request("/v1/admin/instagram-accounts");
  }

  async createInstagramAccount(data: {
    username: string;
    password: string;
    label?: string;
    proxy_mode?: "direct" | "sticky";
    proxy_url?: string;
    max_requests_per_window?: number;
    rate_window_seconds?: number;
    daily_request_limit?: number;
    cooldown_minutes?: number;
    error_cooldown_minutes?: number;
    max_consecutive_failures?: number;
    priority?: number;
    allowed_operations?: string[];
  }): Promise<any> {
    return this.request("/v1/admin/instagram-accounts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateInstagramAccount(accountId: string, data: any): Promise<any> {
    return this.request(`/v1/admin/instagram-accounts/${accountId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async submitInstagramChallenge(accountId: string, code: string): Promise<any> {
    return this.request(`/v1/admin/instagram-accounts/${accountId}/challenge`, {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  }

  async reconnectInstagramAccount(accountId: string, data: { password?: string; code?: string } = {}): Promise<any> {
    return this.request(`/v1/admin/instagram-accounts/${accountId}/reconnect`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async clearInstagramSession(accountId: string): Promise<any> {
    return this.request(`/v1/admin/instagram-accounts/${accountId}/clear-session`, { method: "POST" });
  }

  async deleteInstagramAccount(accountId: string): Promise<any> {
    return this.request(`/v1/admin/instagram-accounts/${accountId}`, { method: "DELETE" });
  }

  // ── Admin: System Settings ──────────────────────────────────

  async getPageVisibility(): Promise<{ pages: Record<string, boolean> }> {
    return this.request("/v1/settings/pages");
  }

  async getAdminSettings(): Promise<AdminSettingsResponse> {
    return this.request("/v1/admin/settings");
  }

  async updateAdminSetting(key: string, value: string): Promise<any> {
    return this.request(`/v1/admin/settings/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    });
  }

  // ── Admin: User Export ──────────────────────────────────────

  async getAdminUsersAll(params: {
    search?: string;
    role?: string;
    status?: string;
    plan?: string;
    sort_by?: string;
    sort_order?: string;
  } = {}): Promise<any> {
    const baseQuery = new URLSearchParams();
    const perPage = 100;
    baseQuery.set("per_page", String(perPage));
    if (params.search) baseQuery.set("search", params.search);
    if (params.role) baseQuery.set("role", params.role);
    if (params.status) baseQuery.set("status", params.status);
    if (params.plan) baseQuery.set("plan", params.plan);
    if (params.sort_by) baseQuery.set("sort_by", params.sort_by);
    if (params.sort_order) baseQuery.set("sort_order", params.sort_order);

    const firstPage = await this.request(`/v1/admin/users?${baseQuery.toString()}`);
    const totalPages = Math.max(1, Number(firstPage?.total_pages ?? 1));
    if (totalPages <= 1) {
      return firstPage;
    }

    const items = Array.isArray(firstPage?.items) ? [...firstPage.items] : [];
    for (let page = 2; page <= totalPages; page += 1) {
      const pageQuery = new URLSearchParams(baseQuery);
      pageQuery.set("page", String(page));
      const pageResult = await this.request(`/v1/admin/users?${pageQuery.toString()}`);
      if (Array.isArray(pageResult?.items)) {
        items.push(...pageResult.items);
      }
    }

    return {
      ...firstPage,
      page: 1,
      per_page: items.length,
      total: items.length,
      total_pages: 1,
      items,
    };
  }

  // ── Admin: Plans ──────────────────────────────────────────────

  async getAdminPlans(includeInactive = false) {
    return this.request<any[]>(`/v1/admin/plans?include_inactive=${includeInactive}`);
  }

  async getAdminPlan(planId: string) {
    return this.request<any>(`/v1/admin/plans/${planId}`);
  }

  async createPlan(data: any) {
    return this.request<any>("/v1/admin/plans", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updatePlan(planId: string, data: any) {
    return this.request<any>(`/v1/admin/plans/${planId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deletePlan(planId: string, fallbackPlanId: string) {
    return this.request<any>(`/v1/admin/plans/${planId}?fallback_plan_id=${fallbackPlanId}`, {
      method: "DELETE",
    });
  }

  async setDefaultPlan(planId: string) {
    return this.request<any>(`/v1/admin/plans/${planId}/set-default`, {
      method: "POST",
    });
  }

  async getAvailablePlans() {
    return this.request<any[]>("/v1/plans/available");
  }

  async getPublicPlans() {
    return this.request<any[]>("/v1/plans/public");
  }

  // ── Billing ──────────────────────────────────────────────────

  async createSubscription(data: { plan_id: string; billing_cycle: string }) {
    return this.request<any>("/v1/billing/subscribe", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async cancelSubscription() {
    return this.request<any>("/v1/billing/cancel", {
      method: "POST",
    });
  }

  async getSubscription() {
    return this.request<any>("/v1/billing/subscription");
  }

  async getPayments(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    return this.request<any>(`/v1/billing/payments?limit=${limit}&offset=${offset}`);
  }

  // ── Admin: Revenue ──────────────────────────────────────────

  async getRevenueOverview(): Promise<any> {
    return this.request("/v1/admin/revenue/overview");
  }

  async getRevenueTimeline(days: number = 90, startDate?: string, endDate?: string): Promise<any> {
    const query = new URLSearchParams();
    query.set("days", String(days));
    if (startDate) query.set("start_date", startDate);
    if (endDate) query.set("end_date", endDate);
    return this.request(`/v1/admin/revenue/timeline?${query.toString()}`);
  }

  async getRevenueMetrics(): Promise<any> {
    return this.request("/v1/admin/revenue/metrics");
  }

  async getAdminSubscriptions(params: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    return this.request(`/v1/admin/subscriptions?${query.toString()}`);
  }

  async getAdminPayments(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    return this.request(`/v1/admin/payments?${query.toString()}`);
  }

  async getAdminInvoices(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    return this.request(`/v1/admin/invoices?${query.toString()}`);
  }

  // ── Data API Weights ──────────────────────────────────────────

  async getDataApiWeights() {
    return this.request<any[]>("/v1/admin/data-api-weights");
  }

  async upsertDataApiWeight(data: {
    platform: string;
    operation: string;
    weight: number;
    is_active?: boolean;
  }) {
    return this.request<any>("/v1/admin/data-api-weights", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteDataApiWeight(weightId: string) {
    return this.request<any>(`/v1/admin/data-api-weights/${weightId}`, {
      method: "DELETE",
    });
  }

  // ── Admin: Tier 3 ──────────────────────────────────────────

  async adminImpersonateUser(userId: string): Promise<any> {
    return this.request(`/v1/admin/users/${userId}/impersonate`, { method: "POST" });
  }

  async adminGlobalSearch(q: string, limit: number = 5): Promise<any> {
    return this.request(`/v1/admin/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  }

  async getAdminWebhookDeliveries(params: {
    page?: number;
    per_page?: number;
    user_id?: string;
    event?: string;
    success?: boolean;
    search?: string;
  } = {}): Promise<any> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.per_page) query.set("per_page", String(params.per_page));
    if (params.user_id) query.set("user_id", params.user_id);
    if (params.event) query.set("event", params.event);
    if (params.success !== undefined) query.set("success", String(params.success));
    if (params.search) query.set("search", params.search);
    return this.request(`/v1/admin/webhook-deliveries?${query.toString()}`);
  }

  async getAdminAnnouncements(): Promise<any> {
    return this.request("/v1/admin/announcements");
  }

  async createAdminAnnouncement(data: {
    title: string;
    message: string;
    type?: string;
    is_active?: boolean;
    dismissible?: boolean;
    starts_at?: string;
    ends_at?: string;
  }): Promise<any> {
    return this.request("/v1/admin/announcements", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAdminAnnouncement(id: string, data: Record<string, any>): Promise<any> {
    return this.request(`/v1/admin/announcements/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteAdminAnnouncement(id: string): Promise<any> {
    return this.request(`/v1/admin/announcements/${id}`, { method: "DELETE" });
  }

  async toggleMaintenanceMode(): Promise<any> {
    return this.request("/v1/admin/maintenance/toggle", { method: "POST" });
  }

  async getActiveAnnouncements(): Promise<any> {
    return this.request("/v1/announcements/active");
  }

  async googleMaps(params: {
    query?: string;
    coordinates?: string;
    radius?: number;
    zoom?: number;
    type?: string;
    keyword?: string;
    min_rating?: number;
    open_now?: boolean;
    price_level?: number;
    sort_by?: string;
    num_results?: number;
    place_id?: string;
    cid?: string;
    data?: string;
    language?: string;
    country?: string;
    include_reviews?: boolean;
    reviews_limit?: number;
    reviews_sort?: string;
  }) {
    return this.request<{
      success: boolean;
      query?: string;
      coordinates_used?: string;
      search_type: string;
      total_results?: string;
      time_taken: number;
      filters_applied?: Record<string, string | number | boolean>;
      places: Array<{
        position: number;
        title: string;
        place_id?: string;
        cid?: string;
        data_id?: string;
        data_cid?: string;
        provider_id?: string;
        url: string;
        google_maps_url?: string;
        address?: string;
        gps_coordinates?: { latitude: number; longitude: number };
        latitude?: number;
        longitude?: number;
        website?: string;
        phone?: string;
        rating?: number;
        reviews?: number;
        review_count?: number;
        price?: string;
        price_level?: number;
        price_level_text?: string;
        type?: string;
        type_id?: string;
        subtypes?: string[];
        type_ids?: string[];
        open_state?: string;
        open_now?: boolean;
        thumbnail?: string;
        image?: string;
        attributes?: string[];
        extensions?: Array<Record<string, string[]>>;
        description?: string;
        hours?: string;
        working_hours?: Array<{ day: string; hours: string }>;
        user_reviews?: Array<{
          author_name: string;
          rating?: number;
          text?: string;
          relative_time?: string;
        }>;
      }>;
      related_searches?: Array<{ query: string }>;
    }>("/v1/data/google/maps", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }
}

export const API_BASE_URL = API_PREFIX;
export const api = new ApiClient();

/* ── Exported types for backward compatibility (used by JobsPanel, DashboardShell) ── */
export interface JobRecord {
  id: string;
  type: string;
  status: string;
  config: Record<string, unknown>;
  total_pages: number;
  completed_pages: number;
  error: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string | null;
  duration_seconds: number | null;
}

export interface JobDetailResult {
  url: string;
  markdown?: string;
  html?: string;
  links?: string[];
  extract?: Record<string, unknown>;
  metadata_?: Record<string, unknown>;
  screenshot_url?: string;
}

export interface JobDetailResponse {
  success: boolean;
  job_id: string;
  status: string;
  total_pages: number;
  completed_pages: number;
  error?: string;
  data?: JobDetailResult[];
  config?: Record<string, unknown>;
  started_at?: string;
  completed_at?: string;
  created_at?: string;
  duration_seconds?: number;
}

export interface JobHistoryResponse {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  jobs: JobRecord[];
}

export interface ApiKey {
  id: string;
  key_prefix: string;
  name: string | null;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}

export interface UsageStats {
  total_jobs: number;
  total_pages_scraped: number;
  avg_pages_per_job: number;
  avg_duration_seconds: number;
  success_rate: number;
  jobs_by_type: Record<string, number>;
  jobs_by_status: Record<string, number>;
  jobs_per_day: Array<{ date: string; count: number }>;
}

export interface UsageQuota {
  success: boolean;
  period: string;
  credits: {
    subscription_limit: number;
    subscription_used: number;
    subscription_remaining: number;
    payg_balance: number;
    total_remaining: number;
    unlimited: boolean;
  };
  total_pages_scraped: number;
  total_bytes_processed: number;
  operations: Record<string, { limit: number; used: number; remaining: number; unlimited: boolean }>;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  is_verified?: boolean;
  role?: string;
  status?: string;
  plan?: string;
  plan_display_name?: string | null;
  plan_features?: Record<string, boolean> | null;
  last_login_at?: string;
}

/* ── Standalone function re-exports for backward compat (import * as api) ── */
export function getMe() { return api.getMe(); }
export function logout() { return api.clearToken(); }
export function listApiKeys() { return api.listApiKeys(); }
export function createApiKey(name?: string) { return api.createApiKey(name); }
export function deleteApiKey(id: string) { return api.revokeApiKey(id); }
export function getUsageStats() { return api.getUsageStats(); }
export function getQuota() { return api.getQuota(); }
export function getJobHistory(limit = 15) { return api.getUsageHistory({ per_page: limit }); }
export function getTopDomains() { return api.getTopDomains(); }
export function listLlmKeys() { return api.listLlmKeys(); }
export function saveLlmKey(data: { provider: string; api_key: string; model?: string; is_default: boolean }) { return api.saveLlmKey(data); }
export function deleteLlmKey(id: string) { return api.deleteLlmKey(id); }
export function listProxies() { return api.listProxies(); }
export function addProxies(urls: string[], proxyType: string) { return api.addProxies(urls, proxyType); }
export function deleteProxy(id: string) { return api.deleteProxy(id); }
export function getJobDetail(jobId: string, jobType?: string) {
  const typeMap: Record<string, string> = { crawl: "crawl", search: "search", map: "map" };
  const endpoint = typeMap[jobType || ""] || "scrape";
  return api.request<Record<string, unknown>>(`/v1/${endpoint}/${jobId}`);
}
export function getJobHistoryPaginated(params: { page?: number; per_page?: number; type?: string; status?: string; search?: string } = {}) {
  return api.getUsageHistory(params);
}

export function getAvailablePlans() { return api.getAvailablePlans(); }
export function createSubscription(data: { plan_id: string; billing_cycle: string }) { return api.createSubscription(data); }
export function getSubscription() { return api.getSubscription(); }
export function getPayments(page = 1, limit = 10) { return api.getPayments(page, limit); }
export function cancelSubscription() { return api.cancelSubscription(); }
