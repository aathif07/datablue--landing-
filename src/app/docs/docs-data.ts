/* ================================================================
   docs-data.ts — SINGLE SOURCE OF TRUTH for all documentation content
   ================================================================ */

// ─── Types ───────────────────────────────────────────────────────

export type HttpMethod = "GET" | "POST" | "DELETE";
export type CodeLang = "curl" | "python" | "javascript" | "cli";

export interface Param {
  name: string;
  type: string;
  required?: boolean;
  default?: string;
  description: string;
}

export interface CodeExample {
  lang: CodeLang;
  label: string;
  code: string;
}

export interface EndpointDef {
  id: string;
  title: string;
  method: HttpMethod;
  path: string;
  description: string;
  params: Param[];
  examples: CodeExample[];
  response: string; // JSON string
  credits: number;
  badge?: string;
}

export interface DocSection {
  id: string;
  title: string;
  type: "prose" | "endpoint";
  content?: string; // HTML string for prose
  endpoint?: EndpointDef;
}

export interface SidebarGroup {
  title: string;
  items: { id: string; label: string; icon?: string; badge?: string }[];
}

// ─── Constants ───────────────────────────────────────────────────

const BASE_URL = "https://api.datablue.dev/v1";

// ─── Helper: genExamples ─────────────────────────────────────────

function genExamples(
  method: HttpMethod,
  path: string,
  body?: Record<string, unknown>
): CodeExample[] {
  const url = `${BASE_URL}${path}`;
  const bodyJson = body ? JSON.stringify(body, null, 2) : null;
  const bodyJsonOneLine = body ? JSON.stringify(body) : null;

  // Python body: convert JSON to Python dict literal (True/False/None)
  const pyBody = bodyJson
    ? bodyJson
        .replace(/: true/g, ": True")
        .replace(/: false/g, ": False")
        .replace(/: null/g, ": None")
    : null;

  const curlCode =
    method === "GET"
      ? `curl -X GET "${url}" \\
  -H "Authorization: Bearer YOUR_API_KEY"`
      : `curl -X ${method} "${url}" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${bodyJson}'`;

  const pythonCode =
    method === "GET"
      ? `import requests

response = requests.get(
    "${url}",
    headers={"Authorization": "Bearer YOUR_API_KEY"}
)
print(response.json())`
      : `import requests

response = requests.post(
    "${url}",
    headers={"Authorization": "Bearer YOUR_API_KEY"},
    json=${pyBody}
)
print(response.json())`;

  const jsCode =
    method === "GET"
      ? `const response = await fetch("${url}", {
  headers: {
    "Authorization": "Bearer YOUR_API_KEY"
  }
});
const data = await response.json();
console.log(data);`
      : `const response = await fetch("${url}", {
  method: "${method}",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify(${bodyJson})
});
const data = await response.json();
console.log(data);`;

  const cliCode =
    method === "GET"
      ? `curl -s -H "Authorization: Bearer YOUR_API_KEY" "${url}" | jq .`
      : `curl -s -X ${method} -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d '${bodyJsonOneLine}' "${url}" | jq .`;

  return [
    { lang: "curl", label: "cURL", code: curlCode },
    { lang: "python", label: "Python", code: pythonCode },
    { lang: "javascript", label: "JavaScript", code: jsCode },
    { lang: "cli", label: "CLI", code: cliCode },
  ];
}

// ─── Sidebar Definition ─────────────────────────────────────────

export const SIDEBAR: SidebarGroup[] = [
  {
    title: "Getting Started",
    items: [
      { id: "introduction", label: "Introduction", icon: "BookOpen" },
      { id: "authentication", label: "Authentication", icon: "Key" },
      { id: "quick-start", label: "Quick Start", icon: "Rocket" },
    ],
  },
  {
    title: "Scraping",
    items: [
      { id: "scrape", label: "Scrape", icon: "Globe" },
      { id: "crawl", label: "Crawl", icon: "Network" },
      { id: "search", label: "Search", icon: "Compass" },
      { id: "map", label: "Map", icon: "MapIcon" },
      { id: "extract", label: "Extract", icon: "Sparkles" },
    ],
  },
  {
    title: "Google Data APIs",
    items: [
      { id: "google-search", label: "Google Search", icon: "Search" },
      { id: "google-maps", label: "Google Maps", icon: "MapPin" },
      { id: "google-news", label: "Google News", icon: "Newspaper" },
      { id: "google-finance", label: "Google Finance", icon: "TrendingUp" },
    ],
  },
  {
    title: "YouTube Data APIs",
    items: [
      { id: "youtube-channel", label: "Channel", icon: "Tv", badge: "new" },
      { id: "youtube-videos", label: "Videos", icon: "Play", badge: "new" },
      { id: "youtube-search", label: "Search", icon: "Search", badge: "new" },
      { id: "youtube-video", label: "Video Detail", icon: "Film", badge: "new" },
      { id: "youtube-comments", label: "Comments", icon: "MessageSquare", badge: "new" },
    ],
  },
  {
    title: "Twitter Data APIs",
    items: [
      { id: "twitter-profile", label: "Profile", icon: "User" },
      { id: "twitter-tweets", label: "Tweets", icon: "MessageCircle" },
      { id: "twitter-tweet", label: "Tweet Detail", icon: "Quote" },
      { id: "twitter-search", label: "Search", icon: "Search" },
    ],
  },
  {
    title: "Reddit Data APIs",
    items: [
      { id: "reddit-subreddit", label: "Subreddit", icon: "Hash", badge: "new" },
      { id: "reddit-posts", label: "Posts", icon: "FileText", badge: "new" },
      { id: "reddit-search", label: "Search", icon: "Search", badge: "new" },
      { id: "reddit-user", label: "User", icon: "User", badge: "new" },
    ],
  },
  {
    title: "SDKs",
    items: [
      { id: "sdk-installation", label: "Installation", icon: "Download", badge: "new" },
      { id: "sdk-authentication", label: "Authentication", icon: "Key" },
      { id: "sdk-scrape", label: "Scrape", icon: "Globe" },
      { id: "sdk-crawl", label: "Crawl", icon: "Network" },
      { id: "sdk-search", label: "Search", icon: "Compass" },
      { id: "sdk-map", label: "Map", icon: "MapIcon" },
      { id: "sdk-batch-scrape", label: "Batch Scrape", icon: "Layers" },
      { id: "sdk-error-handling", label: "Error Handling", icon: "AlertTriangle" },
      { id: "sdk-configuration", label: "Configuration", icon: "Settings" },
    ],
  },
  {
    title: "Reference",
    items: [
      { id: "rate-limits", label: "Rate Limits", icon: "Gauge" },
      { id: "error-codes", label: "Error Codes", icon: "AlertTriangle" },
      { id: "webhooks", label: "Webhooks", icon: "Bell" },
      { id: "plans-credits", label: "Plans & Credits", icon: "CreditCard" },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════
// PROSE SECTIONS
// ═══════════════════════════════════════════════════════════════════

const PROSE_INTRODUCTION: DocSection = {
  id: "introduction",
  title: "Introduction",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    <strong class="text-white">DataBlue</strong> is a self-hosted web scraping and structured data API platform.
    It provides a Firecrawl-compatible REST API for scraping, crawling, searching, and extracting content from any website,
    plus 22+ Data APIs for Google, YouTube, Twitter, and Reddit.
  </p>

  <div class="bg-[#1b1c1e] border border-white/5 p-6 mt-6">
    <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-4">Key Features</h3>
    <ul class="list-disc pl-5 space-y-2 text-[#a0a0a0]">
      <li><strong class="text-white">5-tier parallel scraping engine</strong> &mdash; HTTP, stealth browser, Playwright, headless Chrome, and anti-bot bypass run in a staggered race. First valid result wins. Strategy cache remembers winning strategy per domain.</li>
      <li><strong class="text-white">Self-learning strategy cache</strong> &mdash; Domains that require stealth are automatically detected and upgraded to hard mode on subsequent requests. No manual configuration needed.</li>
      <li><strong class="text-white">22+ structured Data APIs</strong> &mdash; Google Search, Maps, News, Finance. YouTube channels, videos, comments. Twitter profiles, tweets. Reddit subreddits, posts, users. All return clean JSON.</li>
      <li><strong class="text-white">100% self-hosted</strong> &mdash; Deploy on your own infrastructure with Docker Compose. No third-party SaaS dependencies. Your data never leaves your servers.</li>
      <li><strong class="text-white">Firecrawl-compatible API</strong> &mdash; Drop-in replacement for Firecrawl. Same endpoint paths, same request/response shapes. Migrate existing integrations with zero code changes.</li>
    </ul>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
    <div class="bg-[#1b1c1e] p-6 border border-white/5">
      <h3 class="text-white text-[14px] font-bold uppercase tracking-tight mb-2">Search</h3>
      <p class="text-[13px] text-[#808080]">Search the web with Google, DuckDuckGo, or Brave and get scraped content from each result page. Returns markdown, HTML, links, screenshots, and structured data.</p>
    </div>
    <div class="bg-[#1b1c1e] p-6 border border-white/5">
      <h3 class="text-white text-[14px] font-bold uppercase tracking-tight mb-2">Scrape</h3>
      <p class="text-[13px] text-[#808080]">Scrape any URL with automatic anti-bot bypass. Returns markdown, HTML, raw HTML, links, screenshots, headings, images, structured data, and LLM-extracted fields.</p>
    </div>
    <div class="bg-[#1b1c1e] p-6 border border-white/5">
      <h3 class="text-white text-[14px] font-bold uppercase tracking-tight mb-2">Extract</h3>
      <p class="text-[13px] text-[#808080]">Extract structured data from any page using natural language prompts and JSON Schema. Powered by LLMs (OpenAI, Anthropic, Groq). Returns typed JSON matching your schema.</p>
    </div>
    <div class="bg-[#1b1c1e] p-6 border border-white/5">
      <h3 class="text-white text-[14px] font-bold uppercase tracking-tight mb-2">Data APIs</h3>
      <p class="text-[13px] text-[#808080]">22+ structured data endpoints for Google (Search, Maps, News, Finance), YouTube (channels, videos, comments), Twitter (profiles, tweets), and Reddit (subreddits, posts, users).</p>
    </div>
  </div>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Make Your First Request</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">curl -X POST "${BASE_URL}/scrape" \\
  -H "Authorization: Bearer wh_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://news.ycombinator.com",
    "formats": ["markdown", "links"]
  }'</code></pre>
</div>`,
};

const PROSE_AUTHENTICATION: DocSection = {
  id: "authentication",
  title: "Authentication",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    DataBlue supports two authentication methods. Both are sent as <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">Authorization: Bearer &lt;token&gt;</code> in the request header.
  </p>

  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Method</th>
        <th class="text-left py-3 pr-4">Format</th>
        <th class="text-left py-3 pr-4">TTL</th>
        <th class="text-left py-3">Source</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">JWT Token</td>
        <td class="py-3 pr-4"><code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">eyJ...</code></td>
        <td class="py-3 pr-4">7 days</td>
        <td class="py-3"><code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">POST /v1/auth/login</code></td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">API Key</td>
        <td class="py-3 pr-4"><code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">wh_...</code></td>
        <td class="py-3 pr-4">Persistent</td>
        <td class="py-3"><code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">Dashboard &rarr; API Keys</code></td>
      </tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">JWT Authentication</h3>
  <p>Obtain a JWT token by authenticating with your email and password:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">curl -X POST "${BASE_URL}/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "password": "your_password"}'

# Response: {"access_token": "eyJ...", "token_type": "bearer"}</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">API Key Authentication (Recommended)</h3>
  <p>API keys are persistent and do not expire. Generate them from the Dashboard under the <strong class="text-white">API Keys</strong> panel. All API keys use the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">wh_</code> prefix.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Use your API key in every request
curl -X POST "${BASE_URL}/scrape" \\
  -H "Authorization: Bearer wh_abc123def456" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com"}'</code></pre>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Security note:</strong> API keys and JWT tokens are interchangeable in the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">Authorization</code> header. Sensitive data (LLM keys, proxy credentials) is encrypted at rest with Fernet (AES-256).</p>
  </div>
</div>`,
};

const PROSE_QUICK_START: DocSection = {
  id: "quick-start",
  title: "Quick Start",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Step 1: Sign Up</h3>
  <p>Create an account at <a href="https://datablue.dev" class="text-white underline underline-offset-2">datablue.dev</a> or register via the API:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">curl -X POST "${BASE_URL}/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "password": "secure_password", "name": "Your Name"}'</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Step 2: Generate an API Key</h3>
  <p>Log into the Dashboard and navigate to <strong class="text-white">API Keys</strong>. Click <strong class="text-white">Create New Key</strong> to generate a persistent API key with the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">wh_</code> prefix.</p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Step 3: Make Your First Request</h3>

  <p class="text-[12px] text-[#606060] uppercase tracking-wider mb-2 font-bold">cURL</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">curl -X POST "${BASE_URL}/scrape" \\
  -H "Authorization: Bearer wh_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://news.ycombinator.com",
    "formats": ["markdown"]
  }'</code></pre>

  <p class="text-[12px] text-[#606060] uppercase tracking-wider mb-2 mt-6 font-bold">Python</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">import requests

response = requests.post(
    "${BASE_URL}/scrape",
    headers={"Authorization": "Bearer wh_your_api_key"},
    json={
        "url": "https://news.ycombinator.com",
        "formats": ["markdown"]
    }
)
data = response.json()
print(data["data"]["markdown"][:200])</code></pre>

  <p class="text-[12px] text-[#606060] uppercase tracking-wider mb-2 mt-6 font-bold">JavaScript</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">const response = await fetch("${BASE_URL}/scrape", {
  method: "POST",
  headers: {
    "Authorization": "Bearer wh_your_api_key",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    url: "https://news.ycombinator.com",
    formats: ["markdown"]
  })
});
const data = await response.json();
console.log(data.data.markdown.slice(0, 200));</code></pre>

  <details class="mt-6 bg-[#1b1c1e] border border-white/5">
    <summary class="p-4 cursor-pointer text-white text-[13px] font-bold uppercase tracking-tight">Example Response</summary>
    <pre class="p-6 overflow-x-auto text-sm leading-relaxed" style="font-family:'JetBrains Mono',monospace"><code class="text-[#808080]">{
  "success": true,
  "data": {
    "markdown": "# Hacker News\\n\\n1. Show HN: I built an open-source web scraper...",
    "metadata": {
      "title": "Hacker News",
      "language": "en",
      "source_url": "https://news.ycombinator.com",
      "status_code": 200,
      "word_count": 1847
    }
  }
}</code></pre>
  </details>
