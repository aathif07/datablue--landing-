/* ════════════════════════════════════════════════════════════════
   Shared data + types for the SERP landing sections.
   No JSX in here — pure data.
   ════════════════════════════════════════════════════════════════ */

export type SampleResp = { rt: string; json: Record<string, unknown> }

export const SAMPLES: Record<string, SampleResp> = {
  "best running shoes 2026": {
    rt: "1.21s",
    json: {
      query: "best running shoes 2026",
      engine: "google",
      location: "United States",
      device: "desktop",
      organic_results: [
        {
          position: 1,
          title: "The 12 Best Running Shoes of 2026, Tested",
          link: "https://runnersworld.com/shoes",
          domain: "runnersworld.com",
          snippet: "Our editors tested 60+ pairs across 4 months of road and trail running.",
        },
        {
          position: 2,
          title: "Best Running Shoes 2026 — Wirecutter",
          link: "https://nytimes.com/wirecutter/reviews",
          domain: "nytimes.com",
          snippet: "After 200 miles of testing, here are the picks that held up.",
        },
      ],
      shopping_results: [
        { title: "Nike Pegasus 41", price: "$140", rating: 4.7 },
        { title: "Brooks Ghost 16", price: "$150", rating: 4.6 },
      ],
      people_also_ask: [
        "Which brand is best for flat feet?",
        "Are carbon plates worth it?",
        "How long do running shoes last?",
      ],
      related_searches: [
        "best running shoes for flat feet",
        "best trail running shoes 2026",
        "cushioned running shoes",
      ],
      featured_snippet: { type: "list", title: "Top picks for 2026", source: "runnersworld.com" },
    },
  },
  "how to get a US visa from India": {
    rt: "0.98s",
    json: {
      query: "how to get a US visa from India",
      engine: "google",
      location: "India",
      device: "desktop",
      featured_snippet: {
        type: "steps",
        title: "Steps to apply for a US visa from India",
        source: "travel.state.gov",
      },
      organic_results: [
        {
          position: 1,
          title: "Apply for a Nonimmigrant Visa — U.S. Embassy",
          link: "https://in.usembassy.gov/visas",
          domain: "usembassy.gov",
          snippet: "Step-by-step instructions for the DS-160 form, fee payment, and visa interview.",
        },
        {
          position: 2,
          title: "US Visa from India: Complete Guide",
          link: "https://visaguide.world/in",
          domain: "visaguide.world",
          snippet: "Required documents, fees, and biometric appointment booking.",
        },
      ],
      people_also_ask: [
        "How long does a US visa take from India?",
        "What is the US visa fee in INR?",
        "Which US visa is easiest to get?",
      ],
    },
  },
  "coffee shops near Madurai": {
    rt: "1.04s",
    json: {
      query: "coffee shops near Madurai",
      engine: "google",
      location: "Madurai, IN",
      device: "mobile",
      local_pack: [
        { position: 1, name: "Coffee Day, Anna Nagar", rating: 4.4, reviews: 912, address: "K.K. Nagar, Madurai" },
        { position: 2, name: "Sky High Cafe", rating: 4.6, reviews: 540, address: "Goripalayam, Madurai" },
        { position: 3, name: "Brewlogy", rating: 4.7, reviews: 312, address: "Bypass Rd, Madurai" },
      ],
      organic_results: [
        {
          position: 1,
          title: "15 Best Coffee Shops in Madurai",
          link: "https://tripadvisor.in/madurai-coffee",
          domain: "tripadvisor.in",
        },
      ],
    },
  },
  "claude vs gpt-4": {
    rt: "1.11s",
    json: {
      query: "claude vs gpt-4",
      engine: "google",
      location: "United States",
      device: "desktop",
      knowledge_panel: {
        title: "Claude vs GPT-4 — comparison",
        fields: { maker_a: "Anthropic", maker_b: "OpenAI", released_a: "2023", released_b: "2023" },
      },
      organic_results: [
        {
          position: 1,
          title: "Claude vs GPT-4: which is better in 2026?",
          link: "https://anthropic.com/blog",
          domain: "anthropic.com",
        },
        {
          position: 2,
          title: "GPT-4 vs Claude — benchmark deep dive",
          link: "https://artificialintelligence-news.com",
          domain: "ai-news.com",
        },
      ],
      related_searches: ["claude 4.5 vs gpt-5", "claude pricing", "gpt-4 turbo vs claude"],
    },
  },
}

