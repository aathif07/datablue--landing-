import { ArrowDown } from "lucide-react"

const HTML_SAMPLE = `<span class="hg">&lt;</span><span class="ht">div</span> <span class="ha">class</span>=<span class="hv">"yuRUbf MjjYud xpd vt6azd hlcw0c"</span> <span class="ha">data-ved</span>=<span class="hv">"2ahUKEwi9..."</span><span class="hg">&gt;</span><span class="hg">&lt;</span><span class="ht">a</span> <span class="ha">href</span>=<span class="hv">"/url?q=https://runnersworld.com&amp;sa=U..."</span><span class="hg">&gt;</span><span class="hg">&lt;</span><span class="ht">h3</span> <span class="ha">class</span>=<span class="hv">"LC20lb MBeuO DKV0Md"</span><span class="hg">&gt;</span>The 12 Best Running Shoes of 2026<span class="hg">&lt;/</span><span class="ht">h3</span><span class="hg">&gt;</span><span class="hg">&lt;/</span><span class="ht">a</span><span class="hg">&gt;</span><span class="hg">&lt;</span><span class="ht">cite</span> <span class="ha">class</span>=<span class="hv">"qLRx3b tjvcx"</span><span class="hg">&gt;</span>runnersworld.com<span class="hg">&lt;/</span><span class="ht">cite</span><span class="hg">&gt;</span><span class="hcm"> &lt;!-- + 4,810 more lines --&gt;</span>`

const JSON_SAMPLE = `<span class="jp">{</span>
  <span class="jk">"position"</span><span class="jp">:</span> <span class="jn">1</span><span class="jp">,</span>
  <span class="jk">"title"</span><span class="jp">:</span> <span class="js">"The 12 Best Running Shoes of 2026"</span><span class="jp">,</span>
  <span class="jk">"link"</span><span class="jp">:</span> <span class="js">"https://runnersworld.com/best-running"</span><span class="jp">,</span>
  <span class="jk">"domain"</span><span class="jp">:</span> <span class="js">"runnersworld.com"</span><span class="jp">,</span>
  <span class="jk">"snippet"</span><span class="jp">:</span> <span class="js">"Our editors tested 60+ pairs…"</span><span class="jp">,</span>
  <span class="jk">"rich_snippet"</span><span class="jp">:</span> <span class="jp">{</span> <span class="jk">"rating"</span><span class="jp">:</span> <span class="jn">4.7</span> <span class="jp">},</span>
  <span class="jk">"sitelinks"</span><span class="jp">:</span> <span class="jp">[</span> <span class="jn">4</span> <span class="jb">items</span> <span class="jp">]</span>
<span class="jp">}</span>`