</div>`,
};

// ─── SDK: Installation ──────────────────────────────────────────

const PROSE_SDK_INSTALLATION: DocSection = {
  id: "sdk-installation",
  title: "Installation",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    The official <strong class="text-white">datablue</strong> Python SDK provides both synchronous and asynchronous clients for the DataBlue API.
    Built on <strong class="text-white">httpx</strong> and <strong class="text-white">Pydantic v2</strong>, it offers full type safety, automatic retries with exponential backoff, and strongly-typed response models.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Requirements</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Dependency</th>
        <th class="text-left py-3">Version</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Python</td><td class="py-2">&gt;= 3.10</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">httpx</td><td class="py-2">&gt;= 0.27.0</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">pydantic</td><td class="py-2">&gt;= 2.0.0</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Install from PyPI</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">pip install datablue</code></pre>

  <p class="mt-4">Or with a specific version:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">pip install datablue==2.0.0</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Install with Poetry / uv</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Poetry
poetry add datablue

# uv
uv add datablue</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Verify Installation</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">python -c "import datablue; print(datablue.__version__)"
# 2.0.0</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Quick Start</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    result = client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Async support:</strong> Every method available on <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">DataBlue</code> (sync) is also available on <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">AsyncDataBlue</code> (async) with the same signature. Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">await</code> and <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">async with</code> for the async variant.</p>
  </div>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Using with AI Assistants</h3>
  <p>The v2.0.0 SDK is designed to be AI-first. It ships with two machine-readable reference files that AI coding assistants (Claude Code, Cursor, GitHub Copilot, etc.) can read for accurate code generation:</p>
  <ul class="list-disc pl-5 space-y-2 text-[#a0a0a0] mt-3">
    <li><strong class="text-white">CLAUDE.md</strong> &mdash; A structured quick-reference file at the SDK root (<code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">sdk/CLAUDE.md</code>) containing all method signatures, response models, error types, and common patterns. AI assistants automatically read this file for context.</li>
    <li><strong class="text-white">llms.txt</strong> &mdash; A standardized machine-readable documentation file following the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">llms.txt</code> convention. Provides a condensed API surface for LLM consumption.</li>
  </ul>
  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-4">
    <p class="text-[13px]"><strong class="text-white">Tip:</strong> When using an AI coding assistant with the DataBlue SDK, point it at the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">sdk/</code> directory. The <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">CLAUDE.md</code> file contains every method signature, typed model, and error type with copy-pasteable examples. This eliminates hallucinated API calls and ensures the AI generates code that actually works.</p>
  </div>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">SDK Features</h3>
  <ul class="list-disc pl-5 space-y-2 text-[#a0a0a0]">
    <li><strong class="text-white">Sync + Async clients</strong> &mdash; <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">DataBlue</code> for synchronous code, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">AsyncDataBlue</code> for asyncio/FastAPI/Django</li>
    <li><strong class="text-white">Pydantic v2 response models</strong> &mdash; every response is a typed dataclass with autocomplete and validation</li>
    <li><strong class="text-white">Automatic retries</strong> &mdash; exponential backoff on 429 and 5xx errors, configurable max retries</li>
    <li><strong class="text-white">Context manager support</strong> &mdash; <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">with</code> / <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">async with</code> for clean resource management</li>
    <li><strong class="text-white">Job polling built-in</strong> &mdash; crawl/search blocking methods poll automatically with configurable timeout</li>
    <li><strong class="text-white">Batch scraping</strong> &mdash; concurrent scraping with semaphore-based concurrency control and streaming results</li>
    <li><strong class="text-white">Typed error hierarchy</strong> &mdash; catch specific errors like <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">RateLimitError</code>, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">AuthenticationError</code>, etc.</li>
    <li><strong class="text-white">Environment variable config</strong> &mdash; zero-config setup with <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">DataBlue.from_env()</code></li>
  </ul>
</div>`,
};

// ─── SDK: Authentication ────────────────────────────────────────

const PROSE_SDK_AUTHENTICATION: DocSection = {
  id: "sdk-authentication",
  title: "Authentication",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    The SDK supports three authentication methods: <strong class="text-white">API key</strong> (recommended), <strong class="text-white">environment variables</strong>, and <strong class="text-white">email/password login</strong>.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">API Key (Recommended)</h3>
  <p>Pass your API key directly to the constructor. API keys use the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">wh_</code> prefix and never expire.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

# Sync client
client = DataBlue(api_key="wh_your_api_key")
result = client.scrape("https://example.com")
client.close()

# Or use context manager (recommended)
with DataBlue(api_key="wh_your_api_key") as client:
    result = client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

# Async client
async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    result = await client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Environment Variables</h3>
  <p>Set <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">DATABLUE_API_KEY</code> and optionally <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">DATABLUE_API_URL</code> in your environment, then use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">from_env()</code>:</p>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Shell — set environment variables
export DATABLUE_API_KEY=wh_your_api_key
export DATABLUE_API_URL=https://api.datablue.dev    # optional, default: http://localhost:8000
export DATABLUE_TIMEOUT=120                          # optional, seconds (default: 60)
export DATABLUE_MAX_RETRIES=5                        # optional (default: 3)</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

# Reads all DATABLUE_* environment variables automatically
with DataBlue.from_env() as client:
    result = client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Variable</th>
        <th class="text-left py-3 pr-4">Required</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">DATABLUE_API_KEY</code></td><td class="py-2 pr-4">Yes</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Your API key (wh_... prefix)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">DATABLUE_API_URL</code></td><td class="py-2 pr-4">No</td><td class="py-2 pr-4">http://localhost:8000</td><td class="py-2">Base URL of the DataBlue API</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">DATABLUE_TIMEOUT</code></td><td class="py-2 pr-4">No</td><td class="py-2 pr-4">60</td><td class="py-2">Request timeout in seconds</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">DATABLUE_MAX_RETRIES</code></td><td class="py-2 pr-4">No</td><td class="py-2 pr-4">3</td><td class="py-2">Max retry attempts on transient errors</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Email/Password Login</h3>
  <p>Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">login()</code> to authenticate with email and password. This obtains a JWT token (7-day TTL) and stores it internally on the client instance.</p>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_url="https://api.datablue.dev") as client:
    # Authenticate — JWT is stored automatically
    auth = client.login("you@example.com", "your_password")
    print(f"Token: {auth['access_token'][:20]}...")

    # All subsequent requests use the JWT
    result = client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Async variant
from datablue import AsyncDataBlue

async with AsyncDataBlue(api_url="https://api.datablue.dev") as client:
    await client.login("you@example.com", "your_password")
    result = await client.scrape("https://example.com")</code></pre>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Recommendation:</strong> Use API keys for production and CI/CD. Use email/password login only for interactive scripts or development. API keys are persistent and do not expire, while JWT tokens expire after 7 days.</p>
  </div>
</div>`,
};

// ─── SDK: Scrape ────────────────────────────────────────────────

const PROSE_SDK_SCRAPE: DocSection = {
  id: "sdk-scrape",
  title: "Scrape",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Scrape a single URL and return structured content. The <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">scrape()</code> method is synchronous and returns immediately with the result. The scraping engine uses a 5-tier parallel race: HTTP, stealth browser, Playwright, headless Chrome, and anti-bot bypass &mdash; first valid result wins.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Basic Usage</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    result = client.scrape("https://example.com")
    print(result.success)          # True
    print(result.data.markdown)    # "# Example Domain\\n\\nThis domain is..."
    print(result.data.metadata)    # PageMetadata(title="Example Domain", ...)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">With All Options</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">result = client.scrape(
    "https://news.ycombinator.com",
    formats=["markdown", "html", "links", "screenshot"],
    only_main_content=True,
    wait_for=2000,                          # wait 2s after page load
    timeout=45000,                          # 45s timeout
    include_tags=["article", "main"],       # only these HTML tags
    exclude_tags=["nav", "footer"],         # remove these tags
    headers={"Accept-Language": "en-US"},
    cookies={"session": "abc123"},
    mobile=True,
    mobile_device="iphone_14",
    css_selector="main.content",            # target specific element
    use_proxy=True,
    capture_network=True,
)

print(result.data.markdown)
print(result.data.html)
print(result.data.links)
print(result.data.screenshot)       # base64-encoded PNG
print(result.data.metadata.title)
print(result.data.metadata.word_count)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Saving Screenshots</h3>
  <p>Screenshots are returned as base64-encoded PNG strings. Save to a file, embed in HTML, or pass directly to an LLM:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">import base64

result = client.scrape("https://example.com", formats=["screenshot"])

# Save to file
with open("screenshot.png", "wb") as f:
    f.write(base64.b64decode(result.data.screenshot))

# Embed in HTML
html_img = f'&lt;img src="data:image/png;base64,{result.data.screenshot}" /&gt;'

# Store in database as a string field
db.save(url=result.data.metadata.source_url, screenshot=result.data.screenshot)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    result = await client.scrape(
        "https://example.com",
        formats=["markdown", "links"],
        only_main_content=True,
    )
    print(result.data.markdown)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Browser Actions</h3>
  <p>Execute browser actions before content extraction. Useful for pages that require interaction (clicking buttons, filling forms, scrolling to load content).</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">result = client.scrape(
    "https://example.com/infinite-scroll",
    actions=[
        {"type": "wait", "milliseconds": 1000},
        {"type": "click", "selector": "button.load-more"},
        {"type": "wait", "milliseconds": 2000},
        {"type": "scroll", "direction": "down", "amount": 3},
        {"type": "screenshot"},
    ],
)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Action Types Reference</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Action Type</th>
        <th class="text-left py-3 pr-4">Required Fields</th>
        <th class="text-left py-3 pr-4">Optional Fields</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">click</code></td><td class="py-2 pr-4">selector</td><td class="py-2 pr-4">button, click_count, modifiers</td><td class="py-2">Click an element</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">wait</code></td><td class="py-2 pr-4">&mdash;</td><td class="py-2 pr-4">milliseconds</td><td class="py-2">Wait for duration</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">scroll</code></td><td class="py-2 pr-4">&mdash;</td><td class="py-2 pr-4">direction (up/down), amount</td><td class="py-2">Scroll the page</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">type</code></td><td class="py-2 pr-4">selector, text</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Type text into input</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">screenshot</code></td><td class="py-2 pr-4">&mdash;</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Capture screenshot</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">hover</code></td><td class="py-2 pr-4">selector</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Hover over element</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">press</code></td><td class="py-2 pr-4">key</td><td class="py-2 pr-4">modifiers</td><td class="py-2">Press keyboard key</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">select</code></td><td class="py-2 pr-4">selector, value</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Select dropdown option</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">fill_form</code></td><td class="py-2 pr-4">fields</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Fill multiple form fields</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">evaluate</code></td><td class="py-2 pr-4">script</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Run JavaScript</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">go_back</code></td><td class="py-2 pr-4">&mdash;</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Navigate back</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">go_forward</code></td><td class="py-2 pr-4">&mdash;</td><td class="py-2 pr-4">&mdash;</td><td class="py-2">Navigate forward</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">LLM Extraction</h3>
  <p>Extract structured data from a page using an LLM. Pass a <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">prompt</code> and optional <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">schema</code> (JSON Schema) in the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">extract</code> parameter.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">result = client.scrape(
    "https://openai.com/pricing",
    extract={
        "prompt": "Extract all pricing tiers with name and price",
        "schema": {
            "type": "object",
            "properties": {
                "tiers": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "price": {"type": "string"},
                        },
                    },
                },
            },
        },
    },
)
print(result.data.extract)  # {"tiers": [{"name": "GPT-4o", "price": "$2.50/1M"}, ...]}</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Parameters</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4"><em>required</em></td><td class="py-2">The URL to scrape</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">formats</code></td><td class="py-2 pr-4">list[Literal[&quot;markdown&quot;, &quot;html&quot;, &quot;raw_html&quot;, &quot;links&quot;, &quot;screenshot&quot;, &quot;structured_data&quot;, &quot;headings&quot;, &quot;images&quot;]]</td><td class="py-2 pr-4">None</td><td class="py-2">Output formats to return. Defaults to ["markdown"] if not specified.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">only_main_content</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">True</td><td class="py-2">Extract only main content, removing nav/footer/sidebar</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">wait_for</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">0</td><td class="py-2">Milliseconds to wait after page load before extracting</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">timeout</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">30000</td><td class="py-2">Request timeout in milliseconds</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">include_tags</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4">None</td><td class="py-2">Only include these HTML tags in extraction</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">exclude_tags</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4">None</td><td class="py-2">Exclude these HTML tags from extraction</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">headers</code></td><td class="py-2 pr-4">dict[str, str]</td><td class="py-2 pr-4">None</td><td class="py-2">Custom HTTP headers to send with the request</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">cookies</code></td><td class="py-2 pr-4">dict[str, str]</td><td class="py-2 pr-4">None</td><td class="py-2">Custom cookies to send as name/value pairs</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">mobile</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Emulate a mobile device viewport</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">mobile_device</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Device preset: "iphone_14", "pixel_7", "ipad_pro"</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">css_selector</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Only extract content matching this CSS selector</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">xpath</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">XPath expression for targeted extraction</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">selectors</code></td><td class="py-2 pr-4">dict[str, Any]</td><td class="py-2 pr-4">None</td><td class="py-2">Named CSS selectors for multi-element extraction</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">actions</code></td><td class="py-2 pr-4">list[dict] | list[ActionStep]</td><td class="py-2 pr-4">None</td><td class="py-2">Browser actions to execute before scraping. Accepts raw dicts or typed <code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">ActionStep</code> model instances.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">extract</code></td><td class="py-2 pr-4">dict | ExtractConfig</td><td class="py-2 pr-4">None</td><td class="py-2">LLM extraction config. Accepts a dict with "prompt" and "schema" keys, or a typed <code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">ExtractConfig</code> model.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">capture_network</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Capture browser network requests. Results appear in <code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">result.data.network_data</code> as a dict with request/response details.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">use_proxy</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Route through configured proxy for anti-bot bypass</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">URL to receive webhook on completion</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_secret</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">HMAC secret for webhook signature verification</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Response Model</h3>
  <p>Returns <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">ScrapeResult</code> &mdash; a Pydantic model with the following fields:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">class ScrapeResult:
    success: bool                    # Whether the scrape request succeeded
    data: PageData | None            # Scraped page content including markdown, html, links, and metadata
    error: str | None                # Human-readable error message if the scrape failed
    error_code: str | None           # Machine-readable error code (BLOCKED_BY_WAF, CAPTCHA_REQUIRED, TIMEOUT, JS_REQUIRED, NETWORK_ERROR)
    job_id: str | None               # Unique job identifier for async scrape requests

class PageData:
    url: str | None                  # The URL of the scraped page
    markdown: str | None             # Clean Markdown conversion of the page content
    fit_markdown: str | None         # Markdown trimmed to fit LLM context windows
    html: str | None                 # Cleaned HTML content with boilerplate removed
    raw_html: str | None             # Original unmodified HTML source of the page
    links: list[str] | None          # List of URLs found on the page
    links_detail: list[dict] | None  # Detailed link info including anchor text and attributes
    screenshot: str | None           # Base64-encoded PNG screenshot of the page
    structured_data: dict | None     # JSON-LD and microdata extracted from the page
    headings: list[dict] | None      # List of headings with level and text (e.g. [{level: 1, text: "Title"}])
    images: list[dict] | None        # List of images with src, alt, and dimensions
    extract: dict | None             # LLM-extracted structured data matching the provided schema
    citations: list[dict] | None     # Source citations for extracted content
    markdown_with_citations: str | None  # Markdown content with inline citation references
    content_hash: str | None         # SHA-256 hash of the content for change detection
    metadata: PageMetadata | None    # Page metadata including title, status_code, word_count, and SEO tags

class PageMetadata:
    title: str | None                # Page title from &lt;title&gt; tag
    description: str | None          # Meta description from &lt;meta name='description'&gt;
    language: str | None             # Page language code (e.g. 'en', 'fr', 'de')
    source_url: str | None           # The URL that was actually scraped (after redirects)
    status_code: int | None          # HTTP response status code (200, 404, 500, etc.)
    word_count: int                  # Number of words in the main content
    reading_time_seconds: int        # Estimated reading time in seconds
    content_length: int              # Response body size in bytes
    og_image: str | None             # OpenGraph image URL for social sharing previews
    canonical_url: str | None        # Canonical URL from &lt;link rel='canonical'&gt;
    favicon: str | None              # Favicon URL
    robots: str | None               # Robots meta tag content (e.g. 'noindex, nofollow')
    response_headers: dict | None    # HTTP response headers as key-value pairs</code></pre>
</div>`,
};

// ─── SDK: Crawl ─────────────────────────────────────────────────