export const EXAMPLES = [
  { q: "best running shoes 2026", tag: "commercial" },
  { q: "how to get a US visa from India", tag: "PAA + snippet" },
  { q: "coffee shops near Madurai", tag: "local pack" },
  { q: "claude vs gpt-4", tag: "knowledge panel" },
]

/* ── SDK code samples + install commands ── */

export const SDK_CODE: Record<string, string> = {
  python: `<span class="k">import</span> datablue

client = datablue.<span class="b">Client</span>(api_key=<span class="s">"your-key"</span>)

<span class="c"># Basic Google SERP query</span>
result = client.<span class="b">serp</span>(
    query=<span class="s">"google serp api"</span>,
    location=<span class="s">"New York, NY"</span>,
    device=<span class="s">"desktop"</span>
)
<span class="k">for</span> r <span class="k">in</span> result.organic_results:
    <span class="b">print</span>(r.position, r.title, r.link)

<span class="c"># AI extraction directly from the SERP</span>
summary = client.<span class="b">serp_extract</span>(
    query=<span class="s">"best CRM for startups 2026"</span>,
    extract=<span class="s">"top 5 brands and their key differentiators"</span>
)
<span class="b">print</span>(summary)

<span class="c"># Async batch — track 1000 keywords in parallel</span>
<span class="k">async with</span> datablue.<span class="b">AsyncClient</span>() <span class="k">as</span> client:
    keywords = [<span class="s">"keyword 1"</span>, <span class="s">"keyword 2"</span>, ...]
    results = <span class="k">await</span> client.<span class="b">serp_batch</span>(keywords, location=<span class="s">"US"</span>)`,
  node: `<span class="k">const</span> DataBlue = <span class="b">require</span>(<span class="s">'@datablue/sdk'</span>);
<span class="k">const</span> client = <span class="k">new</span> <span class="b">DataBlue</span>({ apiKey: <span class="s">'your-key'</span> });

<span class="k">const</span> serp = <span class="k">await</span> client.<span class="b">serp</span>({
  query:    <span class="s">'google serp api'</span>,
  location: <span class="s">'San Francisco, CA'</span>,
  device:   <span class="s">'mobile'</span>,
});

console.<span class="b">log</span>(serp.organic_results.length, <span class="s">'results'</span>);
console.<span class="b">log</span>(<span class="s">'Featured snippet:'</span>, serp.featured_snippet?.title);

<span class="c">// stream batch with backpressure</span>
<span class="k">for await</span> (<span class="k">const</span> r <span class="k">of</span> client.<span class="b">stream</span>(keywords)) {
  await db.<span class="b">save</span>(r);
}`,
  go: `<span class="k">package</span> main

<span class="k">import</span> (
    <span class="s">"context"</span>
    <span class="s">"fmt"</span>
    <span class="s">"github.com/datablue/datablue-go"</span>
)

<span class="k">func</span> <span class="b">main</span>() {
    client := datablue.<span class="b">NewClient</span>(<span class="s">"your-key"</span>)
    res, err := client.<span class="b">SERP</span>(context.<span class="b">TODO</span>(), &amp;datablue.SERPRequest{
        Query:    <span class="s">"google serp api"</span>,
        Location: <span class="s">"United States"</span>,
        Device:   <span class="s">"desktop"</span>,
    })
    <span class="k">if</span> err != <span class="k">nil</span> { <span class="b">panic</span>(err) }
    <span class="k">for</span> _, r := <span class="k">range</span> res.OrganicResults {
        fmt.<span class="b">Println</span>(r.Position, r.Title)
    }
}`,
  ruby: `<span class="k">require</span> <span class="s">"datablue"</span>

client = DataBlue::<span class="b">Client</span>.new(api_key: <span class="s">"your-key"</span>)

serp = client.<span class="b">serp</span>(
  query:    <span class="s">"google serp api"</span>,
  location: <span class="s">"London, UK"</span>,
  device:   <span class="s">"desktop"</span>
)

serp.organic_results.<span class="b">each</span> <span class="k">do</span> |r|
  <span class="b">puts</span> <span class="s">"#{r.position}. #{r.title}"</span>
<span class="k">end</span>

<span class="c"># People Also Ask</span>
<span class="b">puts</span> serp.people_also_ask.<span class="b">join</span>(<span class="s">", "</span>)`,
  curl: `<span class="b">curl</span> -X POST https://api.datablue.com/serp \\
  -H <span class="s">"Authorization: Bearer YOUR_API_KEY"</span> \\
  -H <span class="s">"Content-Type: application/json"</span> \\
  -d <span class="s">'{
    "query":    "google serp api",
    "engine":   "google",
    "location": "United States",
    "device":   "desktop",
    "hl":       "en",
    "gl":       "us"
  }'</span>`,
}

