"use client"

import * as React from "react"
import { useThemeTransition } from "@/lib/use-theme-transition"
import { useAuth } from "@/lib/use-auth"
import { cn } from "@/lib/utils"
import { Sun, Moon, HamburgerMd, ChevronDown } from "react-coolicons"
import { 
  LayoutGrid, Network, Search, Map as MapIcon, Globe,
  Columns2, Clock, Activity, MessageSquare,
  SearchCode, Bot, UserPlus, ArrowRight, ExternalLink
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

interface DropdownItem {
  label: string
  description: string
  href: string
  badge?: string
  icon: React.ReactNode
}

interface DropdownSection {
  title: string
  items: DropdownItem[]
  featured?: {
    title: string
    description: string
    href: string
    tag?: string
  }
}

interface NavLink {
  label: string
  href: string
  /** Single-column dropdown — used for simple lists like Resources */
  dropdown?: DropdownItem[]
  /** Multi-column mega menu — used for Products */
  mega?: DropdownSection[]
}

const navLinks: NavLink[] = [
  {
    label: "Products",
    href: "#products",
    mega: [
      {
        title: "Endpoints",
        items: [
          { label: "Scrape API", description: "Extract data from any webpage", href: "/docs#scrape", icon: <LayoutGrid className="size-4" /> },
          { label: "Crawl API", description: "Walk entire domains at scale", href: "/docs#crawl", icon: <Network className="size-4" /> },
          { label: "Search API", description: "Web search with instant scraping", href: "/docs#search", icon: <Search className="size-4" /> },
          { label: "Map API", description: "Fast URL discovery across a domain", href: "/docs#map", icon: <MapIcon className="size-4" /> },
        ],
      },
      {
        title: "Use Cases",
        items: [
          { label: "Deep Research", description: "Multi-step web research with live data", href: "/docs#introduction", icon: <SearchCode className="size-4" /> },
          { label: "AI Agent Tools", description: "Give AI agents live web access with MCP", href: "/docs#introduction", icon: <Bot className="size-4" /> },
          { label: "Lead Enrichment", description: "Build sales pipelines with web data", href: "/docs#introduction", icon: <UserPlus className="size-4" /> },
        ],
      },
      {
        title: "Specialized",
        items: [
          { label: "Google SERP API", description: "Real-time Google search results in JSON", href: "/docs#google-search", icon: <Globe className="size-4" />, badge: "New" },
        ],
        featured: {
          title: "DataBlue + Replit Agent",
          description: "See how Replit uses our SERP API to power their world-class AI coding agent.",
          href: "/docs#google-search",
          tag: "Customer Story"
        }
      },
    ],
  },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
  {
    label: "Resources",
    href: "#resources",
    dropdown: [
      { label: "Compare", description: "DataBlue vs SerpAPI, ScraperAPI & more", href: "/compare", icon: <Columns2 className="size-4" /> },
      { label: "Changelog", description: "What we shipped recently", href: "/changelog", icon: <Clock className="size-4" /> },
      { label: "Status", description: "Uptime and incident history", href: "/status", icon: <Activity className="size-4" /> },
      { label: "Discord", description: "Join our developer community", href: "https://discord.gg/datablue", icon: <MessageSquare className="size-4" /> },
    ],
  },
]

// --- Animation Variants ---
const menuVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.96 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 32,
      staggerChildren: 0.03,
      delayChildren: 0.04
    }
  },
  exit: { 
    opacity: 0, 
    y: 8, 
    scale: 0.98,
    transition: { duration: 0.15, ease: "easeOut" }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } }
}

function DropdownItemRow({ 
  item, 
  variant = "light" 
}: { 
  item: DropdownItem, 
  variant?: "light" | "dark" 
}) {
  return (
    <motion.div variants={itemVariants}>
      <a
        href={item.href}
        className={cn(
          "group flex items-start gap-3.5 rounded-xl px-4 py-3 transition-all duration-200",
          variant === "dark" 
            ? "hover:bg-white/5" 
            : "hover:bg-[#f5f5f7] dark:hover:bg-white/[0.03]"
        )}
      >
        <div className={cn(
          "mt-1 flex size-5 shrink-0 items-center justify-center transition-all duration-200",
          variant === "dark"
            ? "text-[#6a82ff] group-hover:text-white"
            : "text-[#1a3cff]/60 group-hover:text-[#1a3cff] dark:text-[#6a82ff]/60 dark:group-hover:text-[#6a82ff]"
        )}>
          {item.icon}
        </div>
        <div className="min-w-0">
          <p className={cn(
            "flex items-center gap-2 text-[14px] font-semibold tracking-tight transition-colors duration-200",
            variant === "dark"
              ? "text-white group-hover:text-white"
              : "text-foreground group-hover:text-[#1a3cff] dark:group-hover:text-[#6a82ff]"
          )}>
            <span>{item.label}</span>
            {item.badge && (
              <span className="rounded-full bg-serp-blue/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-serp-blue">
                {item.badge}
              </span>
            )}
          </p>
          <p className={cn(
            "mt-0.5 text-[12.5px] leading-relaxed transition-colors duration-200",
            variant === "dark"
              ? "text-white/40 group-hover:text-white/60"
              : "text-muted-foreground/60 group-hover:text-muted-foreground/80"
          )}>
            {item.description}
          </p>
        </div>
      </a>
    </motion.div>
  )
}

