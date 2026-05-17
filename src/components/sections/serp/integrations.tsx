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
import { cn } from "@/lib/utils"

type IntegItem = { Icon: LucideIcon; label: string }
type IntegCol = { heading: string; HeadIcon: LucideIcon; items: IntegItem[] }

const COLS: IntegCol[] = [
  {
    heading: "AI & LLM",
    HeadIcon: Cpu,
    items: [
      { Icon: GitBranch, label: "LangChain" },
      { Icon: Bot, label: "CrewAI" },
      { Icon: Brain, label: "LlamaIndex" },
      { Icon: Sparkles, label: "MCP" },
    ],
  },
  {
    heading: "No-code",
    HeadIcon: Workflow,
    items: [
      { Icon: Zap, label: "Zapier" },
      { Icon: Workflow, label: "Make" },
      { Icon: Send, label: "n8n" },
      { Icon: Timer, label: "Pipedream" },
    ],
  },
  {
    heading: "Data",
    HeadIcon: Database,
    items: [
      { Icon: Sheet, label: "Sheets" },
      { Icon: Table2, label: "Airtable" },
      { Icon: StickyNote, label: "Notion" },
      { Icon: Server, label: "Supabase" },
    ],
  },
  {
    heading: "Dev Tools",
    HeadIcon: Code2,
    items: [
      { Icon: MessageSquareCode, label: "Claude" },
      { Icon: TerminalSquare, label: "Cursor" },
      { Icon: Wind, label: "Windsurf" },
      { Icon: PlayCircle, label: "Replit" },
    ],
  },
]

function CardDecorator() {
  return (
    <>
      <span className="absolute -left-px -top-px block size-1.5 rounded-full bg-blue-500"></span>
      <span className="absolute -right-px -top-px block size-1.5 rounded-full bg-blue-500"></span>
      <span className="absolute -bottom-px -left-px block size-1.5 rounded-full bg-blue-500"></span>
      <span className="absolute -bottom-px -right-px block size-1.5 rounded-full bg-blue-500"></span>
    </>
  )
}

export function Integrations() {
  return (
    <section className="py-16 md:py-24 bg-white dark:bg-serp-bg-2">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex flex-col items-center gap-3 text-center mb-10">
          <span className="inline-block border border-serp-line bg-white dark:bg-serp-bg-2 px-3 py-1 rounded-md font-mono text-[10.5px] text-serp-fg-2 tracking-[0.18em] uppercase">
            // Integrations
          </span>
          <h2 className="font-[family-name:var(--font-dot)] text-[clamp(28px,3.6vw,48px)] leading-none text-foreground font-normal">
            Works with <span className="text-serp-blue">your stack.</span>
          </h2>
          <p className="max-w-[620px] text-serp-fg-2 text-[15px] leading-[1.6]">
            The Google SERP API plugs into the tools you already use.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {COLS.map((col) => (
            <div
              key={col.heading}
              className="group relative rounded-xl border border-serp-line bg-white dark:bg-serp-bg-3 p-5 transition-all duration-300 hover:border-serp-blue-soft hover:shadow-lg"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-serp-blue-soft to-transparent text-serp-blue border border-serp-blue-soft">
                  <col.HeadIcon size={14} strokeWidth={2.5} />
                </span>
                <span className="text-[11px] uppercase tracking-wider text-serp-fg-2 font-medium">{col.heading}</span>
              </div>
              <ul className="space-y-1.5">
                {col.items.map((it) => (
                  <li
                    key={it.label}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-serp-fg-2 transition-all duration-150 hover:bg-serp-blue-soft/30 hover:text-foreground cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-serp-bg-3 text-serp-blue border border-serp-line">
                      <it.Icon size={11} strokeWidth={2.5} />
                    </span>
                    <span className="font-medium">{it.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 px-5 py-4 border border-dashed border-serp-line-2 rounded-xl text-[13px] text-serp-fg-3 text-center bg-white dark:bg-serp-bg-3">
          <span className="text-foreground font-medium">Coming soon</span> · Slack bot · Discord · GitHub Actions
        </div>
      </div>
    </section>
  )
}
