"use client"

import * as React from "react"
import { Copy, ExternalLink, Sparkles } from "lucide-react"
import { DashCard, Chip, Segmented } from "@/components/dashboard/primitives"
import { useToast } from "@/lib/use-toast"

type Client = "claude" | "cursor" | "cline"

const INSTALL_CMD = "npx @datablue/mcp install"

const CONFIGS: Record<Client, string> = {
  claude: `{
  "mcpServers": {
    "datablue": {
      "command": "npx",
      "args": ["-y", "@datablue/mcp"],
      "env": {
        "DATABLUE_API_KEY": "<your-key>"
      }
    }
  }
}`,
  cursor: `{
  "mcp": {
    "datablue": {
      "command": "npx",
      "args": ["-y", "@datablue/mcp"],
      "env": {
        "DATABLUE_API_KEY": "<your-key>"
      }
    }
  }
}`,
  cline: `{
  "mcpServers": {
    "datablue": {
      "command": "npx",
      "args": ["-y", "@datablue/mcp@latest"],
      "env": {
        "DATABLUE_API_KEY": "<your-key>"
      }
    }
  }
}`,
}

const CLIENT_LABEL: Record<Client, string> = {
  claude: "Claude Desktop",
  cursor: "Cursor",
  cline: "Cline",
}

function CodeBlock({ value, label }: { value: string; label: string }) {
  const { push } = useToast()
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      push({ title: `${label} copied`, tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }
  return (
    <div className="group/code relative rounded-xl border border-border bg-muted/40">
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground whitespace-pre">
        {value}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground motion-safe:transition-all motion-safe:duration-150 opacity-0 hover:bg-muted group-hover/code:opacity-100 group-focus-within/code:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <Copy className="size-3.5" />
      </button>
    </div>
  )
}

export function McpCard() {
  const [client, setClient] = React.useState<Client>("claude")
  return (
    <DashCard className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">MCP Server</p>
          <p className="mt-1 font-[family-name:var(--font-dot)] text-xl text-foreground">
            Use DataBlue from your AI editor
          </p>
        </div>
        <Chip tone="accent">
          <Sparkles className="size-3" /> Beta
        </Chip>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">Install</p>
          <CodeBlock value={INSTALL_CMD} label="Install command" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-foreground">Config</p>
            <Segmented<Client>
              value={client}
              onChange={setClient}
              options={[
                { value: "claude", label: "Claude" },
                { value: "cursor", label: "Cursor" },
                { value: "cline", label: "Cline" },
              ]}
            />
          </div>
          <CodeBlock value={CONFIGS[client]} label={`${CLIENT_LABEL[client]} config`} />
        </div>
      </div>

      <a
        href="https://docs.datablue.dev/mcp"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto pt-4 inline-flex items-center gap-1 text-xs text-foreground hover:opacity-70 motion-safe:transition-opacity motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded self-start"
      >
        Read MCP docs <ExternalLink className="size-3" />
      </a>
    </DashCard>
  )
}