const PROSE_SDK_CRAWL: DocSection = {
  id: "sdk-crawl",
  title: "Crawl",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Crawl a website starting from a seed URL, discovering and scraping pages via BFS, DFS, or best-first strategy.
    The SDK provides two methods: <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">crawl()</code> blocks until all pages are scraped, while <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">start_crawl()</code> returns immediately for manual polling.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Blocking Crawl</h3>
  <p>The simplest approach. <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">crawl()</code> starts the job and polls until completion, then returns all results at once.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    status = client.crawl(
        "https://docs.python.org/3/",
        max_pages=50,
        max_depth=2,
        include_paths=["/3/library/*"],
        poll_interval=2.0,     # check every 2 seconds
        timeout=300.0,         # give up after 5 minutes
    )

    print(f"Status: {status.status}")                # "completed"
    print(f"Pages: {status.completed_pages}/{status.total_pages}")
    print(f"Progress: {status.progress:.0%}")         # "100%"

    for page in status.data:
        print(f"  {page.url} — {page.metadata.word_count} words")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Non-blocking Crawl (Manual Polling)</h3>
  <p>Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">start_crawl()</code> to get a job ID, then poll with <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">get_crawl_status()</code> at your own pace.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">import time
from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    # Start the crawl — returns immediately
    job = client.start_crawl(
        "https://docs.python.org/3/",
        max_pages=100,
        max_depth=3,
        concurrency=5,
        crawl_strategy="bfs",
    )
    print(f"Job ID: {job.job_id}")
    print(f"Status: {job.status}")    # "started"

    # Poll until done
    while True:
        status = client.get_crawl_status(job.job_id)
        print(f"  Progress: {status.completed_pages}/{status.total_pages}")

        if status.is_complete:
            break
        time.sleep(3)

    # Process results
    for page in status.data:
        if page.success:
            print(f"  {page.url}: {len(page.markdown or '')} chars")
        else:
            print(f"  {page.url}: FAILED — {page.error}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Paginating Large Crawls</h3>
  <p>Results are paginated (20 per page by default). For crawls with more than 20 pages, you must paginate through the results to retrieve all scraped data:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Get page 2 of results
status = client.get_crawl_status(job.job_id)  # page 1 (default)
# Access pagination info:
# status.total_results &mdash; total pages crawled
# status.page &mdash; current page number
# status.per_page &mdash; results per page (default 20)</code></pre>
  <p class="mt-3">Use the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">total_results</code>, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">page</code>, and <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">per_page</code> fields on the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">CrawlStatus</code> response to determine how many pages of results exist and iterate through them. If your crawl returns fewer than 20 pages, all results will be in the first response.</p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Cancel a Crawl</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">result = client.cancel_crawl(job.job_id)
print(result)  # {"success": True, "message": "Crawl cancelled"}</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    # Blocking async crawl
    status = await client.crawl(
        "https://docs.python.org/3/",
        max_pages=50,
        max_depth=2,
    )
    for page in status.data:
        print(page.url)

    # Non-blocking: start + poll
    job = await client.start_crawl("https://example.com", max_pages=20)
    status = await client.get_crawl_status(job.job_id)
    await client.cancel_crawl(job.job_id)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Parameters</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4"><em>required</em></td><td class="py-2">Starting URL to crawl</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">max_pages</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">100</td><td class="py-2">Maximum pages to crawl (1&ndash;1000)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">max_depth</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">3</td><td class="py-2">Maximum link depth from starting URL (1&ndash;10)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">concurrency</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">3</td><td class="py-2">Parallel scrape workers (1&ndash;10)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">include_paths</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4">None</td><td class="py-2">Only crawl URLs matching these glob patterns</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">exclude_paths</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4">None</td><td class="py-2">Skip URLs matching these glob patterns</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">allow_external_links</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Follow links to external domains</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">respect_robots_txt</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">True</td><td class="py-2">Obey the site's robots.txt rules</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">filter_faceted_urls</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">True</td><td class="py-2">Deduplicate faceted/navigation URL variations</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl_strategy</code></td><td class="py-2 pr-4">Literal[&quot;bfs&quot;, &quot;dfs&quot;, &quot;bff&quot;]</td><td class="py-2 pr-4">None</td><td class="py-2">"bfs" (breadth-first), "dfs" (depth-first), or "bff" (best-first frontier)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">scrape_options</code></td><td class="py-2 pr-4">dict</td><td class="py-2 pr-4">None</td><td class="py-2">Options passed to each page scrape (formats, only_main_content, wait_for, etc.)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">use_proxy</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Route all requests through configured proxy</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">URL to receive webhook on completion</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_secret</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">HMAC secret for webhook signature verification</td></tr>
    </tbody>
  </table>

  <p class="mt-4">The <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">crawl()</code> blocking method accepts two additional parameters:</p>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">poll_interval</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">2.0</td><td class="py-2">Seconds between status polls</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">timeout</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">300.0</td><td class="py-2">Maximum seconds to wait before raising TimeoutError</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">on_progress</code></td><td class="py-2 pr-4">Callable[[CrawlStatus], None]</td><td class="py-2 pr-4">None</td><td class="py-2">Optional callback invoked after each poll with the latest CrawlStatus. Useful for progress bars or logging.</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Streaming Crawl</h3>
  <p>Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">crawl_stream()</code> to receive pages in real time via NDJSON streaming &mdash; no polling required. Pages are yielded as they are discovered and scraped.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    for page in client.crawl_stream("https://docs.example.com", max_pages=50):
        print(f"{page.url} &mdash; {len(page.markdown or '')} chars")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Streaming with Callbacks</h3>
  <p>Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">crawl_stream_with_callback()</code> for event-driven architectures. Provide callback functions instead of iterating.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

pages = []

with DataBlue(api_key="wh_your_api_key") as client:
    client.crawl_stream_with_callback(
        "https://example.com",
        max_pages=100,
        on_document=lambda page: pages.append(page),
        on_complete=lambda: print(f"Done! {len(pages)} pages"),
        on_error=lambda e: print(f"Error: {e}"),
    )</code></pre>

  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Method</th>
        <th class="text-left py-3 pr-4">Returns</th>
        <th class="text-left py-3">Behavior</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl_stream(url, **opts)</code></td><td class="py-2 pr-4">Iterator[CrawlPageData]</td><td class="py-2">Yields pages via NDJSON stream as they are discovered</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl_stream_with_callback(url, on_document=..., **opts)</code></td><td class="py-2 pr-4">None</td><td class="py-2">Callback-based streaming: on_document, on_complete, on_error</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Response Model</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">class CrawlJob:                         # from start_crawl()
    success: bool                        # Whether the crawl job was accepted
    job_id: str                          # Unique job identifier for polling crawl status
    status: str                          # Current job status (typically "started")
    message: str | None                  # Human-readable status message or error description

class CrawlStatus:                       # from crawl() or get_crawl_status()
    success: bool                        # Whether the status request succeeded
    job_id: str                          # Unique job identifier
    status: str                          # "pending" | "running" | "completed" | "failed" | "cancelled" | "started"
    total_pages: int                     # Total number of pages discovered for crawling
    completed_pages: int                 # Number of pages successfully scraped so far
    data: list[CrawlPageData]            # List of scraped page results (CrawlPageData objects)
    total_results: int                   # Total number of results available (for pagination)
    page: int                            # Current page number in paginated results (default: 1)
    per_page: int                        # Number of results per page (default: 20)
    error: str | None                    # Human-readable error message if the crawl failed

    # Properties
    is_complete: bool                    # True when status in {"completed", "failed", "cancelled"}
    progress: float                      # completed_pages / total_pages (0.0 to 1.0)

class CrawlPageData:
    id: str | None                       # Unique identifier for this page within the crawl job
    url: str | None                      # The URL of the crawled page
    markdown: str | None                 # Clean Markdown conversion of the page content
    fit_markdown: str | None             # Markdown trimmed to fit LLM context windows
    html: str | None                     # Cleaned HTML content with boilerplate removed
    raw_html: str | None                 # Original unmodified HTML source of the page
    links: list[str] | None              # List of URLs found on the page
    links_detail: dict | list | None     # Detailed link info including anchor text and attributes
    screenshot: str | None               # Base64-encoded PNG screenshot of the page
    structured_data: dict | None         # JSON-LD and microdata extracted from the page
    headings: list[dict] | None          # List of headings with level and text
    images: list[dict] | None            # List of images with src, alt, and dimensions
    extract: dict | None                 # LLM-extracted structured data matching the provided schema
    citations: list[dict] | None         # Source citations for extracted content
    markdown_with_citations: str | None  # Markdown content with inline citation references
    content_hash: str | None             # SHA-256 hash of the content for change detection
    metadata: PageMetadata | None        # Page metadata including title, status_code, word_count, and SEO tags
    error: str | None                    # Error message if scraping this page failed
    success: bool                        # Whether this individual page was scraped successfully</code></pre>
</div>`,
};

// ─── SDK: Search ────────────────────────────────────────────────

const PROSE_SDK_SEARCH: DocSection = {
  id: "sdk-search",
  title: "Search",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Search the web using Google (via SearXNG), DuckDuckGo, or Brave, then scrape each result page and return structured content.
    Like crawl, search offers a blocking <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">search()</code> method and a non-blocking <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">start_search()</code> method.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Blocking Search</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    status = client.search(
        "best python web scraping libraries 2026",
        num_results=5,
        engine="google",
        formats=["markdown"],
        only_main_content=True,
    )

    print(f"Query: {status.query}")
    print(f"Results: {status.completed_results}/{status.total_results}")

    for item in status.data:
        print(f"\\n--- {item.title} ---")
        print(f"URL: {item.url}")
        print(f"Snippet: {item.snippet}")
        if item.markdown:
            print(f"Content: {item.markdown[:200]}...")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Non-blocking Search</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">import time
from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    job = client.start_search(
        "machine learning frameworks comparison",
        num_results=10,
        engine="google",
    )
    print(f"Job ID: {job.job_id}")

    while True:
        status = client.get_search_status(job.job_id)
        print(f"  Progress: {status.completed_results}/{status.total_results}")
        if status.is_complete:
            break
        time.sleep(2)

    for item in status.data:
        print(f"  {item.title}: {item.url}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    status = await client.search(
        "latest AI research papers",
        num_results=5,
        engine="google",
    )
    for item in status.data:
        print(item.title, item.url)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">With LLM Extraction</h3>
  <p>Apply LLM extraction to each search result for structured output:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">status = client.search(
    "python web frameworks comparison",
    num_results=3,
    extract={
        "prompt": "Extract the framework name, pros, and cons",
        "schema": {
            "type": "object",
            "properties": {
                "framework": {"type": "string"},
                "pros": {"type": "array", "items": {"type": "string"}},
                "cons": {"type": "array", "items": {"type": "string"}},
            },
        },
    },
)

for item in status.data:
    if item.extract:
        print(f"{item.extract['framework']}: {item.extract['pros']}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Parameters</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">query</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4"><em>required</em></td><td class="py-2">The search query string</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">num_results</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">5</td><td class="py-2">Number of search results to scrape</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">engine</code></td><td class="py-2 pr-4">Literal[&quot;google&quot;, &quot;duckduckgo&quot;, &quot;brave&quot;]</td><td class="py-2 pr-4">"google"</td><td class="py-2">Search engine: "google" (via SearXNG), "duckduckgo", or "brave"</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">formats</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4">None</td><td class="py-2">Output formats for scraped results: "markdown", "html", "links", etc.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">only_main_content</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Extract only main content from each result page</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">headers</code></td><td class="py-2 pr-4">dict[str, str]</td><td class="py-2 pr-4">None</td><td class="py-2">Custom HTTP headers for scraping result pages</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">cookies</code></td><td class="py-2 pr-4">dict[str, str]</td><td class="py-2 pr-4">None</td><td class="py-2">Custom cookies for scraping result pages</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">mobile</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Emulate mobile device viewport for scraping</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">mobile_device</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Mobile device preset name</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">extract</code></td><td class="py-2 pr-4">dict</td><td class="py-2 pr-4">None</td><td class="py-2">LLM extraction config applied to each result: { "prompt", "schema" }</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">use_proxy</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">False</td><td class="py-2">Route requests through configured proxy</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">google_api_key</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Google Custom Search API key (alternative to SearXNG)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">google_cx</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Google Custom Search Engine ID</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">brave_api_key</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Brave Search API key</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">URL to receive webhook on completion</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">webhook_secret</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">HMAC secret for webhook signature verification</td></tr>
    </tbody>
  </table>

  <p class="mt-4">The <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">search()</code> blocking method accepts two additional parameters:</p>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">poll_interval</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">2.0</td><td class="py-2">Seconds between status polls</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">timeout</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">300.0</td><td class="py-2">Maximum seconds to wait before raising TimeoutError</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">on_progress</code></td><td class="py-2 pr-4">Callable[[SearchStatus], None]</td><td class="py-2 pr-4">None</td><td class="py-2">Optional callback invoked after each poll with the latest SearchStatus. Useful for progress bars or logging.</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Response Model</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">class SearchJob:                         # from start_search()
    success: bool                        # Whether the search job was accepted
    job_id: str                          # Unique job identifier for polling search status
    status: str                          # Current job status (typically "started")
    message: str | None                  # Human-readable status message or error description

class SearchStatus:                      # from search() or get_search_status()
    job_id: str                          # Unique job identifier
    status: str                          # "pending" | "running" | "completed" | "failed" | "cancelled" | "started"
    query: str | None                    # The search query that was executed
    total_results: int                   # Total number of search results found
    completed_results: int               # Number of results successfully scraped so far
    data: list[SearchResultItem]         # List of search result items with optional scraped content
    error: str | None                    # Human-readable error message if the search failed

    # Properties
    is_complete: bool                    # True when status in {"completed", "failed", "cancelled"}
    progress: float                      # completed_results / total_results (0.0 to 1.0)

class SearchResultItem:
    id: str | None                       # Unique identifier for this search result
    url: str                             # URL of the search result
    title: str | None                    # Title of the search result from the search engine
    snippet: str | None                  # Search result snippet/description text
    success: bool                        # Whether this result was successfully scraped
    markdown: str | None                 # Clean Markdown conversion of the scraped page content
    html: str | None                     # Cleaned HTML content of the scraped page
    links: list[str] | None              # List of URLs found on the scraped page
    links_detail: list[dict] | None      # Detailed link info including anchor text and attributes
    screenshot: str | None               # Base64-encoded PNG screenshot of the page
    structured_data: dict | None         # JSON-LD and microdata extracted from the page
    headings: list[dict] | None          # List of headings with level and text
    images: list[dict] | None            # List of images with src, alt, and dimensions
    extract: dict | None                 # LLM-extracted structured data matching the provided schema
    metadata: PageMetadata | None        # Page metadata including title, status_code, word_count, and SEO tags
    error: str | None                    # Error message if scraping this result failed</code></pre>
</div>`,
};

// ─── SDK: Map ───────────────────────────────────────────────────