export const SDK_INSTALL: Record<string, string> = {
  python: "pip install datablue",
  node: "npm install @datablue/sdk",
  go: "go get github.com/datablue/datablue-go",
  ruby: "gem install datablue",
  curl: "# no install required",
}

export const SDK_LANGS: { id: string; label: string }[] = [
  { id: "python", label: "Python" },
  { id: "node", label: "Node.js" },
  { id: "go", label: "Go" },
  { id: "ruby", label: "Ruby" },
  { id: "curl", label: "cURL" },
]

/* ── Live ticker ── */

export type TickerEntry = { id: number; t: string; q: string; loc: string; ms: number; tag: string }

export const TICKER_POOL = [
  { q: "best running shoes 2026", loc: "US", ms: 1180, tag: "organic" },
  { q: "hotels in tokyo", loc: "JP", ms: 980, tag: "local" },
  { q: "openai pricing", loc: "DE", ms: 1320, tag: "snippet" },
  { q: "site:github.com claude", loc: "US", ms: 1050, tag: "organic" },
  { q: "meilleur restaurant paris", loc: "FR", ms: 1290, tag: "local" },
  { q: "chatgpt vs claude 4.5", loc: "US", ms: 1110, tag: "panel" },
  { q: "crm para startups", loc: "ES", ms: 1240, tag: "shopping" },
  { q: "weather seattle today", loc: "US", ms: 870, tag: "snippet" },
  { q: "cafes madurai", loc: "IN", ms: 1040, tag: "local" },
  { q: "buy nike pegasus 41", loc: "GB", ms: 1180, tag: "shopping" },
  { q: "react server components 2026", loc: "US", ms: 920, tag: "organic" },
  { q: "flights LAX to JFK", loc: "US", ms: 1280, tag: "flights" },
]

/* ── FAQ ── */

export const FAQ: [string, string][] = [
  [
    "What exactly does the DataBlue Google SERP API return?",
    "Structured JSON with every SERP feature: organic results, ads, shopping results, knowledge panel, featured snippet, People Also Ask, related searches, local pack, image results, and pagination. Each field is named, typed, and ready to use without parsing.",
  ],
  [
    "How is this different from SerpAPI or DataForSEO?",
    "Three things. First, our credits never expire — yours forever. Second, no multipliers: a Google SERP request costs the same as any other request. Third, every plan ships with AI-ready output and an MCP server, not just enterprise tiers.",
  ],
  [
    "What happens when I hit my credit limit?",
    "Your account pauses automatically — no overage charges, no surprise bills. Upgrade any time to resume, or wait until the next billing cycle if you're on the free tier.",
  ],
  [
    "Do you charge for failed requests?",
    "Never. Only successful Google SERP responses consume credits. Network timeouts, blocks, and CAPTCHA failures are retried for free until they succeed.",
  ],
  [
    "Can I target specific countries, cities, and languages?",
    "Yes. Pass any Google domain (google.co.in, google.de, etc.), any location string down to the city level, any interface language, and choose mobile, desktop, or tablet.",
  ],
  [
    "Is the Google SERP data real-time?",
    "Yes. Every request hits Google live by default. We don't serve cached results unless you explicitly opt in for cost savings on high-volume historical queries.",
  ],
  [
    "Do you support Google Maps and local pack results?",
    "Yes. The same endpoint returns local pack results when present in the SERP, and a dedicated Google Maps endpoint returns full local business listings — same 1-credit cost.",
  ],
  [
    "Is my query data private?",
    "We never store or log the content of SERP responses. Only request metadata (query string, timestamp, location) is kept for billing. SOC 2 Type II compliance is in progress for Q2 2026.",
  ],
  [
    "Can I cancel anytime?",
    "Yes, instantly from your dashboard. No contracts, no cancellation fees. Any remaining credits stay active for 30 days after cancellation.",
  ],
  [
    "What's your refund policy?",
    "7-day full refund, no questions asked. After that, we work with you on prorated refunds for unused credits.",
  ],
]

