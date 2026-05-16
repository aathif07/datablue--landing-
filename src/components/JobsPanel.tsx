"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, Search, ChevronLeft, ChevronRight, ChevronDown, Loader2, Clock, ArrowLeft, ExternalLink, Copy, Check, FileText, Link2, Code2, Image, Download } from "lucide-react";
import * as api from "@/lib/api";

/* ── Constants ── */
const JOB_TYPES = [
  { value: "all", label: "All Types" },
  { value: "scrape", label: "Scrape" },
  { value: "crawl", label: "Crawl" },
  { value: "search", label: "Search" },
  { value: "map", label: "Map" },
];
const JOB_STATUSES = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

/* ── Helpers ── */
function StatusDot({ s }: { s: string }) {
  const c = s === "completed" ? "bg-emerald-400" : s === "failed" ? "bg-red-400" : s === "running" ? "bg-amber-400 animate-pulse" : "bg-foreground/30";
  return <div className={`w-1.5 h-1.5 rounded-full ${c} shrink-0`} />;
}
function statusColor(s: string) {
  return s === "completed" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : s === "failed" ? "text-red-400 border-red-500/30 bg-red-500/10" : s === "running" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : "text-foreground/50 border-foreground/15 bg-foreground/5";
}
function typeColor(t: string) {
  return t.includes("scrape") ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" : t.includes("crawl") ? "text-violet-400 border-violet-500/30 bg-violet-500/10" : t.includes("search") ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : t.includes("map") ? "text-pink-400 border-pink-500/30 bg-pink-500/10" : "text-foreground/50 border-foreground/15 bg-foreground/5";
}
function getJobUrl(config: Record<string, unknown>): string {
  if (!config) return "-";
  if (typeof config.url === "string") return config.url;
  if (typeof config.query === "string") return config.query;
  if (Array.isArray(config.urls)) return config.urls.length === 1 ? String(config.urls[0]) : `${config.urls.length} URLs`;
  return "-";
}
function timeAgo(d: string): string {
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
function fmtDate(d: string): string {
  if (!d) return "—";
  return new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function cleanType(t: string) { return t?.replace(/_/g, " ") || "scrape"; }

/* ── Custom Dropdown ── */
function Dropdown({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-8 flex items-center gap-1.5 px-2.5 border border-foreground/15 bg-foreground/5 text-[11px] text-foreground/70 hover:border-foreground/25 transition-colors cursor-pointer whitespace-nowrap"
      >
        {selected?.label || value}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 min-w-[140px] border border-foreground/15 bg-[hsl(var(--background))] shadow-xl shadow-black/30 z-50">
          {options.map(o => (
            <button
              key={o.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-[11px] transition-colors cursor-pointer ${
                o.value === value ? "text-foreground bg-foreground/10" : "text-foreground/60 hover:text-foreground/80 hover:bg-foreground/5"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Download helpers ── */
type DlFormat = "zip" | "json" | "csv" | "jsonl";

async function downloadJob(job: api.JobRecord, format: DlFormat) {
  if (job.type === "scrape") await api.api.downloadScrapeExport(job.id, format);
  else if (job.type === "crawl") await api.api.downloadCrawlExport(job.id, format);
  else if (job.type === "search") await api.api.downloadSearchExport(job.id, format);
  else if (job.type === "map") await api.api.downloadMapExport(job.id, format as "json" | "csv" | "jsonl");
}

function DownloadMenu({ job }: { job: api.JobRecord }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const formats: DlFormat[] = job.type === "map" ? ["json", "jsonl", "csv"] : ["zip", "json", "jsonl", "csv"];

  const handle = async (fmt: DlFormat, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    setBusy(true);
    try { await downloadJob(job, fmt); } finally { setBusy(false); }
  };

  return (
    <div ref={ref} className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        disabled={busy}
        className="flex items-center gap-0.5 p-1.5 text-foreground/30 hover:text-foreground/60 transition-colors cursor-pointer disabled:opacity-40"
        title="Download"
      >
        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
        <ChevronDown className="w-2.5 h-2.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 min-w-[80px] border border-foreground/15 bg-black shadow-xl shadow-black/30 z-50 py-1">
          {formats.map(fmt => (
            <button
              key={fmt}
              onClick={(e) => handle(fmt, e)}
              className="w-full text-left px-3 py-1.5 text-[10px] uppercase tracking-wider text-foreground/60 hover:text-foreground/90 hover:bg-foreground/5 transition-colors cursor-pointer"
            >
              {fmt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Job Detail View ── */
function JobDetail({ job, onBack }: { job: api.JobRecord; onBack: () => void }) {
  const [detail, setDetail] = useState<api.JobDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("markdown");

  useEffect(() => {
    setLoading(true);
    api.getJobDetail(job.id).then(setDetail).catch(() => {}).finally(() => setLoading(false));
  }, [job.id]);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const result = detail?.data?.[0];
  const url = getJobUrl(job.config || {});
  const markdown = result?.markdown || "";
  const links = result?.links || [];
  const meta = result?.metadata_ || {};
  const hasContent = !!markdown;
  const hasLinks = links.length > 0;
  const hasMeta = Object.keys(meta).length > 0;

  const tabs = [
    ...(hasContent ? [{ id: "markdown", label: "Content", icon: FileText }] : []),
    ...(hasLinks ? [{ id: "links", label: `Links (${links.length})`, icon: Link2 }] : []),
    ...(hasMeta ? [{ id: "metadata", label: "Metadata", icon: Code2 }] : []),
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-foreground/15 flex items-center gap-3 shrink-0">
        <button onClick={onBack} className="p-1 text-foreground/50 hover:text-foreground/80 transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 border shrink-0 ${typeColor(job.type)}`}>{cleanType(job.type)}</span>
        <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 border shrink-0 ${statusColor(job.status)}`}>{job.status}</span>
        <span className="text-[10px] text-foreground/40 ml-auto">{job.id.slice(0, 8)}</span>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-foreground/40" />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* URL */}
          <div className="px-5 py-3 border-b border-foreground/10">
            <span className="text-[9px] text-foreground/40 uppercase tracking-wider block mb-1">URL</span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-foreground/80 truncate flex-1">{url}</span>
              {url !== "-" && (
                <>
                  <button onClick={() => copy(url)} className="p-1 text-foreground/30 hover:text-foreground/60 cursor-pointer">
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="p-1 text-foreground/30 hover:text-foreground/60">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-foreground/10">
            {[
              { l: "Created", v: fmtDate(job.created_at || "") },
              { l: "Duration", v: job.duration_seconds ? `${job.duration_seconds.toFixed(1)}s` : "—" },
              { l: "Pages", v: `${job.completed_pages || 0} / ${job.total_pages || 0}` },
              { l: "Status", v: job.status },
            ].map(s => (
              <div key={s.l} className="px-5 py-3 border-r border-foreground/10 last:border-r-0">
                <span className="text-[9px] text-foreground/40 uppercase tracking-wider block">{s.l}</span>
                <span className="text-[12px] text-foreground/70">{s.v}</span>
              </div>
            ))}
          </div>

          {/* Error */}
          {job.error && (
            <div className="px-5 py-3 border-b border-red-500/20 bg-red-500/5">
              <span className="text-[9px] text-red-400 uppercase tracking-wider block mb-1">Error</span>
              <span className="text-[11px] text-red-300/80 break-words">{job.error}</span>
            </div>
          )}

          {/* Content tabs */}
          {tabs.length > 0 && (
            <>
              <div className="flex border-b border-foreground/10">
                {tabs.map(t => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                        activeTab === t.id
                          ? "text-foreground/80 border-[#2563eb]"
                          : "text-foreground/40 border-transparent hover:text-foreground/60"
                      }`}
                    >
                      <Icon className="w-3 h-3" /> {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="px-5 py-4">
                {activeTab === "markdown" && hasContent && (
                  <div className="relative">
                    <button onClick={() => copy(markdown)} className="absolute top-0 right-0 p-1.5 text-foreground/30 hover:text-foreground/60 cursor-pointer z-10">
                      <Copy className="w-3 h-3" />
                    </button>
                    <pre className="text-[11px] text-foreground/60 leading-[1.7] whitespace-pre-wrap break-words max-h-[400px] overflow-y-auto pr-6">{markdown.slice(0, 5000)}{markdown.length > 5000 ? "\n\n... (truncated)" : ""}</pre>
                  </div>
                )}
                {activeTab === "links" && hasLinks && (
                  <div className="space-y-1 max-h-[400px] overflow-y-auto">
                    {links.map((link, i) => (
                      <a key={i} href={String(link)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-1.5 text-[11px] text-foreground/50 hover:text-[#2563eb] transition-colors truncate">
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{String(link)}</span>
                      </a>
                    ))}
                  </div>
                )}
                {activeTab === "metadata" && hasMeta && (
                  <pre className="text-[10px] text-foreground/50 leading-[1.7] whitespace-pre-wrap break-words max-h-[400px] overflow-y-auto">{JSON.stringify(meta, null, 2)}</pre>
                )}
              </div>
            </>
          )}

          {/* No content */}
          {tabs.length === 0 && !job.error && (
            <div className="px-5 py-12 text-center">
              <span className="text-[11px] text-foreground/40">{job.status === "running" ? "Job is still running..." : job.status === "pending" ? "Job is queued..." : "No content available."}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Main Panel ── */
interface JobsPanelProps { open: boolean; onClose: () => void; }

export default function JobsPanel({ open, onClose }: JobsPanelProps) {
  const [jobs, setJobs] = useState<api.JobRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedJob, setSelectedJob] = useState<api.JobRecord | null>(null);

  const loadJobs = useCallback(async () => {
    if (!open) return;
    setLoading(true);
    try {
      const res = await api.getJobHistoryPaginated({ page, per_page: 15, type: typeFilter, status: statusFilter, search: searchQuery || undefined });
      setJobs(res.jobs);
      setTotalPages(res.total_pages);
      setTotal(res.total);
    } catch {} finally { setLoading(false); }
  }, [open, page, typeFilter, statusFilter, searchQuery]);

  useEffect(() => { if (open) loadJobs(); }, [loadJobs, open]);

  useEffect(() => {
    if (!open) { setPage(1); setTypeFilter("all"); setStatusFilter("all"); setSearchQuery(""); setSearchInput(""); setSelectedJob(null); }
  }, [open]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") { if (selectedJob) setSelectedJob(null); else if (open) onClose(); } };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose, selectedJob]);

  const handleSearch = () => { setPage(1); setSearchQuery(searchInput); };

  return (
    <>
      {/* Backdrop */}
      <div className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} onClick={onClose} />

      {/* Panel */}
      <div className={`fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[540px] bg-[hsl(var(--background))] border-l border-foreground/15 flex flex-col transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
        {selectedJob ? (
          <JobDetail job={selectedJob} onBack={() => setSelectedJob(null)} />
        ) : (
          <>
            {/* Header */}
            <div className="px-5 py-4 border-b border-foreground/15 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/80">All Jobs</span>
                {!loading && <span className="text-[9px] text-foreground/40">{total.toLocaleString()} total</span>}
              </div>
              <button onClick={onClose} className="p-1 text-foreground/40 hover:text-foreground/70 transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filters */}
            <div className="px-5 py-3 border-b border-foreground/15 flex items-center gap-2 shrink-0">
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Search className="h-3 w-3 text-foreground/30" />
                </div>
                <input
                  placeholder="Search URLs..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full h-8 bg-foreground/5 border border-foreground/15 pl-8 pr-3 text-[11px] text-foreground/70 placeholder:text-foreground/25 focus:outline-none focus:border-foreground/25 transition-colors"
                />
              </div>
              <Dropdown value={typeFilter} onChange={(v) => { setTypeFilter(v); setPage(1); }} options={JOB_TYPES} />
              <Dropdown value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} options={JOB_STATUSES} />
            </div>

            {/* Job list */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-foreground/30 mb-2" />
                  <span className="text-[11px] text-foreground/40">Loading jobs...</span>
                </div>
              ) : jobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Clock className="h-8 w-8 text-foreground/20 mb-3" />
                  <span className="text-[12px] text-foreground/70">No jobs found</span>
                  <span className="text-[11px] text-foreground/40 mt-1">
                    {searchQuery || typeFilter !== "all" || statusFilter !== "all" ? "Try adjusting your filters." : "Start scraping to see jobs here."}
                  </span>
                </div>
              ) : (
                jobs.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => setSelectedJob(j)}
                    className="w-full flex items-center gap-3 px-5 py-3 border-b border-foreground/[0.04] hover:bg-foreground/[0.02] transition-colors cursor-pointer group text-left"
                  >
                    <StatusDot s={j.status} />
                    <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 border shrink-0 ${typeColor(j.type)}`}>{cleanType(j.type)}</span>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] text-foreground/70 truncate block">{getJobUrl(j.config || {})}</span>
                      <span className="text-[9px] text-foreground/30">{j.duration_seconds ? `${j.duration_seconds.toFixed(1)}s` : "—"} · {j.completed_pages || 0}/{j.total_pages || 0} pg</span>
                    </div>
                    <span className="text-[9px] text-foreground/30 shrink-0">{j.created_at ? timeAgo(j.created_at) : "—"}</span>
                    {j.status === "completed" && <DownloadMenu job={j} />}
                    <ChevronRight className="w-3 h-3 text-foreground/20 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && !loading && (
              <div className="px-5 py-3 border-t border-foreground/15 flex items-center justify-between shrink-0">
                <span className="text-[10px] text-foreground/40">Page {page} of {totalPages}</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] border border-foreground/15 text-foreground/60 hover:bg-foreground/5 transition-all disabled:opacity-25 cursor-pointer">
                    <ChevronLeft className="w-3 h-3" /> Prev
                  </button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] border border-foreground/15 text-foreground/60 hover:bg-foreground/5 transition-all disabled:opacity-25 cursor-pointer">
                    Next <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