function NavDropdown({ items }: { items: DropdownItem[] }) {
  return (
    <motion.div
      variants={menuVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute left-1/2 -translate-x-1/2 top-full pt-4"
    >
      <div className="w-[360px] rounded-2xl border border-border bg-white dark:bg-[#0b0b0e] p-2 shadow-[0_24px_64px_rgba(0,0,0,0.1)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
        {items.map((item) => <DropdownItemRow key={item.label} item={item} />)}
      </div>
    </motion.div>
  )
}

function NavMegaMenu({ sections }: { sections: DropdownSection[] }) {
  return (
    <motion.div
      variants={menuVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute left-1/2 -translate-x-1/2 top-full pt-4"
    >
      <div className="flex w-[920px] items-stretch rounded-2xl border border-border bg-white dark:bg-[#0b0b0e] shadow-[0_32px_80px_rgba(0,0,0,0.12)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Main Content Area: Airy & Balanced */}
        <div className="flex flex-[1.8] divide-x divide-border/30 p-8 pr-0">
          {sections.slice(0, 2).map((section) => (
            <div key={section.title} className="flex-1 pr-8">
              <p className="px-4 pb-5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => <DropdownItemRow key={item.label} item={item} />)}
              </div>
            </div>
          ))}
        </div>

        {/* Specialized + Featured Section: Integrated & Clean */}
        <div className="flex-1 bg-[#f9f9fb] dark:bg-white/[0.015] p-8 flex flex-col gap-8 border-l border-border/40">
          {sections.slice(2).map((section) => (
            <div key={section.title}>
              <p className="px-4 pb-5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <DropdownItemRow key={item.label} item={item} />
                ))}
              </div>
              {section.featured && (
                <motion.div variants={itemVariants}>
                  <a 
                    href={section.featured.href} 
                    className="group mt-8 block rounded-2xl border border-border bg-white dark:bg-[#0d0d0f] p-5 transition-all duration-300 hover:border-[#1a3cff]/30 hover:shadow-[0_12px_24px_rgba(0,0,0,0.03)] dark:hover:shadow-[0_12px_24px_rgba(26,60,255,0.05)]"
                  >
                     <div className="flex items-center gap-2 mb-3">
                      <div className="size-1.5 rounded-full bg-[#1a3cff] dark:bg-[#6a82ff] animate-pulse shadow-[0_0_8px_rgba(26,60,255,0.4)]" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#1a3cff] dark:text-[#6a82ff]">{section.featured.tag}</span>
                    </div>
                    <p className="text-[14px] font-semibold text-foreground group-hover:text-[#1a3cff] dark:group-hover:text-[#6a82ff] transition-colors">{section.featured.title}</p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground/60 group-hover:text-muted-foreground/80 transition-colors">{section.featured.description}</p>
                    <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-[#1a3cff] dark:text-[#6a82ff]">
                      Read Story <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                  </a>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useThemeTransition()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-150 hover:bg-muted hover:text-foreground"
      >
        <Sun className="size-4" />
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={toggleTheme}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-150 hover:bg-muted hover:text-foreground"
    >
      {resolvedTheme === "dark" ? (
        <Sun className="size-4" />
      ) : (
        <Moon className="size-4" />
      )}
    </button>
  )
}

const START_FREE_CLASSES =
  "inline-flex items-center justify-center h-9 px-4 sm:px-5 text-sm font-medium whitespace-nowrap rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.97] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"

/** AuthCTA — shows Dashboard pill ONLY when logged in. */
function AuthCTA({ className = "" }: { className?: string }) {
  const { isLoggedIn, mounted } = useAuth()
  if (!mounted || !isLoggedIn) return null
  return (
    <a href="https://app.datablue.dev/dashboard" className={cn(START_FREE_CLASSES, className)}>
      Dashboard
    </a>
  )
}

/** StartFreeCTA — primary signup pill, shown ONLY when logged out. */
function StartFreeCTA({ className = "" }: { className?: string }) {
  const { isLoggedIn, mounted } = useAuth()
  if (!mounted || isLoggedIn) return null
  return (
    <a href="/signup" className={cn(START_FREE_CLASSES, className)}>
      Start Free
    </a>
  )
}

export function Navbar() {
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [cursorNear, setCursorNear] = React.useState(false)
  const [hasInitialized, setHasInitialized] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  React.useEffect(() => {
    const t = setTimeout(() => setHasInitialized(true), 1500)
    return () => clearTimeout(t)
  }, [])

  React.useEffect(() => {
    const onMove = (e: MouseEvent) => setCursorNear(e.clientY < 120)
    window.addEventListener("mousemove", onMove, { passive: true })
    return () => window.removeEventListener("mousemove", onMove)
  }, [])

  const expanded = !hasInitialized || cursorNear || openDropdown !== null

  function handleEnter(label: string) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setOpenDropdown(label)
  }

  function handleLeave() {
    timeoutRef.current = setTimeout(() => setOpenDropdown(null), 150)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[120px]" />
      <div className="flex justify-center px-6 pt-4">
      <div
        className={cn(
          "flex h-[60px] items-center justify-between rounded-full border border-border bg-background/95 backdrop-blur-md transition-[max-width,padding,box-shadow,gap] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          "w-full max-md:max-w-[1180px] max-md:px-6",
          expanded ? "md:max-w-[1180px] md:px-6 md:gap-0" : "md:max-w-[340px] md:px-5 md:gap-2",
          scrolled ? "shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)]" : "shadow-none"
        )}
      >
        <a href="/" className="flex-shrink-0 select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-dark.png" alt="DataBlue" className="h-7 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-light.png" alt="DataBlue" className="h-7 w-auto hidden dark:block" />
        </a>

        <nav
          aria-hidden={!expanded}
          className={cn(
            "hidden md:flex items-center gap-1 transition-[max-width,opacity,transform] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
            expanded ? "md:max-w-[820px] opacity-100 translate-x-0 overflow-visible" : "md:max-w-0 opacity-0 -translate-x-2 pointer-events-none overflow-hidden"
          )}
        >
          {navLinks.map((link) => {
            const hasMenu = !!(link.dropdown || link.mega)
            return (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => hasMenu && handleEnter(link.label)}
                onMouseLeave={handleLeave}
              >
                <a
                  href={hasMenu ? undefined : link.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-semibold tracking-tight text-muted-foreground rounded-lg transition-all duration-150 select-none cursor-pointer",
                    openDropdown === link.label ? "text-foreground bg-muted" : "hover:text-foreground hover:bg-muted"
                  )}
                >
                  {link.label}
                  {hasMenu && <ChevronDown className={cn("size-3.5 transition-transform duration-200", openDropdown === link.label ? "rotate-180" : "")} />}
                </a>
                {mounted && openDropdown === link.label && (
                  <>
                    {link.dropdown && <NavDropdown items={link.dropdown} />}
                    {link.mega && <NavMegaMenu sections={link.mega} />}
                  </>
                )}
              </div>
            )
          })}
        </nav>

        <div className="flex flex-shrink-0 items-center gap-2">
          <div
            aria-hidden={!expanded}
            className={cn(
              "hidden md:inline-flex overflow-hidden transition-[max-width,opacity] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
              expanded ? "md:max-w-[40px] opacity-100" : "md:max-w-0 opacity-0 pointer-events-none"
            )}
          >
            <ThemeToggle />
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <AuthCTA />
            <StartFreeCTA />
          </div>

          <Sheet>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden">
                  <HamburgerMd className="size-5" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-72 sm:max-w-72 pt-12">
              <SheetHeader className="px-6 pb-4">
                <SheetTitle>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-dark.png" alt="DataBlue" className="h-6 w-auto dark:hidden" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-light.png" alt="DataBlue" className="h-6 w-auto hidden dark:block" />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {navLinks.map((link) => {
                  if (link.mega) {
                    return (
                      <div key={link.label}>
                        {link.mega.map((section) => (
                          <div key={section.title}>
                            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mt-3">
                              {section.title}
                            </p>
                            {section.items.map((item) => (
                              <a
                                key={item.label}
                                href={item.href}
                                className="flex items-center gap-3 px-3 py-2.5 text-[15px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors duration-150"
                              >
                                <div className="text-muted-foreground/40 shrink-0">{item.icon}</div>
                                <span>{item.label}</span>
                              </a>
                            ))}
                          </div>
                        ))}
                      </div>
                    )
                  }
                  if (link.dropdown) {
                    return (
                      <div key={link.label}>
                        <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mt-3">
                          {link.label}
                        </p>
                        {link.dropdown.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            className="flex items-center gap-3 px-3 py-2.5 text-[15px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors duration-150"
                          >
                            <div className="text-muted-foreground/40 shrink-0">{item.icon}</div>
                            <span>{item.label}</span>
                          </a>
                        ))}
                      </div>
                    )
                  }
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      className="flex items-center px-3 py-2.5 text-[15px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors duration-150"
                    >
                      {link.label}
                    </a>
                  )
                })}
              </nav>
              <div className="flex flex-col gap-3 px-4 mt-6">
                <AuthCTA className="w-full" />
                <StartFreeCTA className="w-full" />
                <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 mt-2">
                  <span className="text-sm text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      </div>
    </header>
  )
}