/* ── Compare modal ── */

export const COMPARE_FEATURES = [
  "Organic search results",
  "Ads & shopping results",
  "Knowledge panel & featured snippets",
  "People Also Ask",
  "Local pack / Maps results",
  "Image search",
]

export const PROVIDERS = [
  "SerpAPI",
  "DataForSEO",
  "Scrapingdog",
  "ScraperAPI",
  "Bright Data SERP",
  "Oxylabs",
  "ValueSERP",
  "Other",
  "None yet",
]

export const PROVIDER_PRICES: Record<string, number> = {
  SerpAPI: 249,
  DataForSEO: 210,
  Scrapingdog: 180,
  ScraperAPI: 299,
  "Bright Data SERP": 350,
  Oxylabs: 320,
  ValueSERP: 190,
  Other: 250,
  "None yet": 250,
}

/* ── World map ── */

export const CONTINENT_BLOBS: [number, number, number, number][] = [
  // North America
  [-100, 52, 30, 16], [-95, 38, 18, 12], [-110, 60, 22, 10], [-78, 45, 10, 10], [-85, 28, 12, 8],
  [-90, 16, 8, 5], [-82, 10, 6, 4],
  // South America
  [-60, -10, 14, 14], [-58, -25, 12, 12], [-65, -38, 8, 12], [-70, 0, 8, 8],
  // Europe
  [12, 50, 16, 8], [22, 60, 14, 6], [3, 47, 5, 5], [-3, 53, 4, 4],
  // Africa
  [18, 8, 18, 12], [22, -8, 16, 14], [25, -22, 14, 12], [10, 30, 14, 8], [33, 25, 8, 6],
  // Asia
  [70, 55, 30, 12], [95, 50, 22, 10], [105, 35, 18, 10], [80, 25, 14, 10],
  [55, 35, 12, 8], [45, 25, 8, 8], [105, 15, 8, 8], [120, 5, 8, 6],
  [115, -3, 8, 4], [125, 0, 5, 3],
  // Australia
  [135, -25, 14, 8], [145, -33, 6, 4],
  // Greenland
  [-40, 72, 12, 8],
  // Japan
  [138, 36, 4, 6],
]

export const PINS: { x: number; y: number; label: string; labelLeft?: string; labelTop?: string }[] = [
  { x: 168.3, y: 103.3, label: "New York", labelLeft: "28%", labelTop: "34%" },
  { x: 298.5, y: 89.2, label: "London", labelLeft: "50%", labelTop: "30%" },
  { x: 322.0, y: 86.7, label: "Berlin" },
  { x: 431.7, y: 134.2, label: "Madurai", labelLeft: "72%", labelTop: "45%" },
  { x: 532.3, y: 90.8, label: "Tokyo", labelLeft: "88.5%", labelTop: "30%" },
  { x: 225.0, y: 189.0, label: "São Paulo", labelLeft: "37.5%", labelTop: "63%" },
  { x: 551.7, y: 209.3, label: "Sydney", labelLeft: "91.5%", labelTop: "69%" },
]

/* ── JSON colorizer for the streaming demo response ── */

export function colorizeJSON(obj: unknown) {
  const s = JSON.stringify(obj, null, 2)
  return s
    .replace(/("(?:[^"\\]|\\.)*")(\s*:)/g, '<span class="key">$1</span>$2')
    .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="str">$1</span>')
    .replace(/:\s*(-?\d+(?:\.\d+)?)/g, ': <span class="num">$1</span>')
    .replace(/:\s*(true|false|null)/g, ': <span class="num">$1</span>')
}
