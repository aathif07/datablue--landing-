"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  LayoutGrid,
  Key as KeyIcon,
  CreditCard,
  Settings as SettingsIcon,
  Layers,
  Link2,
  Sparkles,
  FileText,
  ChevronLeft,
  Shield,
} from "lucide-react"
import { SidebarLeaf, SidebarGroup, SidebarChild } from "./sidebar-item"
import { SidebarFlyout, type FlyoutChild } from "./sidebar-flyout"
import { SidebarThemeToggle } from "./sidebar-theme-toggle"
import { cn } from "@/lib/utils"

const SCRAPING_CHILDREN: { label: string; endpoint: "scrape" | "crawl" | "search" | "map" }[] = [
  { label: "Scrape", endpoint: "scrape" },
  { label: "Crawl", endpoint: "crawl" },
  { label: "Search", endpoint: "search" },
  { label: "Map", endpoint: "map" },
]

export function Sidebar({
  collapsed,
  onToggle,
  planName = "Free",
  onNavigate,
  role,
}: {
  collapsed: boolean
  onToggle: () => void
  planName?: string
  onNavigate?: () => void
  role?: string
}) {
  const pathname = usePathname()
  const search = useSearchParams()
  const endpoint = search.get("endpoint") ?? "scrape"

  const scrapingActive = pathname === "/scraping"
  const overviewActive = pathname === "/overview"
  const poolActive = pathname === "/scraper-pool"
  const keysActive = pathname === "/keys"
  const billingActive = pathname === "/billing"
  const settingsActive = pathname === "/settings"

  const [scrapingOpen, setScrapingOpen] = React.useState(() => scrapingActive)
  const [flyoutOpen, setFlyoutOpen] = React.useState(false)
  const [flyoutRect, setFlyoutRect] = React.useState<DOMRect | null>(null)
  const groupBtnRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!collapsed) setFlyoutOpen(false)
  }, [collapsed])

  function openFlyout() {
    const rect = groupBtnRef.current?.getBoundingClientRect() ?? null
    setFlyoutRect(rect)
    setFlyoutOpen(true)
  }

  const scrapingFlyoutItems: FlyoutChild[] | null =
    collapsed && flyoutOpen
      ? SCRAPING_CHILDREN.map((c) => ({
          label: c.label,
          href: `/scraping?endpoint=${c.endpoint}`,
          active: scrapingActive && endpoint === c.endpoint,
        }))
      : null

  return (
    <>
      <aside
        aria-label="Primary"
        className={cn(
          "relative flex flex-col border-r border-border bg-background motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        {/* Brand row */}
        <div className={cn("flex items-center h-14 border-b border-border", collapsed ? "justify-center" : "px-4")}>
          <Link
            href="/overview"
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 select-none rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              collapsed && "justify-center"
            )}
            aria-label="DataBlue dashboard home"
          >
            <span
              className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background font-[family-name:var(--font-dot)] text-base"
            >
              D
            </span>
            {!collapsed && (
              <span className="font-[family-name:var(--font-dot)] text-base tracking-tight text-foreground">
                Data Blue
              </span>
            )}
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className={cn("flex-1 py-3", collapsed ? "px-2" : "px-3")}
          id="dashboard-primary-nav"
        >
          <div className="flex flex-col gap-1">
            <SidebarLeaf
              icon={LayoutGrid}
              label="Overview"
              href="/overview"
              active={overviewActive}
              collapsed={collapsed}
              onClick={onNavigate}
            />

            <SidebarGroup
              icon={Link2}
              label="Scraping"
              active={scrapingActive}
              expanded={scrapingOpen}
              onToggle={() => setScrapingOpen((o) => !o)}
              collapsed={collapsed}
              flyoutAnchorRef={groupBtnRef}
              onFlyoutOpen={openFlyout}
            >
              {SCRAPING_CHILDREN.map((c) => (
                <SidebarChild
                  key={c.endpoint}
                  label={c.label}
                  href={`/scraping?endpoint=${c.endpoint}`}
                  active={scrapingActive && endpoint === c.endpoint}
                  onClick={onNavigate}
                />
              ))}
            </SidebarGroup>

            <SidebarLeaf
              icon={Layers}
              label="Scraper Pool"
              href="/scraper-pool"
              active={poolActive}
              collapsed={collapsed}
              onClick={onNavigate}
            />
            <SidebarLeaf
              icon={KeyIcon}
              label="API Keys"
              href="/keys"
              active={keysActive}
              collapsed={collapsed}
              onClick={onNavigate}
            />
            <SidebarLeaf
              icon={CreditCard}
              label="Billing"
              href="/billing"
              active={billingActive}
              collapsed={collapsed}
              onClick={onNavigate}
              badge={
                <span className="inline-flex items-center rounded-full bg-accent/10 px-2 py-0.5 text-[10px] leading-4 font-medium text-accent capitalize">
                  {planName}
                </span>
              }
            />
            {role === "admin" && (
              <SidebarLeaf
                icon={Shield}
                label="Admin"
                href="/admin"
                collapsed={collapsed}
                onClick={onNavigate}
              />
            )}
            <SidebarLeaf
              icon={SettingsIcon}
              label="Settings"
              href="/settings"
              active={settingsActive}
              collapsed={collapsed}
              onClick={onNavigate}
            />
          </div>

          <div className="my-3 border-t border-border" />

          <div className="flex flex-col gap-1">
            <SidebarLeaf
              icon={Sparkles}
              label="What's New"
              href="https://github.com/datablue/releases"
              collapsed={collapsed}
              external
            />
            <SidebarLeaf
              icon={FileText}
              label="Docs"
              href="https://docs.datablue.dev"
              collapsed={collapsed}
              external
            />
          </div>
        </nav>

        <div
          className={cn(
            "flex flex-col gap-3 border-t border-border",
            collapsed ? "items-center p-3" : "p-4"
          )}
        >
          <SidebarThemeToggle collapsed={collapsed} />
        </div>

        {/* Edge chevron toggle */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-pressed={collapsed}
          aria-expanded={!collapsed}
          aria-controls="dashboard-primary-nav"
          title={`${collapsed ? "Expand" : "Collapse"} sidebar ([)`}
          className="group absolute -right-3 top-4 z-10 hidden md:flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground ring-1 ring-inset ring-border/40 shadow-sm hover:bg-muted active:scale-95 active:bg-muted active:shadow-inner motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ChevronLeft
            className={cn(
              "size-3.5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </aside>

      {collapsed && flyoutOpen && (
        <SidebarFlyout
          title="Scraping"
          items={scrapingFlyoutItems}
          anchorRect={flyoutRect}
          onClose={() => setFlyoutOpen(false)}
        />
      )}
    </>
  )
}
