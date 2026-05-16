import {
  Cpu,
  Workflow,
  Database,
  Code2,
  Sparkles,
  Bot,
  Brain,
  type LucideIcon,
  Zap,
  GitBranch,
  Send,
  Timer,
  Sheet,
  Table2,
  StickyNote,
  Server,
  MessageSquareCode,
  TerminalSquare,
  Wind,
  PlayCircle,
} from "lucide-react"
import { MagicText } from "@/components/ui/magic-text"

const INTEGRATION_CARD_CLIP =
  "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px))"

type IntegItem = { Icon: LucideIcon; label: string }
type IntegCol = { heading: string; HeadIcon: LucideIcon; items: IntegItem[] }

const COLS: IntegCol[] = [
  {
    heading: "AI & LLM frameworks",
    HeadIcon: Cpu,
    items: [
      { Icon: GitBranch, label: "LangChain" },
      { Icon: Bot, label: "CrewAI" },
      { Icon: Brain, label: "LlamaIndex" },
      { Icon: Sparkles, label: "Anthropic MCP" },
    ],
  },
  {
    heading: "No-code automation",
    HeadIcon: Workflow,
    items: [
      { Icon: Zap, label: "Zapier" },
      { Icon: Workflow, label: "Make.com" },
      { Icon: Send, label: "n8n" },
      { Icon: Timer, label: "Pipedream" },
    ],
  },
  {
    heading: "Data & storage",
    HeadIcon: Database,
    items: [
      { Icon: Sheet, label: "Google Sheets" },
      { Icon: Table2, label: "Airtable" },
      { Icon: StickyNote, label: "Notion" },
      { Icon: Server, label: "Supabase" },
    ],
  },
  {
    heading: "Developer tools",
    HeadIcon: Code2,
    items: [
      { Icon: MessageSquareCode, label: "Claude Desktop" },
      { Icon: TerminalSquare, label: "Cursor" },
      { Icon: Wind, label: "Windsurf" },
      { Icon: PlayCircle, label: "Replit" },
    ],
  },
]

export function Integrations() {
  return (
    <section className="mx-auto max-w-[1280px] px-7 py-12">
      <div className="serp-reveal reveal flex flex-col items-center gap-[18px] text-center mb-[18px]">
        <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-[5px] rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
          // Integrations
        </span>
        <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none font-normal text-foreground">
          Works with <span className="text-serp-blue">your stack.</span>
        </h2>
        <MagicText 
          text="The Google SERP API plugs into the tools you already use. Group by category to find your fit."
          className="justify-center"
          textClassName="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]"
        />
      </div>

      <div className="serp-reveal-stagger reveal-stagger mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[18px]">
        {COLS.map((col) => (
          <div
            key={col.heading}
            className="group rounded-3xl border border-border bg-card p-6 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.16)] transition-[border-color,box-shadow,transform] duration-[250ms] hover:-translate-y-0.5 hover:border-foreground/12 hover:shadow-[0_22px_44px_-30px_rgba(15,23,42,0.2)]"
            style={{ clipPath: INTEGRATION_CARD_CLIP }}
          >
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-serp-fg-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563eb]/10 text-[#2563eb]">
                  <col.HeadIcon size={14} strokeWidth={1.7} />
                </span>
                <span>{col.heading}</span>
              </div>
            </div>
            <ul className="mt-5 list-none space-y-2 p-0">
              {col.items.map((it) => (
                <li
                  key={it.label}
                  className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background px-3.5 py-3 text-[14px] text-serp-fg-2 transition-all duration-[200ms] hover:border-border hover:bg-muted/40 hover:text-foreground"
                >
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-[#2563eb]">
                    <it.Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span className="font-medium tracking-tight">{it.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-6 px-[18px] py-[14px] border border-dashed border-serp-line-2 rounded-[10px] text-[13px] text-serp-fg-3 text-center bg-white dark:bg-serp-bg-2">
        <b className="text-foreground font-medium">Coming soon</b> · Slack bot for SERP alerts · Discord integration · GitHub Actions for scheduled rank tracking
      </div>
    </section>
  )
}
