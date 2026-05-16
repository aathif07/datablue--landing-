"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, Shield, ArrowLeft, ChevronDown, Search, X } from "lucide-react";
import { api } from "@/lib/api";

type AdminPage = "dashboard" | "users" | "jobs" | "health" | "dlq" | "monitors" | "schedules" | "plans" | "data-api-weights" | "instagram-accounts" | "revenue" | "subscriptions" | "payments" | "invoices" | "audit-log" | "error-analytics" | "user-growth" | "feature-usage" | "settings" | "webhook-deliveries" | "announcements";

interface NavLink { id: AdminPage; label: string; href: string }

interface SearchResult { type: string; id: string; title: string; subtitle?: string; url: string; }

const PRIMARY_LINKS: NavLink[] = [
  { id: "dashboard", label: "Overview", href: "/admin" },
  { id: "users", label: "Users", href: "/admin/users" },
  { id: "jobs", label: "Jobs", href: "/admin/jobs" },
];

interface DropdownDef { label: string; pages: Set<AdminPage>; links: NavLink[] }
interface MobileNavSection { label: string; links: NavLink[] }

const DROPDOWNS: DropdownDef[] = [
  {
    label: "Billing",
    pages: new Set<AdminPage>(["plans", "revenue", "subscriptions", "payments", "invoices"]),
    links: [
      { id: "plans", label: "Plan Catalog", href: "/admin/plans" },
      { id: "revenue", label: "Revenue Overview", href: "/admin/revenue" },
      { id: "subscriptions", label: "Subscriptions", href: "/admin/subscriptions" },
      { id: "payments", label: "Payments", href: "/admin/payments" },
      { id: "invoices", label: "Invoices", href: "/admin/invoices" },
    ],
  },
  {
    label: "Analytics",
    pages: new Set<AdminPage>(["error-analytics", "user-growth", "feature-usage"]),
    links: [
      { id: "error-analytics", label: "Error Analytics", href: "/admin/error-analytics" },
      { id: "user-growth", label: "User Growth", href: "/admin/user-growth" },
      { id: "feature-usage", label: "Feature Usage", href: "/admin/feature-usage" },
    ],
  },
  {
    label: "Ops",
    pages: new Set<AdminPage>(["health", "dlq", "monitors", "schedules", "webhook-deliveries"]),
    links: [
      { id: "health", label: "System Health", href: "/admin/health" },
      { id: "monitors", label: "Monitors", href: "/admin/monitors" },
      { id: "schedules", label: "Schedules", href: "/admin/schedules" },
      { id: "webhook-deliveries", label: "Webhook Deliveries", href: "/admin/webhook-deliveries" },
      { id: "dlq", label: "Dead Letter Queue", href: "/admin/dlq" },
    ],
  },
  {
    label: "Storage",
    pages: new Set<AdminPage>(["data-api-weights", "instagram-accounts"]),
    links: [
      { id: "data-api-weights", label: "Data API Weights", href: "/admin/data-api-weights" },
      { id: "instagram-accounts", label: "Instagram Accounts", href: "/admin/instagram-accounts" },
    ],
  },
  {
    label: "Governance",
    pages: new Set<AdminPage>(["audit-log", "settings", "announcements"]),
    links: [
      { id: "audit-log", label: "Audit Log", href: "/admin/audit-log" },
      { id: "settings", label: "Settings", href: "/admin/settings" },
      { id: "announcements", label: "Announcements", href: "/admin/announcements" },
    ],
  },
];

const MOBILE_SECTIONS: MobileNavSection[] = [
  { label: "Core", links: PRIMARY_LINKS },
  ...DROPDOWNS.map((dropdown) => ({
    label: dropdown.label,
    links: dropdown.links,
  })),
];