const PROSE_SDK_MAP: DocSection = {
  id: "sdk-map",
  title: "Map",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Discover all URLs on a website by combining sitemap.xml parsing, robots.txt discovery, and link crawling.
    The <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">map()</code> method returns a flat list of discovered URLs with metadata. This is useful for understanding site structure before launching a targeted crawl.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Basic Usage</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue(api_key="wh_your_api_key") as client:
    result = client.map("https://docs.python.org")

    print(f"Total URLs: {result.total}")
    for link in result.links:
        print(f"  {link.url}")
        if link.title:
            print(f"    Title: {link.title}")
        if link.lastmod:
            print(f"    Last modified: {link.lastmod}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">With Search Filter</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Only find URLs containing "tutorial"
result = client.map(
    "https://docs.python.org",
    search="tutorial",
    limit=50,
)

print(f"Found {result.total} tutorial URLs")
for link in result.links:
    print(f"  {link.url}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">URL Shorthand</h3>
  <p>Use the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">urls</code> property to get a flat list of URL strings:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">result = client.map("https://example.com", limit=200)

# Get just the URLs as a plain list
url_list = result.urls    # ["https://example.com/", "https://example.com/about", ...]
print(f"Found {len(url_list)} URLs")

# Feed into a crawl or batch scrape
crawl = client.crawl(url_list[0], max_pages=len(url_list))</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    result = await client.map(
        "https://example.com",
        limit=500,
        include_subdomains=True,
    )
    print(f"Found {result.total} URLs")
    for url in result.urls:
        print(url)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Parameters</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4"><em>required</em></td><td class="py-2">Website URL to map</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">search</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">None</td><td class="py-2">Filter URLs matching this search string</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">limit</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">100</td><td class="py-2">Maximum number of URLs to return</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">include_subdomains</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">True</td><td class="py-2">Include URLs from subdomains</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">use_sitemap</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">True</td><td class="py-2">Parse sitemap.xml for URL discovery</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Response Model</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">class MapResult:
    success: bool                        # Whether the map request succeeded
    total: int                           # Total number of links discovered on the site
    links: list[LinkResult]              # List of discovered links with URL and optional metadata
    error: str | None                    # Human-readable error message if the map failed
    job_id: str | None                   # Unique job identifier for async map requests

    # Properties
    urls: list[str]                      # Convenience: [link.url for link in links]

class LinkResult:
    url: str                             # The discovered URL
    title: str | None                    # Page title (from sitemap or page metadata)
    description: str | None              # Page description (from sitemap or meta tags)
    lastmod: str | None                  # Last modification date in ISO 8601 format (from sitemap)
    priority: float | None               # Sitemap priority value between 0.0 and 1.0</code></pre>
</div>`,
};

// ─── SDK: Batch Scrape ──────────────────────────────────────────

const PROSE_SDK_BATCH_SCRAPE: DocSection = {
  id: "sdk-batch-scrape",
  title: "Batch Scrape",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Scrape multiple URLs in a single call. The sync client runs sequentially, while the async client runs concurrently with configurable parallelism. For the async client, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">batch_scrape_iter()</code> yields results as they complete for streaming processing.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Sync Batch Scrape</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

urls = [
    "https://example.com",
    "https://news.ycombinator.com",
    "https://github.com",
    "https://stackoverflow.com",
]

with DataBlue(api_key="wh_your_api_key") as client:
    results = client.batch_scrape(urls, concurrency=5)

    for result in results:
        if result.success:
            print(f"{result.data.url}: {result.data.metadata.word_count} words")
        else:
            print(f"FAILED: {result.error}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Sync with Scrape Options</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">results = client.batch_scrape(
    urls,
    concurrency=3,
    scrape_options={
        "formats": ["markdown", "links"],
        "only_main_content": True,
        "timeout": 45000,
    },
)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async Batch (Collect All)</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    results = await client.batch_scrape(
        urls,
        concurrency=10,
        scrape_options={"formats": ["markdown"]},
    )
    print(f"Scraped {len(results)} pages")
    for r in results:
        print(f"  {r.data.url}: {r.success}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Async Streaming (Recommended for Large Batches)</h3>
  <p>Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">batch_scrape_iter()</code> to process results as they arrive &mdash; no need to wait for all pages to finish before starting processing.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue

urls = ["https://example.com/page/" + str(i) for i in range(100)]

async with AsyncDataBlue(api_key="wh_your_api_key") as client:
    completed = 0
    async for result in client.batch_scrape_iter(urls, concurrency=10):
        completed += 1
        if result.success:
            print(f"[{completed}/{len(urls)}] {result.data.url} — {result.data.metadata.word_count} words")
        else:
            print(f"[{completed}/{len(urls)}] FAILED: {result.error}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Parameters</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Parameter</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">urls</code></td><td class="py-2 pr-4">list[str]</td><td class="py-2 pr-4"><em>required</em></td><td class="py-2">List of URLs to scrape</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">concurrency</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">5</td><td class="py-2">Maximum concurrent requests (async only; sync runs sequentially)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">scrape_options</code></td><td class="py-2 pr-4">dict</td><td class="py-2 pr-4">None</td><td class="py-2">Options passed to each scrape: formats, only_main_content, timeout, etc.</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Methods Summary</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Method</th>
        <th class="text-left py-3 pr-4">Client</th>
        <th class="text-left py-3 pr-4">Returns</th>
        <th class="text-left py-3">Behavior</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">batch_scrape()</code></td><td class="py-2 pr-4">DataBlue</td><td class="py-2 pr-4">list[ScrapeResult]</td><td class="py-2">Sequential, blocks until all done</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">batch_scrape()</code></td><td class="py-2 pr-4">AsyncDataBlue</td><td class="py-2 pr-4">list[ScrapeResult]</td><td class="py-2">Concurrent, blocks until all done</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">batch_scrape_iter()</code></td><td class="py-2 pr-4">AsyncDataBlue</td><td class="py-2 pr-4">AsyncIterator[ScrapeResult]</td><td class="py-2">Concurrent, yields as completed</td></tr>
    </tbody>
  </table>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Note:</strong> The sync client runs batch scrape sequentially regardless of the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">concurrency</code> parameter. For parallel execution, use the async client's <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">batch_scrape()</code> or <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">batch_scrape_iter()</code>.</p>
  </div>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Error resilience:</strong> Batch methods never raise on individual page failures. Failed pages return a <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">ScrapeResult</code> with <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">success=False</code> and the error message in the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">error</code> field. Always check <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">result.success</code> before accessing <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">result.data</code>.</p>
  </div>
</div>`,
};

// ─── SDK: Error Handling ────────────────────────────────────────

const PROSE_SDK_ERROR_HANDLING: DocSection = {
  id: "sdk-error-handling",
  title: "Error Handling",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    The SDK raises typed exceptions for all API errors. Every exception inherits from <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">DataBlueError</code>, making it easy to catch all errors or handle specific types.
    The HTTP client automatically retries transient errors (429 and 5xx) with exponential backoff before raising.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Exception Hierarchy</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">DataBlueError                         # Base exception for all SDK errors
    AuthenticationError               # 401 — bad or missing API key / JWT
    NotFoundError                     # 404 — resource does not exist
    RateLimitError                    # 429 — rate limit exceeded (retryable)
    ServerError                       # 5xx — server error (retryable)
    JobFailedError                    # Polled job completed with "failed" status
    TimeoutError                      # Polling timeout exceeded</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Basic Error Handling</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import (
    DataBlue,
    DataBlueError,
    AuthenticationError,
    RateLimitError,
    NotFoundError,
    ServerError,
    JobFailedError,
    TimeoutError,
)

with DataBlue(api_key="wh_your_api_key") as client:
    try:
        result = client.scrape("https://example.com")
    except AuthenticationError as e:
        print(f"Auth failed: {e.message}")
        print(f"Status: {e.status_code}")        # 401
        print(f"Docs: {e.docs_url}")              # https://docs.datablue.dev/errors/authentication
    except RateLimitError as e:
        print(f"Rate limited: {e.message}")
        print(f"Retry after: {e.retry_after}s")   # seconds to wait
        print(f"Retryable: {e.is_retryable}")     # True
    except NotFoundError as e:
        print(f"Not found: {e.message}")           # 404
    except ServerError as e:
        print(f"Server error ({e.status_code}): {e.message}")
        print(f"Retryable: {e.is_retryable}")     # True
    except DataBlueError as e:
        print(f"API error: {e.message}")
        print(f"Status: {e.status_code}")
        print(f"Body: {e.response_body}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Job Errors (Crawl / Search)</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue, JobFailedError, TimeoutError

with DataBlue(api_key="wh_your_api_key") as client:
    try:
        status = client.crawl(
            "https://example.com",
            max_pages=100,
            timeout=60.0,       # fail if not done in 60s
        )
    except TimeoutError as e:
        print(f"Timed out after {e.elapsed:.1f}s")
        print(f"Job ID: {e.job_id}")
        # Optionally cancel the still-running job
        client.cancel_crawl(e.job_id)
    except JobFailedError as e:
        print(f"Job failed: {e.message}")
        print(f"Job ID: {e.job_id}")
        print(f"Response: {e.response_body}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Exception Attributes</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Attribute</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Available On</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">message</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">All</td><td class="py-2">Human-readable error description</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">status_code</code></td><td class="py-2 pr-4">int | None</td><td class="py-2 pr-4">All</td><td class="py-2">HTTP status code (if from API response)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">response_body</code></td><td class="py-2 pr-4">dict | None</td><td class="py-2 pr-4">All</td><td class="py-2">Raw API response body</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">is_retryable</code></td><td class="py-2 pr-4">bool</td><td class="py-2 pr-4">All</td><td class="py-2">Whether the request can be safely retried</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">retry_after</code></td><td class="py-2 pr-4">float | None</td><td class="py-2 pr-4">RateLimitError</td><td class="py-2">Seconds to wait before retrying</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">docs_url</code></td><td class="py-2 pr-4">str | None</td><td class="py-2 pr-4">All</td><td class="py-2">Link to documentation for this error type</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">job_id</code></td><td class="py-2 pr-4">str | None</td><td class="py-2 pr-4">JobFailedError, TimeoutError</td><td class="py-2">Job ID that failed or timed out</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">elapsed</code></td><td class="py-2 pr-4">float | None</td><td class="py-2 pr-4">TimeoutError</td><td class="py-2">Seconds elapsed before timeout</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">AI-Friendly Error Messages</h3>
  <p>v2.0.0 errors include fix suggestions directly in the message, making them useful for both humans and AI coding assistants:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># AuthenticationError message includes fix instructions:
# "Authentication failed. Set DATABLUE_API_KEY environment variable
#  or pass api_key to DataBlue(api_key='wh_...')"

# RateLimitError includes wait time:
# "Rate limit exceeded. Wait 42s before retrying,
#  or reduce request frequency."

# TimeoutError includes fix suggestion:
# "Job crawl-abc123 did not complete within 300s.
#  Try increasing the timeout parameter."

# ServerError indicates auto-retry:
# "Server error (502). This request will be automatically retried."</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Automatic Retries</h3>
  <div class="bg-[#1b1c1e] border border-white/5 p-5">
    <p class="text-[13px]">The SDK automatically retries on transient errors before raising an exception:</p>
    <ul class="list-disc pl-5 space-y-2 text-[#a0a0a0] mt-3">
      <li><strong class="text-white">429 (Rate Limit)</strong> &mdash; waits for the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">Retry-After</code> header, or uses exponential backoff (max 30s)</li>
      <li><strong class="text-white">5xx (Server Error)</strong> &mdash; exponential backoff: 0.5s, 1s, 2s (max 10s per wait)</li>
      <li><strong class="text-white">Connection errors</strong> &mdash; same exponential backoff as 5xx</li>
      <li><strong class="text-white">Max retries:</strong> 3 by default, configurable via <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">max_retries</code> parameter</li>
    </ul>
  </div>
</div>`,
};

// ─── SDK: Configuration ─────────────────────────────────────────

const PROSE_SDK_CONFIGURATION: DocSection = {
  id: "sdk-configuration",
  title: "Configuration",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    The SDK uses an immutable <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">ClientConfig</code> dataclass for all configuration. You can pass parameters directly to the constructor, use environment variables, or build a config object manually.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mb-3">Constructor Parameters</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

client = DataBlue(
    api_url="https://api.datablue.dev",   # Base URL (default: http://localhost:8000)
    api_key="wh_your_api_key",             # API key (wh_ prefix)
    timeout=120.0,                          # Request timeout in seconds (default: 60)
    max_retries=5,                          # Max retry attempts (default: 3)
)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">ClientConfig Object</h3>
  <p>For advanced control, build a <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">ClientConfig</code> and pass it to the constructor:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue, ClientConfig

config = ClientConfig(
    api_url="https://api.datablue.dev",
    api_key="wh_your_api_key",
    timeout=120.0,
    max_retries=5,
    backoff_factor=1.0,                  # Multiplier for exponential backoff (default: 0.5)
)

client = DataBlue(config=config)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Config from Environment</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue, ClientConfig

# Build config from DATABLUE_* env vars
config = ClientConfig.from_env()

# Use with either client type
sync_client = DataBlue(config=config)</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import AsyncDataBlue, ClientConfig

config = ClientConfig.from_env()
async_client = AsyncDataBlue(config=config)</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Cloning Configs</h3>
  <p>Configs are immutable (frozen dataclass). Use <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">clone()</code> to create modified copies for different environments:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue, ClientConfig

# Base config
prod = ClientConfig(
    api_url="https://api.datablue.dev",
    api_key="wh_prod_key",
    timeout=60.0,
    max_retries=3,
)

# Derive staging config (inherits everything except overrides)
staging = prod.clone(
    api_url="https://staging.datablue.dev",
    api_key="wh_staging_key",
)

# Derive a fast config for time-sensitive operations
fast = prod.clone(timeout=10.0, max_retries=1)

# Use each
with DataBlue(config=prod) as client:
    result = client.scrape("https://example.com")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">ClientConfig Fields</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Field</th>
        <th class="text-left py-3 pr-4">Type</th>
        <th class="text-left py-3 pr-4">Default</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">api_url</code></td><td class="py-2 pr-4">str</td><td class="py-2 pr-4">http://localhost:8000</td><td class="py-2">Base URL of the DataBlue API (trailing slash auto-stripped)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">api_key</code></td><td class="py-2 pr-4">str | None</td><td class="py-2 pr-4">None</td><td class="py-2">API key with wh_ prefix</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">timeout</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">60.0</td><td class="py-2">HTTP request timeout in seconds</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">max_retries</code></td><td class="py-2 pr-4">int</td><td class="py-2 pr-4">3</td><td class="py-2">Maximum retry attempts on transient errors (429, 5xx, connection errors)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">backoff_factor</code></td><td class="py-2 pr-4">float</td><td class="py-2 pr-4">0.5</td><td class="py-2">Multiplier for exponential backoff: delay = factor * 2^attempt</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Self-Hosted Setup</h3>
  <p>Point the SDK at your self-hosted DataBlue instance by setting the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">api_url</code>:</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Direct constructor
with DataBlue(
    api_url="https://scraper.internal.company.com",
    api_key="wh_internal_key",
) as client:
    result = client.scrape("https://example.com")</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]"># Or via environment variables
export DATABLUE_API_URL=https://scraper.internal.company.com
export DATABLUE_API_KEY=wh_internal_key</code></pre>

  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5 mt-3" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">from datablue import DataBlue

with DataBlue.from_env() as client:
    result = client.scrape("https://example.com")
    print(result.data.markdown)</code></pre>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Default URL:</strong> The SDK defaults to <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">http://localhost:8000</code> which works out of the box with the Docker Compose development setup. For production deployments, always set the URL explicitly.</p>
  </div>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Complete API Reference (v2.0.0)</h3>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Method</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">scrape(url, **opts)</code></td><td class="py-2">Scrape a single URL, returns ScrapeResult</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl(url, **opts)</code></td><td class="py-2">Crawl a site (blocking with polling), returns CrawlStatus</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">start_crawl(url, **opts)</code></td><td class="py-2">Start crawl (non-blocking), returns CrawlJob</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">get_crawl_status(job_id)</code></td><td class="py-2">Poll crawl status, returns CrawlStatus</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">cancel_crawl(job_id)</code></td><td class="py-2">Cancel an in-progress crawl</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl_stream(url, **opts)</code></td><td class="py-2">Stream crawl pages via NDJSON, returns Iterator[CrawlPageData]</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl_stream_with_callback(url, on_document=..., **opts)</code></td><td class="py-2">Callback-based crawl streaming (on_document, on_complete, on_error)</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">search(query, **opts)</code></td><td class="py-2">Search the web (blocking with polling), returns SearchStatus</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">start_search(query, **opts)</code></td><td class="py-2">Start search (non-blocking), returns SearchJob</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">get_search_status(job_id)</code></td><td class="py-2">Poll search status, returns SearchStatus</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">map(url, **opts)</code></td><td class="py-2">Discover URLs on a site, returns MapResult</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">batch_scrape(urls, **opts)</code></td><td class="py-2">Scrape multiple URLs, returns list[ScrapeResult]</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">batch_scrape_iter(urls, **opts)</code></td><td class="py-2">Async-only: stream batch results as they complete, returns AsyncIterator[ScrapeResult]</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">login(email, password)</code></td><td class="py-2">Authenticate with email/password, stores JWT internally</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">close()</code></td><td class="py-2">Close the HTTP connection pool</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">from_env()</code></td><td class="py-2">Class method: create client from DATABLUE_* env vars</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">AI-First Documentation Files</h3>
  <p>v2.0.0 ships with machine-readable reference files for AI coding assistants:</p>
  <table class="w-full text-[13px] mt-2 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">File</th>
        <th class="text-left py-3 pr-4">Location</th>
        <th class="text-left py-3">Purpose</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">CLAUDE.md</code></td><td class="py-2 pr-4">sdk/CLAUDE.md</td><td class="py-2">Complete SDK quick-reference: all method signatures, response models, error types, and patterns. Read automatically by Claude Code and other AI assistants.</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">llms.txt</code></td><td class="py-2 pr-4">sdk/llms.txt</td><td class="py-2">Standardized machine-readable documentation following the llms.txt convention. Condensed API surface for LLM consumption.</td></tr>
    </tbody>
  </table>
  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-4">
    <p class="text-[13px]"><strong class="text-white">Why AI-first?</strong> AI coding assistants hallucinate API calls when they lack accurate documentation. The CLAUDE.md file ensures AI assistants generate code using real method signatures, real parameter names, and real response types &mdash; no guessing.</p>
  </div>
</div>`,
};

const PROSE_RATE_LIMITS: DocSection = {
  id: "rate-limits",
  title: "Rate Limits",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Rate limits are enforced per API key or JWT token. Limits vary by plan tier. When exceeded, the API returns <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">429 Too Many Requests</code>.
  </p>

  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Plan</th>
        <th class="text-left py-3 pr-4">Rate Limit</th>
        <th class="text-left py-3 pr-4">Monthly Credits</th>
        <th class="text-left py-3 pr-4">Max Pages/Crawl</th>
        <th class="text-left py-3">Concurrency</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Free</td>
        <td class="py-3 pr-4">10 req/min</td>
        <td class="py-3 pr-4">500</td>
        <td class="py-3 pr-4">100</td>
        <td class="py-3">2</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Starter</td>
        <td class="py-3 pr-4">60 req/min</td>
        <td class="py-3 pr-4">3,000</td>
        <td class="py-3 pr-4">500</td>
        <td class="py-3">5</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Plus</td>
        <td class="py-3 pr-4">120 req/min</td>
        <td class="py-3 pr-4">15,000</td>
        <td class="py-3 pr-4">1,000</td>
        <td class="py-3">10</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Pro</td>
        <td class="py-3 pr-4">200 req/min</td>
        <td class="py-3 pr-4">50,000</td>
        <td class="py-3 pr-4">1,000</td>
        <td class="py-3">10</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Growth</td>
        <td class="py-3 pr-4">300 req/min</td>
        <td class="py-3 pr-4">200,000</td>
        <td class="py-3 pr-4">1,000</td>
        <td class="py-3">10</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">Scale</td>
        <td class="py-3 pr-4">500 req/min</td>
        <td class="py-3 pr-4">1,000,000</td>
        <td class="py-3 pr-4">1,000</td>
        <td class="py-3">10</td>
      </tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Rate Limit Headers</h3>
  <p>Every API response includes these headers:</p>
  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Header</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">X-RateLimit-Limit</code></td>
        <td class="py-3">Maximum requests per minute for your plan</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">X-RateLimit-Remaining</code></td>
        <td class="py-3">Remaining requests in the current window</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">X-RateLimit-Reset</code></td>
        <td class="py-3">Unix timestamp when the rate limit window resets</td>
      </tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">429 Response Example</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">{
  "error": "Rate limit exceeded",
  "message": "You have exceeded the rate limit of 10 requests per minute. Please wait and try again.",
  "retry_after": 42
}</code></pre>
</div>`,
};

const PROSE_ERROR_CODES: DocSection = {
  id: "error-codes",
  title: "Error Codes",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    DataBlue uses standard HTTP status codes. All error responses include a JSON body with <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">error</code> and <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">message</code> fields.
  </p>

  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Code</th>
        <th class="text-left py-3 pr-4">Name</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">400</td>
        <td class="py-3 pr-4 text-white">Bad Request</td>
        <td class="py-3">Invalid request body, missing required fields, or validation error (e.g. URL format, parameter constraints).</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">401</td>
        <td class="py-3 pr-4 text-white">Unauthorized</td>
        <td class="py-3">Missing, invalid, or expired authentication token. Re-authenticate or generate a new API key.</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">403</td>
        <td class="py-3 pr-4 text-white">Forbidden</td>
        <td class="py-3">Authenticated but insufficient permissions. Your plan may not include access to this endpoint.</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">404</td>
        <td class="py-3 pr-4 text-white">Not Found</td>
        <td class="py-3">The requested resource (job ID, monitor, schedule) does not exist.</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">429</td>
        <td class="py-3 pr-4 text-white">Rate Limited</td>
        <td class="py-3">You have exceeded your plan's rate limit. Wait for the reset window and retry. See the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">retry_after</code> field.</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">500</td>
        <td class="py-3 pr-4 text-white">Internal Error</td>
        <td class="py-3">Server-side error. This may indicate a bug or infrastructure issue. Retry with exponential backoff.</td>
      </tr>
      <tr class="border-b border-white/5">
        <td class="py-3 pr-4 text-white font-medium">503</td>
        <td class="py-3 pr-4 text-white">Service Unavailable</td>
        <td class="py-3">Endpoint is temporarily disabled or under maintenance. Data APIs may return this if a scraper is being updated.</td>
      </tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Error Response Format</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">// 400 Bad Request
{
  "success": false,
  "error": "Bad Request",
  "message": "Field 'url' is required"
}

// 401 Unauthorized
{
  "success": false,
  "error": "Unauthorized",
  "message": "Invalid or expired authentication token"
}

// 429 Rate Limited
{
  "success": false,
  "error": "Rate limit exceeded",
  "message": "You have exceeded the rate limit of 60 requests per minute",
  "retry_after": 23
}

// 500 Internal Error
{
  "success": false,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred. Request ID: req_a1b2c3d4"
}</code></pre>

  <div class="bg-[#1b1c1e] border border-white/5 p-5 mt-6">
    <p class="text-[13px]"><strong class="text-white">Scrape-specific error codes:</strong> Scrape responses may include an <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">error_code</code> field with values like <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">BLOCKED_BY_WAF</code>, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">CAPTCHA_REQUIRED</code>, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">TIMEOUT</code>, <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">JS_REQUIRED</code>, or <code class="bg-white/[0.06] px-1.5 py-0.5 text-[12px]" style="font-family:'JetBrains Mono',monospace">NETWORK_ERROR</code> for more granular error classification.</p>
  </div>
</div>`,
};

const PROSE_WEBHOOKS: DocSection = {
  id: "webhooks",
  title: "Webhooks",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Webhooks allow you to receive real-time notifications when jobs complete instead of polling. Pass <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">webhook_url</code> and optionally <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">webhook_secret</code> when starting any async job (crawl, search, extract).
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Webhook Events</h3>
  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Event</th>
        <th class="text-left py-3">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">scrape.completed</code></td><td class="py-3">A scrape job has finished (success or failure)</td></tr>
      <tr class="border-b border-white/5"><td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl.completed</code></td><td class="py-3">A crawl job has finished all pages</td></tr>
      <tr class="border-b border-white/5"><td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">crawl.page</code></td><td class="py-3">A single page within a crawl has been scraped</td></tr>
      <tr class="border-b border-white/5"><td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">search.completed</code></td><td class="py-3">A search job has finished all results</td></tr>
      <tr class="border-b border-white/5"><td class="py-3 pr-4 text-white"><code style="font-family:'JetBrains Mono',monospace" class="text-[12px]">extract.completed</code></td><td class="py-3">An extraction job has finished</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Payload Format</h3>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">POST https://your-server.com/webhook

Headers:
  Content-Type: application/json
  X-Webhook-Signature: sha256=a1b2c3d4e5f6...
  X-Webhook-Event: crawl.completed

Body:
{
  "event": "crawl.completed",
  "job_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "timestamp": "2026-04-03T12:00:00Z",
  "data": {
    "total_pages": 47,
    "completed_pages": 47,
    "url": "https://docs.python.org"
  }
}</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Signature Verification</h3>
  <p>If you provide a <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">webhook_secret</code>, DataBlue signs each payload with HMAC-SHA256. The signature is sent in the <code class="bg-white/[0.06] px-1.5 py-0.5 text-[13px]" style="font-family:'JetBrains Mono',monospace">X-Webhook-Signature</code> header.</p>
  <pre class="bg-[#0d0e10] p-6 overflow-x-auto text-sm leading-relaxed border border-white/5" style="font-family:'JetBrains Mono',monospace"><code class="text-[#c0c0c0]">import hmac
import hashlib

def verify_webhook(payload: bytes, signature: str, secret: str) -> bool:
    """Verify the HMAC-SHA256 signature from DataBlue webhooks."""
    expected = "sha256=" + hmac.new(
        secret.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)

# Usage in a Flask/FastAPI handler:
@app.post("/webhook")
async def handle_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("X-Webhook-Signature", "")
    if not verify_webhook(body, signature, "your_webhook_secret"):
        raise HTTPException(status_code=401, detail="Invalid signature")
    data = await request.json()
    print(f"Event: {data['event']}, Job: {data['job_id']}")</code></pre>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Retry Policy</h3>
  <div class="bg-[#1b1c1e] border border-white/5 p-5">
    <ul class="list-disc pl-5 space-y-2 text-[#a0a0a0]">
      <li><strong class="text-white">3 attempts</strong> total (1 initial + 2 retries)</li>
      <li><strong class="text-white">Exponential backoff:</strong> 10s, 60s, 300s between retries</li>
      <li>Retries triggered on: connection errors, 5xx responses, timeouts</li>
      <li>Successful delivery requires a 2xx response within 30 seconds</li>
    </ul>
  </div>
</div>`,
};

const PROSE_PLANS_CREDITS: DocSection = {
  id: "plans-credits",
  title: "Plans & Credits",
  type: "prose",
  content: `
<div class="space-y-6 text-[#a0a0a0] text-[14px] leading-relaxed">
  <p class="text-[15px] text-[#c0c0c0] leading-relaxed">
    Every API call consumes credits. The cost varies by endpoint complexity. Credits reset monthly based on your plan.
  </p>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-4 mb-3">Credit Costs by Endpoint</h3>
  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Endpoint</th>
        <th class="text-left py-3 pr-4">Credits</th>
        <th class="text-left py-3">Notes</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Scrape</td><td class="py-2 pr-4">1</td><td class="py-2">Per URL</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Crawl</td><td class="py-2 pr-4">1</td><td class="py-2">Per page crawled</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Search</td><td class="py-2 pr-4">1</td><td class="py-2">Per search query</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Map</td><td class="py-2 pr-4">1</td><td class="py-2">Per map request</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Extract</td><td class="py-2 pr-4">5</td><td class="py-2">Uses LLM processing</td></tr>
      <tr class="border-b border-white/5 bg-white/[0.02]"><td class="py-2 pr-4 text-white" colspan="3"><strong>Google Data APIs</strong></td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Google Search</td><td class="py-2 pr-4">1</td><td class="py-2">SERP results</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Google Maps</td><td class="py-2 pr-4">1</td><td class="py-2">Places search or detail</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Google News</td><td class="py-2 pr-4">1</td><td class="py-2">News articles</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Google Finance</td><td class="py-2 pr-4">1</td><td class="py-2">Market data or quote</td></tr>
      <tr class="border-b border-white/5 bg-white/[0.02]"><td class="py-2 pr-4 text-white" colspan="3"><strong>YouTube Data APIs</strong></td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">YouTube Channel</td><td class="py-2 pr-4">1</td><td class="py-2">Channel metadata</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">YouTube Videos</td><td class="py-2 pr-4">2</td><td class="py-2">Channel video listing</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">YouTube Search</td><td class="py-2 pr-4">2</td><td class="py-2">Video search</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">YouTube Video</td><td class="py-2 pr-4">1</td><td class="py-2">Single video detail</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">YouTube Comments</td><td class="py-2 pr-4">2</td><td class="py-2">Video comments</td></tr>
      <tr class="border-b border-white/5 bg-white/[0.02]"><td class="py-2 pr-4 text-white" colspan="3"><strong>Twitter Data APIs</strong></td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Twitter Profile</td><td class="py-2 pr-4">1</td><td class="py-2">User profile</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Twitter Tweets</td><td class="py-2 pr-4">2</td><td class="py-2">User timeline</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Twitter Tweet</td><td class="py-2 pr-4">1</td><td class="py-2">Single tweet detail</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Twitter Search</td><td class="py-2 pr-4">2</td><td class="py-2">Tweet search</td></tr>
      <tr class="border-b border-white/5 bg-white/[0.02]"><td class="py-2 pr-4 text-white" colspan="3"><strong>Reddit Data APIs</strong></td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Reddit Subreddit</td><td class="py-2 pr-4">1</td><td class="py-2">Subreddit metadata</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Reddit Posts</td><td class="py-2 pr-4">2</td><td class="py-2">Subreddit post listing</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Reddit Search</td><td class="py-2 pr-4">2</td><td class="py-2">Post search</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white pl-4">Reddit User</td><td class="py-2 pr-4">1</td><td class="py-2">User profile</td></tr>
    </tbody>
  </table>

  <h3 class="text-white text-[16px] font-bold uppercase tracking-tight mt-8 mb-3">Plan Comparison</h3>
  <table class="w-full text-[13px] mt-4 border-collapse">
    <thead>
      <tr class="border-b border-white/10 text-[#808080] uppercase text-[11px] tracking-wider">
        <th class="text-left py-3 pr-4">Feature</th>
        <th class="text-left py-3 pr-4">Free</th>
        <th class="text-left py-3 pr-4">Starter</th>
        <th class="text-left py-3 pr-4">Plus</th>
        <th class="text-left py-3 pr-4">Pro</th>
        <th class="text-left py-3 pr-4">Growth</th>
        <th class="text-left py-3">Scale</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Monthly Credits</td><td class="py-2 pr-4">500</td><td class="py-2 pr-4">3,000</td><td class="py-2 pr-4">15,000</td><td class="py-2 pr-4">50,000</td><td class="py-2 pr-4">200,000</td><td class="py-2">1,000,000</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Rate Limit</td><td class="py-2 pr-4">10/min</td><td class="py-2 pr-4">60/min</td><td class="py-2 pr-4">120/min</td><td class="py-2 pr-4">200/min</td><td class="py-2 pr-4">300/min</td><td class="py-2">500/min</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">API Keys</td><td class="py-2 pr-4">1</td><td class="py-2 pr-4">3</td><td class="py-2 pr-4">5</td><td class="py-2 pr-4">10</td><td class="py-2 pr-4">25</td><td class="py-2">Unlimited</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Monitors</td><td class="py-2 pr-4">0</td><td class="py-2 pr-4">2</td><td class="py-2 pr-4">10</td><td class="py-2 pr-4">25</td><td class="py-2 pr-4">100</td><td class="py-2">Unlimited</td></tr>
      <tr class="border-b border-white/5"><td class="py-2 pr-4 text-white">Schedules</td><td class="py-2 pr-4">0</td><td class="py-2 pr-4">2</td><td class="py-2 pr-4">10</td><td class="py-2 pr-4">25</td><td class="py-2 pr-4">100</td><td class="py-2">Unlimited</td></tr>
    </tbody>
  </table>
</div>`,
};

// ═══════════════════════════════════════════════════════════════════
// ENDPOINT DEFINITIONS
// ═══════════════════════════════════════════════════════════════════

/* ---------- Scraping Endpoints ---------- */

const SCRAPE: EndpointDef = {
  id: "scrape",
  title: "Scrape",
  method: "POST",
  path: "/scrape",
  description:
    "Scrape a single URL and return the content in your desired format. Uses a 5-tier parallel scraping engine with automatic strategy selection and domain-level strategy caching.",
  params: [
    { name: "url", type: "string", required: true, description: "The URL to scrape. Protocol is auto-prepended if missing." },
    { name: "formats", type: "string[]", default: '["markdown"]', description: 'Output formats: "markdown", "html", "raw_html", "links", "screenshot", "structured_data", "headings", "images".' },
    { name: "only_main_content", type: "boolean", default: "false", description: "Extract only the main content, removing navs, footers, sidebars." },
    { name: "mobile", type: "boolean", default: "false", description: "Emulate a mobile device viewport." },
    { name: "mobile_device", type: "string", description: 'Device preset name: "iphone_14", "pixel_7", "ipad_pro".' },
    { name: "timeout", type: "number", default: "30000", description: "Request timeout in milliseconds." },
    { name: "wait_for", type: "number", default: "0", description: "Wait this many ms after page load before extracting." },
    { name: "css_selector", type: "string", description: "Only extract content matching this CSS selector." },
    { name: "xpath", type: "string", description: "XPath expression for targeted extraction." },
    { name: "include_tags", type: "string[]", description: "Only include these HTML tags in extraction." },
    { name: "exclude_tags", type: "string[]", description: "Exclude these HTML tags from extraction." },
    { name: "use_proxy", type: "boolean", default: "false", description: "Route request through a configured proxy for anti-bot bypass." },
    { name: "headers", type: "object", description: "Custom HTTP headers to send (e.g. { \"Cookie\": \"session=abc\" })." },
    { name: "cookies", type: "object", description: "Custom cookies to send as name/value pairs." },
    { name: "actions", type: "ActionStep[]", description: "Browser actions to perform before extraction: click, wait, scroll, type, screenshot, hover, press, select, fill_form, evaluate." },
    { name: "extract", type: "object", description: "LLM extraction config: { prompt: string, schema: JSONSchema }." },
    { name: "webhook_url", type: "string", description: "Webhook URL for job completion notification." },
    { name: "webhook_secret", type: "string", description: "HMAC secret for webhook signature verification." },
    { name: "capture_network", type: "boolean", default: "false", description: "Capture browser network requests/responses." },
  ],
  examples: genExamples("POST", "/scrape", {
    url: "https://news.ycombinator.com",
    formats: ["markdown", "links"],
    only_main_content: true,
  }),
  response: JSON.stringify(
    {
      success: true,
      data: {
        markdown: "# Hacker News\n\n1. Show HN: I built an open-source web scraper with strategy caching\n2. Why Rust is eating the world...",
        links: [
          "https://news.ycombinator.com/item?id=39912345",
          "https://news.ycombinator.com/item?id=39912346",
          "https://news.ycombinator.com/newest",
        ],
        metadata: {
          title: "Hacker News",
          description: null,
          language: "en",
          source_url: "https://news.ycombinator.com",
          status_code: 200,
          word_count: 1847,
          reading_time_seconds: 7,
          content_length: 12340,
        },
      },
    },
    null,
    2
  ),
  credits: 1,
};

const CRAWL: EndpointDef = {
  id: "crawl",
  title: "Crawl",
  method: "POST",
  path: "/crawl",
  description:
    "Start a crawl job that discovers and scrapes pages starting from a seed URL using BFS, DFS, or best-first strategy. Returns a job ID for tracking progress via SSE or polling.",
  params: [
    { name: "url", type: "string", required: true, description: "The starting URL to crawl." },
    { name: "max_pages", type: "number", default: "100", description: "Maximum pages to crawl (1-1000)." },
    { name: "max_depth", type: "number", default: "3", description: "Maximum link depth from the starting URL (1-10)." },
    { name: "concurrency", type: "number", default: "3", description: "Number of parallel scrape workers (1-10)." },
    { name: "crawl_strategy", type: "string", default: '"bfs"', description: 'Strategy: "bfs" (breadth-first), "dfs" (depth-first), or "bff" (best-first).' },
    { name: "allow_external_links", type: "boolean", default: "false", description: "Follow links to external domains." },
    { name: "respect_robots_txt", type: "boolean", default: "true", description: "Obey the target site's robots.txt rules." },
    { name: "include_paths", type: "string[]", description: "Only crawl URLs matching these glob path patterns." },
    { name: "exclude_paths", type: "string[]", description: "Skip URLs matching these glob path patterns." },
    { name: "scrape_options", type: "object", description: "Options passed to each page scrape: { formats, only_main_content, wait_for, timeout, include_tags, exclude_tags, mobile, extract }." },
    { name: "use_proxy", type: "boolean", default: "false", description: "Route all requests through a configured proxy." },
    { name: "filter_faceted_urls", type: "boolean", default: "true", description: "Deduplicate faceted/navigation URL variations." },
    { name: "webhook_url", type: "string", description: "Webhook URL for crawl completion notification." },
    { name: "webhook_secret", type: "string", description: "HMAC secret for webhook signature verification." },
  ],
  examples: genExamples("POST", "/crawl", {
    url: "https://docs.python.org/3/",
    max_pages: 50,
    max_depth: 2,
    crawl_strategy: "bfs",
    include_paths: ["/3/library/*"],
  }),
  response: JSON.stringify(
    {
      success: true,
      job_id: "550e8400-e29b-41d4-a716-446655440000",
      status: "started",
      message: "Crawl job started",
    },
    null,
    2
  ),
  credits: 1,
};

const SEARCH: EndpointDef = {
  id: "search",
  title: "Search",
  method: "POST",
  path: "/search",
  description:
    "Search the web using Google (via SearXNG), DuckDuckGo, or Brave, then scrape each result page and return structured content. Async job with polling.",
  params: [
    { name: "query", type: "string", required: true, description: "The search query." },
    { name: "num_results", type: "number", default: "5", description: "Number of search results to scrape." },
    { name: "engine", type: "string", default: '"google"', description: 'Search engine: "google" (SearXNG), "duckduckgo", or "brave".' },
    { name: "formats", type: "string[]", default: '["markdown"]', description: 'Output formats for scraped results: "markdown", "html", "links", "screenshot", "structured_data", "headings", "images".' },
    { name: "only_main_content", type: "boolean", default: "false", description: "Extract only the main content from each result." },
    { name: "use_proxy", type: "boolean", default: "false", description: "Route requests through a configured proxy." },
    { name: "mobile", type: "boolean", default: "false", description: "Emulate a mobile device viewport for scraping." },
    { name: "mobile_device", type: "string", description: "Mobile device preset name." },
    { name: "headers", type: "object", description: "Custom HTTP headers for scraping." },
    { name: "cookies", type: "object", description: "Custom cookies for scraping." },
    { name: "extract", type: "object", description: "LLM extraction config applied to each result: { prompt, schema }." },
    { name: "google_api_key", type: "string", description: "Google Custom Search API key (alternative to SearXNG)." },
    { name: "google_cx", type: "string", description: "Google Custom Search Engine ID." },
    { name: "brave_api_key", type: "string", description: "Brave Search API key." },
    { name: "webhook_url", type: "string", description: "Webhook URL for search completion notification." },
    { name: "webhook_secret", type: "string", description: "HMAC secret for webhook signature verification." },
  ],
  examples: genExamples("POST", "/search", {
    query: "best python web scraping libraries 2026",
    num_results: 5,
    engine: "google",
    formats: ["markdown"],
  }),
  response: JSON.stringify(
    {
      success: true,
      job_id: "550e8400-e29b-41d4-a716-446655440001",
      status: "started",
      message: "Search job started",
    },
    null,
    2
  ),
  credits: 1,
};

const MAP: EndpointDef = {
  id: "map",
  title: "Map",
  method: "POST",
  path: "/map",
  description:
    "Discover all URLs on a website by combining sitemap.xml parsing, robots.txt discovery, and link crawling. Returns a flat list of URLs with metadata.",
  params: [
    { name: "url", type: "string", required: true, description: "The website URL to map." },
    { name: "search", type: "string", description: "Filter URLs matching this search string." },
    { name: "limit", type: "number", default: "100", description: "Maximum number of URLs to return." },
    { name: "include_subdomains", type: "boolean", default: "true", description: "Include URLs from subdomains." },
    { name: "use_sitemap", type: "boolean", default: "true", description: "Parse sitemap.xml for URL discovery." },
  ],
  examples: genExamples("POST", "/map", {
    url: "https://docs.python.org",
    limit: 200,
    include_subdomains: false,
  }),
  response: JSON.stringify(
    {
      success: true,
      total: 187,
      links: [
        { url: "https://docs.python.org/3/", title: "Python 3 Documentation", lastmod: "2026-03-28" },
        { url: "https://docs.python.org/3/tutorial/index.html", title: "The Python Tutorial" },
        { url: "https://docs.python.org/3/library/index.html", title: "The Python Standard Library" },
        { url: "https://docs.python.org/3/reference/index.html", title: "The Python Language Reference" },
      ],
    },
    null,
    2
  ),
  credits: 1,
};

const EXTRACT: EndpointDef = {
  id: "extract",
  title: "Extract",
  method: "POST",
  path: "/extract",
  description:
    "Extract structured data from web pages or raw content using LLM. Accepts URLs to scrape first, or raw markdown/HTML content directly. Returns typed JSON matching your schema.",
  params: [
    { name: "url", type: "string", description: "Single URL to scrape then extract from." },
    { name: "urls", type: "string[]", description: "Multiple URLs to scrape and extract from (async job)." },
    { name: "content", type: "string", description: "Raw markdown/text content to extract from (no scraping needed)." },
    { name: "html", type: "string", description: "Raw HTML to convert and extract from." },
    { name: "prompt", type: "string", description: "Natural language extraction instruction (e.g. 'Extract all product names and prices')." },
    { name: "schema", type: "object", description: "JSON Schema for structured output. The LLM will return data matching this schema." },
    { name: "provider", type: "string", description: 'LLM provider: "openai", "anthropic", "groq", etc.' },
    { name: "only_main_content", type: "boolean", default: "false", description: "Extract only main content before LLM processing." },
    { name: "wait_for", type: "number", default: "0", description: "Wait ms after page load (for URLs)." },
    { name: "timeout", type: "number", default: "30000", description: "Scrape timeout in ms (for URLs)." },
    { name: "use_proxy", type: "boolean", default: "false", description: "Use proxy for scraping." },
    { name: "headers", type: "object", description: "Custom HTTP headers." },
    { name: "cookies", type: "object", description: "Custom cookies." },
    { name: "webhook_url", type: "string", description: "Webhook URL for extraction completion notification." },
    { name: "webhook_secret", type: "string", description: "HMAC secret for webhook signature verification." },
  ],
  examples: genExamples("POST", "/extract", {
    url: "https://openai.com/pricing",
    prompt: "Extract all pricing tiers with name, price per million tokens, and context window",
    schema: {
      type: "object",
      properties: {
        tiers: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              input_price: { type: "string" },
              output_price: { type: "string" },
              context_window: { type: "string" },
            },
          },
        },
      },
    },
  }),
  response: JSON.stringify(
    {
      success: true,
      data: {
        url: "https://openai.com/pricing",
        extract: {
          tiers: [
            { name: "GPT-4o", input_price: "$2.50/1M", output_price: "$10.00/1M", context_window: "128K" },
            { name: "GPT-4o mini", input_price: "$0.15/1M", output_price: "$0.60/1M", context_window: "128K" },
            { name: "GPT-4.1", input_price: "$2.00/1M", output_price: "$8.00/1M", context_window: "1M" },
          ],
        },
        content_length: 48230,
      },
    },
    null,
    2
  ),
  credits: 5,
};

/* ---------- Google Data APIs ---------- */

const GOOGLE_SEARCH: EndpointDef = {
  id: "google-search",
  title: "Google Search",
  method: "POST",
  path: "/data/google/search",
  description:
    "Search Google and get structured SERP data including organic results, featured snippets, People Also Ask, knowledge panels, AI overviews, videos, and related searches.",
  params: [
    { name: "query", type: "string", required: true, description: "Search query (1-2048 characters)." },
    { name: "num_results", type: "number", default: "10", description: "Number of organic results (1-100)." },
    { name: "page", type: "number", default: "1", description: "Result page number (1-10)." },
    { name: "language", type: "string", default: '"en"', description: "Language code (hl parameter)." },
    { name: "country", type: "string", description: "Country code for geo-targeting (gl parameter, e.g. us, uk, in)." },
    { name: "safe_search", type: "boolean", default: "false", description: "Enable safe search filter." },
    { name: "time_range", type: "string", description: 'Time filter: "hour", "day", "week", "month", "year".' },
  ],
  examples: genExamples("POST", "/data/google/search", {
    query: "machine learning frameworks comparison 2026",
    num_results: 10,
    language: "en",
    country: "us",
  }),
  response: JSON.stringify(
    {
      success: true,
      query: "machine learning frameworks comparison 2026",
      total_results: "About 142,000,000 results",
      time_taken: 1.23,
      organic_results: [
        {
          position: 1,
          title: "Best Machine Learning Frameworks in 2026: Complete Comparison",
          url: "https://towardsdatascience.com/ml-frameworks-2026",
          displayed_url: "towardsdatascience.com",
          snippet: "A comprehensive comparison of PyTorch, JAX, TensorFlow, and MLX for production ML in 2026...",
          date: "Mar 15, 2026",
        },
        {
          position: 2,
          title: "PyTorch vs JAX vs TensorFlow - Benchmark Results",
          url: "https://paperswithcode.com/benchmarks/frameworks",
          displayed_url: "paperswithcode.com",
          snippet: "Side-by-side benchmark results across training speed, inference latency, and memory usage...",
        },
      ],
      featured_snippet: {
        title: "Top ML Frameworks 2026",
        url: "https://towardsdatascience.com/ml-frameworks-2026",
        content: "The top machine learning frameworks in 2026 are: 1. PyTorch 2.5 2. JAX 0.5 3. TensorFlow 2.18 4. MLX 0.22",
        type: "list",
      },
      people_also_ask: [
        { question: "What is the best ML framework for beginners?", snippet: "PyTorch is widely recommended for beginners..." },
        { question: "Is TensorFlow still relevant in 2026?", snippet: "Yes, TensorFlow remains widely used in production..." },
      ],
      related_searches: [
        { query: "pytorch vs jax performance" },
        { query: "best ml framework for production" },
      ],
      knowledge_panel: null,
      ai_overview: null,
      videos: [
        {
          title: "PyTorch vs JAX in 2026 - Full Comparison",
          url: "https://youtube.com/watch?v=abc123",
          duration: "18:42",
          channel: "Yannic Kilcher",
        },
      ],
    },
    null,
    2
  ),
  credits: 1,
};

const GOOGLE_MAPS: EndpointDef = {
  id: "google-maps",
  title: "Google Maps",
  method: "POST",
  path: "/data/google/maps",
  description:
    "Search Google Maps for places, businesses, and points of interest. Supports search queries, coordinate-based nearby search, and single place detail lookups via place_id or CID. Returns full business data including reviews.",
  params: [
    { name: "query", type: "string", description: "Search query (e.g. 'restaurants near Times Square'). Max 2048 characters." },
    { name: "coordinates", type: "string", description: "GPS coordinates as 'lat,lng' (e.g. '40.7580,-73.9855')." },
    { name: "radius", type: "number", description: "Search radius in meters (100-50000). Default 5000." },
    { name: "zoom", type: "number", description: "Map zoom level (1-21). Auto-calculated from radius if not set." },
    { name: "type", type: "string", description: "Place type filter: restaurant, hotel, gas_station, hospital, cafe, bar, gym, pharmacy, bank, supermarket, park, museum, airport." },
    { name: "keyword", type: "string", description: "Additional keyword filter (max 500 chars). E.g. 'vegetarian', 'rooftop'." },
    { name: "min_rating", type: "number", description: "Minimum star rating filter (1.0-5.0)." },
    { name: "open_now", type: "boolean", default: "false", description: "Only show places that are currently open." },
    { name: "price_level", type: "number", description: "Price range filter: 1=$, 2=$$, 3=$$$, 4=$$$$." },
    { name: "sort_by", type: "string", description: 'Sort order: "relevance", "distance", "rating", "reviews".' },
    { name: "num_results", type: "number", default: "20", description: "Number of places to return (1-200)." },
    { name: "place_id", type: "string", description: "Google Place ID for detailed single place lookup (e.g. 'ChIJN1t_tDeuEmsRUsoyG')." },
    { name: "cid", type: "string", description: "CID / Ludocid permanent business identifier." },
    { name: "data", type: "string", description: "Google Maps data parameter (encoded place reference)." },
    { name: "language", type: "string", default: '"en"', description: "Language code (hl parameter)." },
    { name: "country", type: "string", description: "Country code for geo-targeting (gl parameter)." },
    { name: "include_reviews", type: "boolean", default: "false", description: "Include user reviews for each place." },
    { name: "reviews_limit", type: "number", default: "5", description: "Maximum reviews per place (1-20). Requires include_reviews=true." },
    { name: "reviews_sort", type: "string", default: '"most_relevant"', description: 'Review sort: "most_relevant", "newest", "highest", "lowest".' },
  ],
  examples: genExamples("POST", "/data/google/maps", {
    query: "best ramen restaurants",
    coordinates: "40.7580,-73.9855",
    radius: 3000,
    num_results: 5,
    min_rating: 4.0,
    include_reviews: true,
    reviews_limit: 3,
  }),
  response: JSON.stringify(
    {
      success: true,
      query: "best ramen restaurants",
      coordinates_used: "40.7580,-73.9855",
      search_type: "search",
      total_results: "5",
      time_taken: 3.42,
      filters_applied: { min_rating: 4.0, radius: 3000 },
      places: [
        {
          position: 1,
          title: "Ichiran Ramen",
          place_id: "ChIJ4Y8RmkRYwokR5ntGn3BDXY8",
          address: "132 W 31st St, New York, NY 10001",
          gps_coordinates: { latitude: 40.7487, longitude: -73.9903 },
          url: "https://maps.google.com/?cid=10325091291252938854",
          website: "https://www.ichiranusa.com",
          phone: "+1 212-465-0701",
          rating: 4.5,
          reviews: 3847,
          price: "$$",
          price_level: 2,
          type: "Ramen restaurant",
          subtypes: ["Ramen restaurant", "Japanese restaurant", "Noodle shop"],
          open_state: "Open - Closes 2 AM",
          open_now: true,
          thumbnail: "https://lh5.googleusercontent.com/p/AF1QipN...",
          user_reviews: [
            {
              author_name: "Sarah Chen",
              rating: 5,
              text: "Best ramen in NYC. The solo booth concept is genius. Rich tonkotsu broth...",
              relative_time: "2 weeks ago",
            },
            {
              author_name: "Mike Johnson",
              rating: 4,
              text: "Great flavors, a bit pricey for what you get but the experience is unique.",
              relative_time: "1 month ago",
            },
          ],
        },
      ],
      related_searches: [
        { query: "ramen near me" },
        { query: "japanese restaurants midtown" },
      ],
    },
    null,
    2
  ),
  credits: 1,
};

const GOOGLE_NEWS: EndpointDef = {
  id: "google-news",
  title: "Google News",
  method: "POST",
  path: "/data/google/news",
  description:
    "Search Google News for articles. Supports time range filtering, language/country targeting, and relevance/date sorting. Returns article metadata including source, date, and thumbnail.",
  params: [
    { name: "query", type: "string", required: true, description: "News search query (1-2048 characters)." },
    { name: "num_results", type: "number", default: "100", description: "Number of articles to return (1-500)." },
    { name: "language", type: "string", default: '"en"', description: "Language code (hl parameter)." },
    { name: "country", type: "string", description: "Country code for geo-targeting (gl parameter, e.g. us, uk, in)." },
    { name: "time_range", type: "string", description: 'Time filter: "hour", "day", "week", "month", "year".' },
    { name: "sort_by", type: "string", description: 'Sort order: "relevance", "date".' },
  ],
  examples: genExamples("POST", "/data/google/news", {
    query: "artificial intelligence regulation",
    num_results: 10,
    time_range: "week",
    language: "en",
    country: "us",
  }),
  response: JSON.stringify(
    {
      success: true,
      query: "artificial intelligence regulation",
      total_results: "10",
      time_taken: 2.14,
      source_strategy: "searxng_google_news",
      articles: [
        {
          position: 1,
          title: "EU AI Act Enforcement Begins: What Companies Need to Know",
          url: "https://www.reuters.com/technology/eu-ai-act-enforcement-2026-04-01",
          source: "Reuters",
          source_url: "reuters.com",
          date: "3 hours ago",
          published_date: "2026-04-03T09:00:00Z",
          snippet: "The European Union's AI Act enters its enforcement phase today, requiring all AI systems classified as high-risk to undergo compliance assessments...",
          thumbnail: "https://static.reuters.com/image/ai-regulation.jpg",
        },
        {
          position: 2,
          title: "US Senate Proposes Comprehensive AI Safety Bill",
          url: "https://www.washingtonpost.com/technology/2026/04/02/ai-safety-bill",
          source: "The Washington Post",
          source_url: "washingtonpost.com",
          date: "1 day ago",
          snippet: "Bipartisan legislation would create a federal AI licensing framework for frontier models...",
        },
      ],
      related_searches: [
        { query: "AI regulation news today" },
        { query: "EU AI Act requirements" },
      ],
    },
    null,
    2
  ),
  credits: 1,
};

const GOOGLE_FINANCE: EndpointDef = {
  id: "google-finance",
  title: "Google Finance",
  method: "POST",
  path: "/data/google/finance",
  description:
    "Get financial market data from Google Finance. Omit query for a market overview (US, Europe, Asia, Crypto, Currencies, Futures + trends). Provide a ticker symbol (e.g. 'AAPL:NASDAQ') for a single stock quote with similar stocks and news.",
  params: [
    { name: "query", type: "string", description: "Stock ticker (e.g. 'AAPL:NASDAQ', 'BTC-USD'). Omit for market overview. Max 100 characters." },
    { name: "language", type: "string", default: '"en"', description: "Language code (hl parameter)." },
    { name: "country", type: "string", description: "Country code for geo-targeting (gl parameter)." },
  ],
  examples: genExamples("POST", "/data/google/finance", {
    query: "AAPL:NASDAQ",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.87,
      stock: "AAPL:NASDAQ",
      name: "Apple Inc",
      price: "$198.50",
      price_movement: {
        percentage: "+1.24%",
        value: "+$2.43",
        movement: "up",
      },
      currency: "USD",
      previous_close: "$196.07",
      after_hours_price: "$198.75",
      after_hours_movement: {
        percentage: "+0.13%",
        value: "+$0.25",
        movement: "up",
      },
      similar_stocks: [
        {
          stock: "MSFT:NASDAQ",
          link: "https://www.google.com/finance/quote/MSFT:NASDAQ",
          name: "Microsoft Corporation",
          price: "$428.50",
          price_movement: { percentage: "+0.87%", value: "+$3.70", movement: "up" },
        },
        {
          stock: "GOOGL:NASDAQ",
          link: "https://www.google.com/finance/quote/GOOGL:NASDAQ",
          name: "Alphabet Inc",
          price: "$178.20",
          price_movement: { percentage: "-0.34%", value: "-$0.61", movement: "down" },
        },
      ],
      news: [
        {
          title: "Apple Reports Record Q2 Revenue Driven by Services Growth",
          url: "https://www.cnbc.com/2026/04/02/apple-q2-earnings.html",
          source: "CNBC",
          snippet: "Apple beat Wall Street expectations with $97.4B in revenue...",
          published_timestamp: 1743638400,
        },
      ],
    },
    null,
    2
  ),
  credits: 1,
};

/* ---------- YouTube Data APIs ---------- */

const YOUTUBE_CHANNEL: EndpointDef = {
  id: "youtube-channel",
  title: "YouTube Channel",
  method: "POST",
  path: "/data/youtube/channel",
  description:
    "Get detailed channel metadata including subscriber count, video count, verification status, avatar, banner, country, and keywords. Accepts @handle or UC... channel ID.",
  badge: "new",
  params: [
    { name: "identifier", type: "string", required: true, description: "Channel ID (UC...), @handle, or username. 1-100 characters." },
  ],
  examples: genExamples("POST", "/data/youtube/channel", {
    identifier: "@mkbhd",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 2.31,
      channel: {
        id: "UCBJycsmduvYEL83R_U4JriQ",
        title: "MKBHD",
        description: "Quality Tech Videos | Updated weekly.",
        subscriber_count: 19800000,
        video_count: 1847,
        verified: true,
        avatar_url: "https://yt3.googleusercontent.com/lkBjk_ZQ...",
        banner_url: "https://yt3.googleusercontent.com/banner_ZQ...",
        channel_url: "https://www.youtube.com/@mkbhd",
        country: "US",
        keywords: "tech reviews gadgets smartphones MKBHD Marques Brownlee",
      },
    },
    null,
    2
  ),
  credits: 1,
};

const YOUTUBE_VIDEOS: EndpointDef = {
  id: "youtube-videos",
  title: "YouTube Videos",
  method: "POST",
  path: "/data/youtube/videos",
  description:
    "Get a channel's recent videos with view counts, duration, publish dates, and thumbnails. Accepts @handle or UC... channel ID.",
  badge: "new",
  params: [
    { name: "identifier", type: "string", required: true, description: "Channel ID (UC...), @handle, or username. 1-100 characters." },
    { name: "limit", type: "number", default: "20", description: "Number of videos to return (1-50)." },
  ],
  examples: genExamples("POST", "/data/youtube/videos", {
    identifier: "@mkbhd",
    limit: 5,
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 3.15,
      channel: "MKBHD",
      channel_id: "UCBJycsmduvYEL83R_U4JriQ",
      count: 5,
      videos: [
        {
          video_id: "dQw4w9WgXcQ",
          title: "The BEST Smartphones of 2026!",
          url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          views: 4200000,
          views_text: "4.2M views",
          published: "2 weeks ago",
          duration: "22:14",
          duration_seconds: 1334,
          thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
          description: "Ranking the top smartphones I've tested this year...",
        },
        {
          video_id: "abc123def456",
          title: "Galaxy S26 Ultra Review: The Camera King?",
          url: "https://www.youtube.com/watch?v=abc123def456",
          views: 2800000,
          views_text: "2.8M views",
          published: "3 weeks ago",
          duration: "18:07",
          duration_seconds: 1087,
          thumbnail: "https://i.ytimg.com/vi/abc123def456/maxresdefault.jpg",
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

const YOUTUBE_SEARCH: EndpointDef = {
  id: "youtube-search",
  title: "YouTube Search",
  method: "POST",
  path: "/data/youtube/search",
  description:
    "Search YouTube for videos. Returns video metadata including channel info, view counts, duration, thumbnails, and badges.",
  badge: "new",
  params: [
    { name: "query", type: "string", required: true, description: "Search keywords (1-500 characters)." },
    { name: "limit", type: "number", default: "20", description: "Maximum video results (1-50)." },
  ],
  examples: genExamples("POST", "/data/youtube/search", {
    query: "python web scraping tutorial 2026",
    limit: 5,
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 2.87,
      query: "python web scraping tutorial 2026",
      count: 5,
      results: [
        {
          video_id: "xyz789abc123",
          title: "Python Web Scraping Full Course 2026 - BeautifulSoup, Selenium, Playwright",
          url: "https://www.youtube.com/watch?v=xyz789abc123",
          channel: "Tech With Tim",
          channel_id: "UC4JX40jDee_tINbkjycV4Sg",
          views: 890000,
          views_text: "890K views",
          published: "1 month ago",
          duration: "3:42:15",
          duration_seconds: 13335,
          thumbnail: "https://i.ytimg.com/vi/xyz789abc123/maxresdefault.jpg",
          description: "Learn web scraping from scratch with Python...",
          badges: ["New"],
        },
        {
          video_id: "def456ghi789",
          title: "Scrape Any Website in 5 Minutes with Python",
          url: "https://www.youtube.com/watch?v=def456ghi789",
          channel: "Fireship",
          channel_id: "UCsBjURrPoezykLs9EqgamOA",
          views: 1200000,
          views_text: "1.2M views",
          published: "2 months ago",
          duration: "8:23",
          duration_seconds: 503,
          thumbnail: "https://i.ytimg.com/vi/def456ghi789/maxresdefault.jpg",
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

const YOUTUBE_VIDEO: EndpointDef = {
  id: "youtube-video",
  title: "YouTube Video Detail",
  method: "POST",
  path: "/data/youtube/video",
  description:
    "Get detailed metadata for a single YouTube video including view count, likes, comment count, duration, keywords, live status, and full description.",
  badge: "new",
  params: [
    { name: "video_id", type: "string", required: true, description: "YouTube video ID (e.g. 'dQw4w9WgXcQ'). 1-20 characters." },
  ],
  examples: genExamples("POST", "/data/youtube/video", {
    video_id: "dQw4w9WgXcQ",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.94,
      video: {
        id: "dQw4w9WgXcQ",
        title: "Rick Astley - Never Gonna Give You Up (Official Music Video)",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        description: "The official video for \"Never Gonna Give You Up\" by Rick Astley...",
        channel: "Rick Astley",
        channel_id: "UCuAXFkgsw1L7xaCfnd5JJOw",
        views: 1500000000,
        likes: 16000000,
        comment_count: 3200000,
        duration_seconds: 212,
        published: "Oct 25, 2009",
        is_live: false,
        keywords: [
          "rick astley",
          "never gonna give you up",
          "rickroll",
          "music video",
          "80s",
          "pop",
        ],
        thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      },
    },
    null,
    2
  ),
  credits: 1,
};

const YOUTUBE_COMMENTS: EndpointDef = {
  id: "youtube-comments",
  title: "YouTube Comments",
  method: "POST",
  path: "/data/youtube/comments",
  description:
    "Get comments for a YouTube video including author info, verification status, likes, reply count, pinned status, and creator heart status.",
  badge: "new",
  params: [
    { name: "video_id", type: "string", required: true, description: "YouTube video ID. 1-20 characters." },
    { name: "limit", type: "number", default: "20", description: "Maximum comments to return (1-100)." },
  ],
  examples: genExamples("POST", "/data/youtube/comments", {
    video_id: "dQw4w9WgXcQ",
    limit: 5,
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 2.56,
      video_id: "dQw4w9WgXcQ",
      count: 5,
      comments: [
        {
          author: "Rick Astley",
          author_channel_id: "UCuAXFkgsw1L7xaCfnd5JJOw",
          author_avatar: "https://yt3.ggpht.com/ytc/AIdro_n...",
          is_verified: true,
          is_creator: true,
          text: "Thank you for 1.5 billion views! Never gonna let you down.",
          likes: 892000,
          reply_count: 47200,
          published: "3 months ago",
          pinned: true,
          hearted: false,
        },
        {
          author: "Internet Historian",
          author_channel_id: "UCR1D15p_vY6mVRqY5eXSA",
          author_avatar: "https://yt3.ggpht.com/ytc/another...",
          is_verified: true,
          is_creator: false,
          text: "We've been rickrolling for almost 20 years and it still never gets old.",
          likes: 234000,
          reply_count: 1200,
          published: "6 months ago",
          pinned: false,
          hearted: true,
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

/* ---------- Twitter Data APIs ---------- */

const TWITTER_PROFILE: EndpointDef = {
  id: "twitter-profile",
  title: "Twitter Profile",
  method: "POST",
  path: "/data/twitter/profile",
  description:
    "Get a Twitter/X user profile including follower/following counts, tweet count, verification status, bio, location, and profile images.",
  params: [
    { name: "username", type: "string", required: true, description: "Twitter/X username without @ prefix. 1-50 characters." },
  ],
  examples: genExamples("POST", "/data/twitter/profile", {
    username: "naval",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.82,
      user: {
        id: "745273",
        username: "naval",
        name: "Naval",
        description: "Angel investor, founder of AngelList. Building the future.",
        followers_count: 2100000,
        following_count: 1847,
        tweet_count: 18400,
        like_count: 42000,
        listed_count: 12500,
        verified: true,
        created_at: "2006-12-19T00:00:00Z",
        profile_image_url: "https://pbs.twimg.com/profile_images/naval_400x400.jpg",
        profile_banner_url: "https://pbs.twimg.com/profile_banners/745273/1600x600.jpg",
        location: "San Francisco, CA",
        url: "https://nav.al",
      },
    },
    null,
    2
  ),
  credits: 1,
};

const TWITTER_TWEETS: EndpointDef = {
  id: "twitter-tweets",
  title: "Twitter Tweets",
  method: "POST",
  path: "/data/twitter/tweets",
  description:
    "Get recent tweets from a Twitter/X user timeline including engagement metrics, media attachments, hashtags, and URLs.",
  params: [
    { name: "username", type: "string", required: true, description: "Twitter/X username without @ prefix. 1-50 characters." },
    { name: "limit", type: "number", default: "20", description: "Number of tweets to return (1-100)." },
  ],
  examples: genExamples("POST", "/data/twitter/tweets", {
    username: "naval",
    limit: 5,
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 3.47,
      username: "naval",
      count: 5,
      tweets: [
        {
          id: "1907654321098765432",
          text: "Specific knowledge is found by pursuing your genuine curiosity rather than whatever is hot right now.",
          created_at: "2026-04-02T14:30:00Z",
          likes: 24000,
          retweets: 4800,
          replies: 320,
          quotes: 180,
          views: 1200000,
          lang: "en",
          url: "https://x.com/naval/status/1907654321098765432",
          author: {
            username: "naval",
            name: "Naval",
            verified: true,
            profile_image_url: "https://pbs.twimg.com/profile_images/naval_400x400.jpg",
          },
          media: [],
          hashtags: [],
          urls: [],
        },
        {
          id: "1907543210987654321",
          text: "The most important skill for getting rich is becoming a perpetual learner.",
          created_at: "2026-04-01T18:15:00Z",
          likes: 18500,
          retweets: 3200,
          replies: 210,
          quotes: 95,
          views: 890000,
          lang: "en",
          url: "https://x.com/naval/status/1907543210987654321",
          author: {
            username: "naval",
            name: "Naval",
            verified: true,
          },
          media: [],
          hashtags: [],
          urls: [],
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

const TWITTER_TWEET: EndpointDef = {
  id: "twitter-tweet",
  title: "Twitter Tweet Detail",
  method: "POST",
  path: "/data/twitter/tweet",
  description:
    "Get detailed data for a single tweet by ID including full engagement metrics, media, author info, and embedded URLs.",
  params: [
    { name: "tweet_id", type: "string", required: true, description: "Tweet ID (numeric string)." },
  ],
  examples: genExamples("POST", "/data/twitter/tweet", {
    tweet_id: "1907654321098765432",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.65,
      tweet: {
        id: "1907654321098765432",
        text: "Specific knowledge is found by pursuing your genuine curiosity rather than whatever is hot right now.",
        created_at: "2026-04-02T14:30:00Z",
        likes: 24000,
        retweets: 4800,
        replies: 320,
        quotes: 180,
        views: 1200000,
        lang: "en",
        url: "https://x.com/naval/status/1907654321098765432",
        author: {
          username: "naval",
          name: "Naval",
          verified: true,
          profile_image_url: "https://pbs.twimg.com/profile_images/naval_400x400.jpg",
        },
        media: [],
        hashtags: [],
        urls: [],
      },
    },
    null,
    2
  ),
  credits: 1,
};

const TWITTER_SEARCH: EndpointDef = {
  id: "twitter-search",
  title: "Twitter Search",
  method: "POST",
  path: "/data/twitter/search",
  description:
    "Search Twitter/X for tweets matching keywords, hashtags, or @mentions. Supports enrichment with full tweet data (metrics, media, author). Enrichment adds ~2-4s but provides complete data.",
  params: [
    { name: "query", type: "string", required: true, description: "Search query: keywords, hashtags, @mentions, phrases. 1-500 characters." },
    { name: "limit", type: "number", default: "20", description: "Maximum tweet results (1-50)." },
    { name: "enrich", type: "boolean", default: "true", description: "Fetch full tweet data (metrics, media, author). Adds ~2-4s latency." },
  ],
  examples: genExamples("POST", "/data/twitter/search", {
    query: "#webdev OR #python web scraping",
    limit: 10,
    enrich: true,
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 4.12,
      query: "#webdev OR #python web scraping",
      count: 10,
      enriched: true,
      results: [
        {
          id: "1907765432109876543",
          text: "Just built a web scraper using Python and Playwright that handles JavaScript-heavy sites beautifully. #python #webdev",
          created_at: "2026-04-03T10:00:00Z",
          likes: 450,
          retweets: 89,
          replies: 23,
          quotes: 12,
          views: 34000,
          lang: "en",
          url: "https://x.com/dev_sarah/status/1907765432109876543",
          author: {
            username: "dev_sarah",
            name: "Sarah Developer",
            verified: false,
          },
          media: [],
          hashtags: ["python", "webdev"],
          urls: [],
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

/* ---------- Reddit Data APIs ---------- */

const REDDIT_SUBREDDIT: EndpointDef = {
  id: "reddit-subreddit",
  title: "Reddit Subreddit",
  method: "POST",
  path: "/data/reddit/subreddit",
  description:
    "Get subreddit metadata including subscriber count, active users, description, icon, banner, and community type.",
  badge: "new",
  params: [
    { name: "name", type: "string", required: true, description: "Subreddit name (e.g. 'python' or 'r/python'). 1-100 characters." },
  ],
  examples: genExamples("POST", "/data/reddit/subreddit", {
    name: "python",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.45,
      subreddit: {
        name: "python",
        title: "Python",
        description: "News about the programming language Python.",
        long_description: "Welcome to r/Python! This is a community for all things Python - discussion, tutorials, projects, and news about the programming language.",
        subscribers: 1340000,
        active_users: 4200,
        created: "2008-01-25T00:00:00Z",
        icon: "https://styles.redditmedia.com/t5_2qh0y/python_icon.png",
        banner: "https://styles.redditmedia.com/t5_2qh0y/python_banner.png",
        over_18: false,
        type: "public",
        url: "https://www.reddit.com/r/python/",
      },
    },
    null,
    2
  ),
  credits: 1,
};

const REDDIT_POSTS: EndpointDef = {
  id: "reddit-posts",
  title: "Reddit Posts",
  method: "POST",
  path: "/data/reddit/posts",
  description:
    "Get posts from a subreddit with sorting (hot, new, top, rising, controversial) and time filtering. Returns full post metadata including score, comments, media, flair, and awards.",
  badge: "new",
  params: [
    { name: "subreddit", type: "string", required: true, description: "Subreddit name (e.g. 'python' or 'r/python'). 1-100 characters." },
    { name: "sort", type: "string", default: '"hot"', description: 'Sort order: "hot", "new", "top", "rising", "controversial".' },
    { name: "limit", type: "number", default: "20", description: "Number of posts to return (1-100)." },
    { name: "time_filter", type: "string", default: '"day"', description: 'Time filter for top/controversial: "hour", "day", "week", "month", "year", "all".' },
  ],
  examples: genExamples("POST", "/data/reddit/posts", {
    subreddit: "python",
    sort: "top",
    limit: 5,
    time_filter: "week",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 2.18,
      subreddit: "python",
      sort: "top",
      count: 5,
      posts: [
        {
          id: "1b2c3d4",
          title: "I wrote a Python library that makes web scraping 10x easier",
          author: "scraperdev",
          subreddit: "python",
          score: 2847,
          upvote_ratio: 0.96,
          num_comments: 342,
          url: "https://github.com/scraperdev/easyscrape",
          permalink: "/r/python/comments/1b2c3d4/i_wrote_a_python_library/",
          selftext: null,
          created: "2026-03-30T15:30:00Z",
          thumbnail: "https://b.thumbs.redditmedia.com/abc123.jpg",
          is_video: false,
          is_self: false,
          over_18: false,
          stickied: false,
          flair: "Library",
          awards: 5,
        },
        {
          id: "4e5f6g7",
          title: "Python 3.14 Released - What's New",
          author: "python_dev",
          subreddit: "python",
          score: 1923,
          upvote_ratio: 0.98,
          num_comments: 187,
          url: "https://www.reddit.com/r/python/comments/4e5f6g7/python_314_released/",
          permalink: "/r/python/comments/4e5f6g7/python_314_released/",
          selftext: "The latest Python release brings several exciting features including...",
          created: "2026-03-28T12:00:00Z",
          is_video: false,
          is_self: true,
          over_18: false,
          stickied: false,
          flair: "News",
          awards: 3,
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

const REDDIT_SEARCH: EndpointDef = {
  id: "reddit-search",
  title: "Reddit Search",
  method: "POST",
  path: "/data/reddit/search",
  description:
    "Search Reddit for posts matching keywords. Optionally restrict to a specific subreddit. Supports relevance, hot, top, new, and comments sorting.",
  badge: "new",
  params: [
    { name: "query", type: "string", required: true, description: "Search keywords (1-500 characters)." },
    { name: "limit", type: "number", default: "20", description: "Maximum results to return (1-100)." },
    { name: "sort", type: "string", default: '"relevance"', description: 'Sort order: "relevance", "hot", "top", "new", "comments".' },
    { name: "subreddit", type: "string", description: "Restrict search to a specific subreddit (1-100 characters)." },
  ],
  examples: genExamples("POST", "/data/reddit/search", {
    query: "web scraping python best practices",
    limit: 10,
    sort: "relevance",
    subreddit: "python",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 2.73,
      query: "web scraping python best practices",
      subreddit: "python",
      sort: "relevance",
      count: 10,
      results: [
        {
          id: "8h9i0j1",
          title: "What are the best practices for web scraping in Python in 2026?",
          author: "curious_dev",
          subreddit: "python",
          score: 567,
          upvote_ratio: 0.93,
          num_comments: 89,
          url: "https://www.reddit.com/r/python/comments/8h9i0j1/best_practices_scraping/",
          permalink: "/r/python/comments/8h9i0j1/best_practices_scraping/",
          selftext: "I'm building a scraping pipeline and want to know the current best practices...",
          created: "2026-03-25T09:00:00Z",
          is_video: false,
          is_self: true,
          over_18: false,
          stickied: false,
          flair: "Discussion",
          awards: 1,
        },
      ],
    },
    null,
    2
  ),
  credits: 2,
};

const REDDIT_USER: EndpointDef = {
  id: "reddit-user",
  title: "Reddit User",
  method: "POST",
  path: "/data/reddit/user",
  description:
    "Get a Reddit user's profile including karma breakdown, account age, gold status, verification, and employee status.",
  badge: "new",
  params: [
    { name: "username", type: "string", required: true, description: "Reddit username (e.g. 'spez' or 'u/spez'). 1-100 characters." },
  ],
  examples: genExamples("POST", "/data/reddit/user", {
    username: "spez",
  }),
  response: JSON.stringify(
    {
      success: true,
      time_taken: 1.32,
      user: {
        name: "spez",
        display_name: "spez",
        description: "CEO, Reddit",
        total_karma: 1250000,
        link_karma: 450000,
        comment_karma: 800000,
        created: "2005-06-06T00:00:00Z",
        icon: "https://styles.redditmedia.com/t5_6/spez_avatar.png",
        is_gold: true,
        verified: true,
        has_verified_email: true,
        is_employee: true,
        url: "https://www.reddit.com/user/spez/",
      },
    },
    null,
    2
  ),
  credits: 1,
};

// ═══════════════════════════════════════════════════════════════════
// ALL SECTIONS — ordered array of all doc sections
// ═══════════════════════════════════════════════════════════════════

export const ALL_SECTIONS: DocSection[] = [
  // Getting Started (prose)
  PROSE_INTRODUCTION,
  PROSE_AUTHENTICATION,
  PROSE_QUICK_START,

  // SDKs — Python SDK (prose)
  PROSE_SDK_INSTALLATION,
  PROSE_SDK_AUTHENTICATION,
  PROSE_SDK_SCRAPE,
  PROSE_SDK_CRAWL,
  PROSE_SDK_SEARCH,
  PROSE_SDK_MAP,
  PROSE_SDK_BATCH_SCRAPE,
  PROSE_SDK_ERROR_HANDLING,
  PROSE_SDK_CONFIGURATION,

  // Scraping (endpoints)
  { id: "scrape", title: "Scrape", type: "endpoint", endpoint: SCRAPE },
  { id: "crawl", title: "Crawl", type: "endpoint", endpoint: CRAWL },
  { id: "search", title: "Search", type: "endpoint", endpoint: SEARCH },
  { id: "map", title: "Map", type: "endpoint", endpoint: MAP },
  { id: "extract", title: "Extract", type: "endpoint", endpoint: EXTRACT },

  // Google Data APIs (endpoints)
  { id: "google-search", title: "Google Search", type: "endpoint", endpoint: GOOGLE_SEARCH },
  { id: "google-maps", title: "Google Maps", type: "endpoint", endpoint: GOOGLE_MAPS },
  { id: "google-news", title: "Google News", type: "endpoint", endpoint: GOOGLE_NEWS },
  { id: "google-finance", title: "Google Finance", type: "endpoint", endpoint: GOOGLE_FINANCE },

  // YouTube Data APIs (endpoints)
  { id: "youtube-channel", title: "YouTube Channel", type: "endpoint", endpoint: YOUTUBE_CHANNEL },
  { id: "youtube-videos", title: "YouTube Videos", type: "endpoint", endpoint: YOUTUBE_VIDEOS },
  { id: "youtube-search", title: "YouTube Search", type: "endpoint", endpoint: YOUTUBE_SEARCH },
  { id: "youtube-video", title: "YouTube Video Detail", type: "endpoint", endpoint: YOUTUBE_VIDEO },
  { id: "youtube-comments", title: "YouTube Comments", type: "endpoint", endpoint: YOUTUBE_COMMENTS },

  // Twitter Data APIs (endpoints)
  { id: "twitter-profile", title: "Twitter Profile", type: "endpoint", endpoint: TWITTER_PROFILE },
  { id: "twitter-tweets", title: "Twitter Tweets", type: "endpoint", endpoint: TWITTER_TWEETS },
  { id: "twitter-tweet", title: "Twitter Tweet Detail", type: "endpoint", endpoint: TWITTER_TWEET },
  { id: "twitter-search", title: "Twitter Search", type: "endpoint", endpoint: TWITTER_SEARCH },

  // Reddit Data APIs (endpoints)
  { id: "reddit-subreddit", title: "Reddit Subreddit", type: "endpoint", endpoint: REDDIT_SUBREDDIT },
  { id: "reddit-posts", title: "Reddit Posts", type: "endpoint", endpoint: REDDIT_POSTS },
  { id: "reddit-search", title: "Reddit Search", type: "endpoint", endpoint: REDDIT_SEARCH },
  { id: "reddit-user", title: "Reddit User", type: "endpoint", endpoint: REDDIT_USER },

  // Reference (prose)
  PROSE_RATE_LIMITS,
  PROSE_ERROR_CODES,
  PROSE_WEBHOOKS,
  PROSE_PLANS_CREDITS,
];