export function FeatureHtmlJsonVisual() {
  return (
    <div className="feat-vis f1-vis border border-serp-line rounded-xl bg-white dark:bg-serp-bg-2 overflow-hidden min-h-[280px] relative p-3.5 flex flex-col gap-2.5 min-w-0">
      {/* BEFORE — raw HTML */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-serp-line bg-white dark:bg-serp-bg-3 font-mono text-[11px] text-serp-fg">
            <span className="w-[7px] h-[7px] rounded-full bg-[#ef4444] shadow-[0_0_0_3px_rgba(239,68,68,0.15)]" />
            raw_html.txt
          </span>
          <span className="font-mono text-[10px] tracking-[0.04em] text-serp-fg-3 uppercase">
            214 KB · 4,812 lines · ~52K tokens
          </span>
        </div>
        <div className="relative h-[78px] border border-serp-line rounded-lg bg-serp-bg-2 dark:bg-serp-bg-3 overflow-hidden after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[38px] after:bg-gradient-to-b after:from-transparent after:to-serp-bg-2 dark:after:to-serp-bg-3 after:pointer-events-none">
          <pre
            className="f1-html-code px-3 py-2.5 m-0 font-mono text-[10.5px] leading-[1.55] text-serp-fg-3 whitespace-pre-wrap break-all opacity-70"
            dangerouslySetInnerHTML={{ __html: HTML_SAMPLE }}
          />
        </div>
      </div>

      {/* CONNECTOR */}
      <div className="flex items-center gap-2.5 py-1">
        <span className="flex-1 h-px bg-serp-line" />
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-serp-blue-soft text-serp-blue font-mono text-[10px] tracking-[0.14em] uppercase font-medium">
          <ArrowDown size={12} strokeWidth={2} />
          DataBlue parses
        </span>
        <span className="flex-1 h-px bg-serp-line" />
      </div>

      {/* AFTER — clean JSON */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-serp-line bg-white dark:bg-serp-bg-3 font-mono text-[11px] text-serp-fg">
            <span className="w-[7px] h-[7px] rounded-full bg-[#22c55e] shadow-[0_0_0_3px_rgba(34,197,94,0.15)]" />
            response.json
          </span>
          <span className="font-mono text-[10px] tracking-[0.04em] text-[#15803d] dark:text-[#4ade80] uppercase">
            14 KB · 18 typed fields · LLM-ready
          </span>
        </div>
        <div className="f1-json-box border border-serp-line rounded-lg bg-[#0b0b0e] px-4 py-3.5 overflow-auto max-h-[220px]">
          <pre
            className="m-0 font-mono text-[12px] leading-[1.7] text-[#e8e8e2]"
            dangerouslySetInnerHTML={{ __html: JSON_SAMPLE }}
          />
        </div>
      </div>

      {/* Runtime-injected syntax-highlighting classes for the HTML/JSON sample */}
      <style>{`
        .f1-html-code .hg { color: #9a9a92; }
        .f1-html-code .ht { color: #6b6b66; }
        .f1-html-code .ha { color: #6b6b66; }
        .f1-html-code .hv { color: #6b6b66; }
        .f1-html-code .hcm { color: #9a9a92; font-style: italic; }
        :is(.dark) .f1-html-code .ht { color: #94a3b8; }
        :is(.dark) .f1-html-code .hg { color: #64748b; }
        :is(.dark) .f1-html-code .hcm { color: #475569; }
        .f1-json-box .jk { color: #7dd3fc; }
        .f1-json-box .js { color: #86efac; }
        .f1-json-box .jn { color: #fbbf24; }
        .f1-json-box .jp { color: rgba(255,255,255,0.45); }
        .f1-json-box .jb { color: rgba(255,255,255,0.5); font-style: italic; }
      `}</style>
    </div>
  )
}

export function FeatureHtmlJsonText() {
  return (
    <div className="flex flex-col gap-3.5 min-w-0 pr-8">
      <h3 className="font-[family-name:var(--font-dot)] text-[34px] font-normal leading-none text-serp-fg max-[640px]:text-[clamp(36px,9vw,48px)]">
        Structured JSON,
        <br />
        not raw HTML.
      </h3>
      <p className="text-[15px] leading-[1.7] text-serp-fg-2">
        Other Google scrapers hand you a 200KB blob of HTML and wish you luck. DataBlue parses every
        Google SERP into clean, predictable JSON — every field named, typed, and ready to use.
      </p>
      <div className="mt-2.5 border-l-2 border-serp-blue pl-4 py-1.5 flex flex-col gap-2">
        <span className="font-mono text-[10.5px] tracking-[0.16em] text-serp-fg-3 uppercase">
          // What you skip
        </span>
        <li className="list-none text-[13.5px] text-serp-fg-2 pl-[18px] relative leading-[1.5] before:content-['×'] before:absolute before:left-0 before:text-[#ef4444] before:font-semibold">
          BeautifulSoup pipelines that break with every Google layout shift
        </li>
        <li className="list-none text-[13.5px] text-serp-fg-2 pl-[18px] relative leading-[1.5] before:content-['×'] before:absolute before:left-0 before:text-[#ef4444] before:font-semibold">
          Token-heavy HTML being fed into your LLM
        </li>
        <li className="list-none text-[13.5px] text-serp-fg-2 pl-[18px] relative leading-[1.5] before:content-['×'] before:absolute before:left-0 before:text-[#ef4444] before:font-semibold">
          Edge-case parsers for AI overviews & video carousels
        </li>
      </div>
      <div className="mt-3.5 px-4 py-3.5 bg-[#0b0b0e] text-[#e8e8e2] rounded-[10px] flex items-center gap-3 flex-wrap">
        <span className="font-mono text-[10.5px] tracking-[0.16em] text-white/50 uppercase">
          RESULT
        </span>
        <span className="text-[14px]">
          <strong className="text-[#86efac] font-medium">80% smaller</strong> payloads ·{" "}
          <strong className="text-[#86efac] font-medium">6× cheaper</strong> LLM calls when piping
          SERPs into Claude, GPT or Gemini.
        </span>
      </div>
    </div>
  )
}