function DropdownMenu({ def, activePage }: { def: DropdownDef; activePage: AdminPage }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isActive = def.pages.has(activePage);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 text-[12px] uppercase tracking-[0.2em] font-mono transition-colors ${
          isActive
            ? "text-foreground border-b border-foreground/40 pb-0.5"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {def.label}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 min-w-[160px] border border-border bg-card shadow-lg py-1 z-50">
          {def.links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2 text-[12px] uppercase tracking-[0.2em] font-mono transition-colors ${
                link.id === activePage
                  ? "text-foreground bg-muted/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const doSearch = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 2) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api.adminGlobalSearch(q, 8);
        setResults(data.results ?? []);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 300);
  }, []);

  const handleChange = (val: string) => {
    setQuery(val);
    doSearch(val);
  };

  const navigate = (url: string) => {
    setOpen(false);
    setQuery("");
    setResults([]);
    router.push(url);
  };

  const TYPE_COLORS: Record<string, string> = {
    user: "text-blue-400 bg-blue-500/10",
    job: "text-emerald-400 bg-emerald-500/10",
    monitor: "text-amber-400 bg-amber-500/10",
    schedule: "text-violet-400 bg-violet-500/10",
  };

  return (
    <>
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="hidden md:flex items-center gap-2 text-[11px] text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 font-mono transition-colors"
      >
        <Search className="h-3 w-3" />
        Search
        <kbd className="text-[9px] border border-border/60 px-1 py-0.5 text-muted-foreground/60">⌘K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm">
          <div ref={ref} className="w-full max-w-[520px] border border-border bg-card shadow-2xl mx-4">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Search users, jobs, monitors, schedules..."
                className="flex-1 bg-transparent text-sm font-mono text-foreground outline-none placeholder:text-muted-foreground/50"
              />
              {query && (
                <button onClick={() => { setQuery(""); setResults([]); }} className="text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="text-[9px] border border-border/60 px-1.5 py-0.5 text-muted-foreground/60 font-mono">ESC</kbd>
            </div>
            <div className="max-h-[360px] overflow-y-auto">
              {loading && (
                <div className="px-4 py-6 text-center text-xs text-muted-foreground font-mono animate-pulse">Searching...</div>
              )}
              {!loading && query.length >= 2 && results.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-muted-foreground font-mono">No results found</div>
              )}
              {results.map((r: SearchResult, i: number) => (
                <button
                  key={`${r.type}-${r.id}-${i}`}
                  onClick={() => navigate(r.url)}
                  className="w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors flex items-center gap-3 border-b border-border/20 last:border-0"
                >
                  <span className={`text-[9px] uppercase tracking-wider font-mono px-1.5 py-0.5 ${TYPE_COLORS[r.type] || "text-muted-foreground bg-muted/20"}`}>
                    {r.type}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-mono text-foreground truncate">{r.title}</div>
                    {r.subtitle && <div className="text-[10px] font-mono text-muted-foreground truncate">{r.subtitle}</div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function AdminLayout({
  activePage,
  children,
}: {
  activePage: AdminPage;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileNav, setMobileNav] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // First try cookie-based role check (fast, no API call)
    const roleMatch = document.cookie.match(/(?:^|;\s*)wh_role=([^;]*)/);
    if (roleMatch?.[1] === "admin") {
      setChecking(false);
      return;
    }
    // Fallback: verify via API
    api.getMe().then((data) => {
      if (data?.role === "admin") {
        setChecking(false);
      } else {
        router.replace("/dashboard");
      }
    }).catch(() => {
      router.replace("/auth/login");
    });
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-muted-foreground font-mono text-sm animate-pulse">Verifying access...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ═══ ADMIN NAV ═══ */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-violet-500 via-amber-500 to-rose-500" />
        <div className="flex items-center justify-between px-6 md:px-10 h-16">
          <div className="flex items-center gap-5">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="h-4 w-4 bg-gradient-to-br from-violet-400 to-amber-500" />
              <span className="text-[18px] font-extrabold tracking-tight uppercase font-mono">DATABLUE</span>
            </Link>
            <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-amber-500 border border-amber-500/30 px-2 py-0.5 bg-amber-500/5">
              <Shield className="h-3 w-3" />
              Admin
            </span>
          </div>
          <div className="hidden md:flex items-center gap-10">
            {PRIMARY_LINKS.map((link) => (
              link.id === activePage ? (
                <span key={link.id} className="text-[12px] uppercase tracking-[0.2em] text-foreground border-b border-foreground/40 pb-0.5 font-mono cursor-default">{link.label}</span>
              ) : (
                <Link key={link.id} href={link.href} className="text-[12px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors font-mono">{link.label}</Link>
              )
            ))}
            {DROPDOWNS.map((def) => (
              <DropdownMenu key={def.label} def={def} activePage={activePage} />
            ))}
          </div>
          <div className="flex items-center gap-4">
            <GlobalSearch />
            <Link href="/dashboard" className="hidden sm:flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors font-mono">
              <ArrowLeft className="h-3 w-3" />
              User View
            </Link>
            <button onClick={() => setMobileNav(!mobileNav)} className="md:hidden h-10 w-10 grid place-items-center text-muted-foreground"><Menu className="h-5 w-5" /></button>
          </div>
        </div>
        {mobileNav && (
          <div className="md:hidden border-t border-border bg-background px-6 py-4 space-y-3">
            {MOBILE_SECTIONS.map((section) => (
              <div key={section.label} className="space-y-1">
                <div className="pt-1 text-[10px] uppercase tracking-[0.28em] text-muted-foreground/60 font-mono">
                  {section.label}
                </div>
                {section.links.map((link) => (
                  link.id === activePage ? (
                    <span key={link.id} className="block text-[12px] uppercase tracking-[0.2em] text-foreground font-mono py-2">{link.label}</span>
                  ) : (
                    <Link key={link.id} href={link.href} onClick={() => setMobileNav(false)} className="block text-[12px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground font-mono py-2">{link.label}</Link>
                  )
                ))}
              </div>
            ))}
            <Link href="/dashboard" onClick={() => setMobileNav(false)} className="block text-[12px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground font-mono py-2">← User View</Link>
          </div>
        )}
      </nav>

      {/* ═══ MAIN ═══ */}
      <main className="pt-[68px]">
        <div className="fixed inset-0 opacity-[0.025] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "40px 40px" }} />
        <div className="relative z-10">
          {children}
        </div>
      </main>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-border/60 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between px-6 md:px-10 max-w-full mx-auto py-8 gap-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="h-3 w-3 bg-gradient-to-br from-violet-400 to-amber-500" />
            <span className="text-[14px] font-bold uppercase tracking-[0.1em] text-muted-foreground font-mono">DataBlue Admin</span>
          </Link>
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70 hover:text-muted-foreground transition-colors font-mono">User Dashboard</Link>
            <Link href="/docs" className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70 hover:text-muted-foreground transition-colors font-mono">API Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
