"use client"

import * as React from "react"
import { Copy } from "lucide-react"
import { Segmented } from "@/components/dashboard/primitives"
import { useToast } from "@/lib/use-toast"

function renderInline(text: string) {
  const parts: React.ReactNode[] = []
  let i = 0
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g
  let m: RegExpExecArray | null
  let key = 0
  while ((m = re.exec(text))) {
    if (m.index > i) parts.push(text.slice(i, m.index))
    if (m[1]) parts.push(<strong key={key++}>{m[1]}</strong>)
    else if (m[2]) parts.push(<em key={key++}>{m[2]}</em>)
    else if (m[3]) parts.push(<code key={key++} className="font-mono text-[13px] bg-muted/60 rounded px-1 py-0.5">{m[3]}</code>)
    else if (m[4] && m[5]) parts.push(<a key={key++} href={m[5]} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-2">{m[4]}</a>)
    i = m.index + m[0].length
  }
  if (i < text.length) parts.push(text.slice(i))
  return parts
}

function renderMarkdown(src: string): React.ReactNode {
  const lines = src.split("\n")
  const blocks: React.ReactNode[] = []
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith("```")) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i])
        i++
      }
      i++
      blocks.push(
        <pre key={key++} className="my-3 rounded-lg border border-border bg-muted/40 p-3 overflow-x-auto font-mono text-[13px] text-foreground">
          {code.join("\n")}
        </pre>
      )
      continue
    }
    if (line.startsWith("# ")) {
      blocks.push(<h1 key={key++} className="mt-4 mb-2 text-2xl font-semibold text-foreground">{renderInline(line.slice(2))}</h1>)
      i++
      continue
    }
    if (line.startsWith("## ")) {
      blocks.push(<h2 key={key++} className="mt-4 mb-2 text-xl font-semibold text-foreground">{renderInline(line.slice(3))}</h2>)
      i++
      continue
    }
    if (line.startsWith("### ")) {
      blocks.push(<h3 key={key++} className="mt-3 mb-1.5 text-base font-semibold text-foreground">{renderInline(line.slice(4))}</h3>)
      i++
      continue
    }
    if (line.startsWith("> ")) {
      blocks.push(<blockquote key={key++} className="my-2 border-l-2 border-border pl-3 text-foreground/80">{renderInline(line.slice(2))}</blockquote>)
      i++
      continue
    }
    if (/^[-*]\s/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(lines[i].slice(2))
        i++
      }
      blocks.push(
        <ul key={key++} className="my-2 ml-5 list-disc text-foreground space-y-1">
          {items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}
        </ul>
      )
      continue
    }
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ""))
        i++
      }
      blocks.push(
        <ol key={key++} className="my-2 ml-5 list-decimal text-foreground space-y-1">
          {items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}
        </ol>
      )
      continue
    }
    if (line.trim() === "") {
      i++
      continue
    }
    blocks.push(<p key={key++} className="my-2 text-foreground leading-relaxed">{renderInline(line)}</p>)
    i++
  }
  return blocks
}

export function MarkdownView({ source }: { source: string }) {
  const [view, setView] = React.useState<"rendered" | "raw">("rendered")
  const { push } = useToast()
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      push({ title: "Copied", tone: "success" })
    } catch {
      push({ title: "Copy failed", tone: "error" })
    }
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
        <Segmented<"rendered" | "raw">
          value={view}
          onChange={setView}
          options={[
            { value: "rendered", label: "Rendered" },
            { value: "raw", label: "Raw" },
          ]}
        />
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {view === "rendered" ? (
          <div className="max-w-3xl">{renderMarkdown(source)}</div>
        ) : (
          <pre className="font-mono text-sm text-foreground whitespace-pre-wrap">{source}</pre>
        )}
      </div>
    </div>
  )
}
