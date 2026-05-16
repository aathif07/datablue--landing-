export type Provider = "google" | "youtube" | "twitter" | "reddit" | "instagram" | "telegram"

export type ApiField = {
  key: string
  label: string
  type: "text" | "number" | "select"
  required?: boolean
  placeholder?: string
  helper?: string
  defaultValue?: string
  options?: { label: string; value: string }[]
  group?: string
  max?: number
  min?: number
}

export type ApiSpec = {
  provider: Provider
  slug: string
  name: string
  description: string
  endpointPath: string
  creditCost: number
  docsHref: string
  timeoutMs?: number
  fields: ApiField[]
}

const COMMON_LIMIT_20 = (max?: number): ApiField => ({
  key: "limit",
  label: max ? `Limit (max ${max})` : "Limit",
  type: "number",
  placeholder: "20",
  group: "Parameters",
  ...(max ? { max } : {}),
  min: 1,
})

const GOOGLE_DOMAIN_OPTIONS: ApiField["options"] = [
  { label: "Auto match selected country", value: "" },
  { label: "Saudi Arabia - google.com.sa", value: "www.google.com.sa" },
  { label: "United States - google.com", value: "www.google.com" },
  { label: "India - google.co.in", value: "www.google.co.in" },
  { label: "United Kingdom - google.co.uk", value: "www.google.co.uk" },
  { label: "UAE - google.ae", value: "www.google.ae" },
  { label: "Canada - google.ca", value: "www.google.ca" },
  { label: "Australia - google.com.au", value: "www.google.com.au" },
  { label: "Germany - google.de", value: "www.google.de" },
  { label: "France - google.fr", value: "www.google.fr" },
  { label: "Italy - google.it", value: "www.google.it" },
  { label: "Spain - google.es", value: "www.google.es" },
  { label: "Brazil - google.com.br", value: "www.google.com.br" },
  { label: "Mexico - google.com.mx", value: "www.google.com.mx" },
  { label: "Japan - google.co.jp", value: "www.google.co.jp" },
  { label: "Netherlands - google.nl", value: "www.google.nl" },
]

const GOOGLE_COUNTRY_OPTIONS: ApiField["options"] = [
  { label: "Saudi Arabia (sa)", value: "sa" },
  { label: "United States (us)", value: "us" },
  { label: "India (in)", value: "in" },
  { label: "United Kingdom (uk)", value: "uk" },
  { label: "United Arab Emirates (ae)", value: "ae" },
  { label: "Canada (ca)", value: "ca" },
  { label: "Australia (au)", value: "au" },
  { label: "Germany (de)", value: "de" },
  { label: "France (fr)", value: "fr" },
  { label: "Italy (it)", value: "it" },
  { label: "Spain (es)", value: "es" },
  { label: "Brazil (br)", value: "br" },
  { label: "Mexico (mx)", value: "mx" },
  { label: "Japan (jp)", value: "jp" },
  { label: "Netherlands (nl)", value: "nl" },
]

const GOOGLE_LANGUAGE_OPTIONS: ApiField["options"] = [
  { label: "English (en)", value: "en" },
  { label: "Arabic (ar)", value: "ar" },
  { label: "Hindi (hi)", value: "hi" },
  { label: "French (fr)", value: "fr" },
  { label: "German (de)", value: "de" },
  { label: "Spanish (es)", value: "es" },
  { label: "Italian (it)", value: "it" },
  { label: "Portuguese (pt)", value: "pt" },
  { label: "Japanese (ja)", value: "ja" },
  { label: "Dutch (nl)", value: "nl" },
]

const PLATFORM_OPTIONS: ApiField["options"] = [
  { label: "Desktop", value: "desktop" },
  { label: "Mobile", value: "mobile" },
]

export const APIS: ApiSpec[] = [
  // ── Google ──
  {
    provider: "google",
    slug: "search",
    name: "Google Search",
    description: "Organic + paid results JSON",
    endpointPath: "/api/v1/data/google/search",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/google/search",
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "best laptops 2026", group: "Parameters" },
      { key: "num_results", label: "Results", type: "number", placeholder: "10", group: "Parameters", min: 1 },
      { key: "language", label: "Language", type: "text", placeholder: "en", group: "Parameters" },
      { key: "country", label: "Country", type: "text", placeholder: "us", group: "Parameters" },
    ],
  },
  {
    provider: "google",
    slug: "google-search-v2",
    name: "Google Search V2",
    description: "Secondary real Google render with domain, page, uule and platform controls",
    endpointPath: "/api/v1/data/google/google-search-v2",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/google/google-search-v2",
    timeoutMs: 180000,
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "online shoe stores", group: "Search" },
      { key: "num_results", label: "Results per page", type: "number", defaultValue: "10", placeholder: "10", helper: "Google num parameter per rendered page.", group: "Search", min: 1, max: 100 },
      { key: "page", label: "Start page", type: "number", defaultValue: "1", placeholder: "1", group: "Pagination", min: 1, max: 10 },
      { key: "pages", label: "Pages to fetch", type: "number", defaultValue: "1", placeholder: "3", helper: "Example: 3 pages = page 1, 2 and 3.", group: "Pagination", min: 1, max: 5 },
      { key: "domain", label: "Google domain", type: "select", defaultValue: "", options: GOOGLE_DOMAIN_OPTIONS, helper: "Auto keeps domain matched to the selected country.", group: "Targeting" },
      { key: "country", label: "Country", type: "select", defaultValue: "sa", options: GOOGLE_COUNTRY_OPTIONS, helper: "Proxy country + Google gl parameter.", group: "Targeting" },
      { key: "language", label: "Language", type: "select", defaultValue: "en", options: GOOGLE_LANGUAGE_OPTIONS, helper: "Google hl parameter and browser Accept-Language.", group: "Targeting" },
      { key: "platform", label: "Platform", type: "select", defaultValue: "desktop", options: PLATFORM_OPTIONS, helper: "Changes browser user-agent and viewport.", group: "Targeting" },
      { key: "uule", label: "UULE", type: "text", placeholder: "optional encoded location", group: "Advanced" },
    ],
  },
  {
    provider: "google",
    slug: "maps",
    name: "Google Maps",
    description: "Place details and listings",
    endpointPath: "/api/v1/data/google/maps",
    creditCost: 3,
    docsHref: "https://docs.datablue.dev/data/google/maps",
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "restaurants in bangalore", group: "Parameters" },
      { key: "num_results", label: "Results", type: "number", placeholder: "20", group: "Parameters", min: 1 },
      { key: "language", label: "Language", type: "text", placeholder: "en", group: "Parameters" },
    ],
  },
  {
    provider: "google",
    slug: "news",
    name: "Google News",
    description: "Top news stories",
    endpointPath: "/api/v1/data/google/news",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/google/news",
    fields: [
      { key: "query", label: "News Query", type: "text", required: true, placeholder: "artificial intelligence", group: "Parameters" },
      { key: "num_results", label: "Results", type: "number", placeholder: "10", group: "Parameters", min: 1 },
      { key: "language", label: "Language", type: "text", placeholder: "en", group: "Parameters" },
    ],
  },
  {
    provider: "google",
    slug: "finance",
    name: "Google Finance",
    description: "Ticker quotes and charts",
    endpointPath: "/api/v1/data/google/finance",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/google/finance",
    fields: [
      { key: "query", label: "Ticker (empty=market overview)", type: "text", placeholder: "AAPL", group: "Parameters" },
    ],
  },

  // ── YouTube ──
  {
    provider: "youtube",
    slug: "channel",
    name: "YouTube Channel",
    description: "Channel metadata",
    endpointPath: "/api/v1/data/youtube/channel",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/youtube/channel",
    fields: [
      { key: "identifier", label: "Channel (@handle or ID)", type: "text", required: true, placeholder: "@mkbhd", group: "Parameters" },
    ],
  },
  {
    provider: "youtube",
    slug: "videos",
    name: "YouTube Videos",
    description: "Video list for channel",
    endpointPath: "/api/v1/data/youtube/videos",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/youtube/videos",
    fields: [
      { key: "identifier", label: "Channel (@handle or ID)", type: "text", required: true, placeholder: "@mkbhd", group: "Parameters" },
      COMMON_LIMIT_20(),
    ],
  },
  {
    provider: "youtube",
    slug: "search",
    name: "YouTube Search",
    description: "Search results",
    endpointPath: "/api/v1/data/youtube/search",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/youtube/search",
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "machine learning tutorial", group: "Parameters" },
      COMMON_LIMIT_20(),
    ],
  },
  {
    provider: "youtube",
    slug: "video",
    name: "YouTube Video",
    description: "Single video metadata",
    endpointPath: "/api/v1/data/youtube/video",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/youtube/video",
    fields: [
      { key: "video_id", label: "Video ID", type: "text", required: true, placeholder: "dQw4w9WgXcQ", group: "Parameters" },
    ],
  },
  {
    provider: "youtube",
    slug: "comments",
    name: "YouTube Comments",
    description: "Comment thread",
    endpointPath: "/api/v1/data/youtube/comments",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/youtube/comments",
    fields: [
      { key: "video_id", label: "Video ID", type: "text", required: true, placeholder: "dQw4w9WgXcQ", group: "Parameters" },
      COMMON_LIMIT_20(),
    ],
  },

  // ── Twitter ──
  {
    provider: "twitter",
    slug: "profile",
    name: "Twitter Profile",
    description: "Profile metadata",
    endpointPath: "/api/v1/data/twitter/profile",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/twitter/profile",
    fields: [
      { key: "username", label: "Username (without @)", type: "text", required: true, placeholder: "elonmusk", group: "Parameters" },
    ],
  },
  {
    provider: "twitter",
    slug: "tweets",
    name: "Twitter Tweets",
    description: "Recent tweets",
    endpointPath: "/api/v1/data/twitter/tweets",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/twitter/tweets",
    fields: [
      { key: "username", label: "Username (without @)", type: "text", required: true, placeholder: "elonmusk", group: "Parameters" },
      COMMON_LIMIT_20(),
    ],
  },
  {
    provider: "twitter",
    slug: "tweet",
    name: "Twitter Tweet",
    description: "Single tweet",
    endpointPath: "/api/v1/data/twitter/tweet",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/twitter/tweet",
    fields: [
      { key: "tweet_id", label: "Tweet ID", type: "text", required: true, placeholder: "1585841080431321088", group: "Parameters" },
    ],
  },
  {
    provider: "twitter",
    slug: "search",
    name: "Twitter Search",
    description: "Search results",
    endpointPath: "/api/v1/data/twitter/search",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/twitter/search",
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "bitcoin", group: "Parameters" },
      COMMON_LIMIT_20(),
      { key: "enrich", label: "Enrich (full metrics)", type: "text", placeholder: "true", group: "Parameters" },
    ],
  },

  // ── Reddit ──
  {
    provider: "reddit",
    slug: "subreddit",
    name: "Reddit Subreddit",
    description: "Subreddit metadata",
    endpointPath: "/api/v1/data/reddit/subreddit",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/reddit/subreddit",
    fields: [
      { key: "name", label: "Subreddit Name", type: "text", required: true, placeholder: "python", group: "Parameters" },
    ],
  },
  {
    provider: "reddit",
    slug: "posts",
    name: "Reddit Posts",
    description: "Posts for subreddit",
    endpointPath: "/api/v1/data/reddit/posts",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/reddit/posts",
    fields: [
      { key: "subreddit", label: "Subreddit", type: "text", required: true, placeholder: "technology", group: "Parameters" },
      { key: "sort", label: "Sort (hot/new/top/rising)", type: "text", placeholder: "hot", group: "Parameters" },
      COMMON_LIMIT_20(),
      { key: "time_filter", label: "Time (hour/day/week/month/year/all)", type: "text", placeholder: "day", group: "Parameters" },
    ],
  },
  {
    provider: "reddit",
    slug: "search",
    name: "Reddit Search",
    description: "Search results",
    endpointPath: "/api/v1/data/reddit/search",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/reddit/search",
    fields: [
      { key: "query", label: "Search Query", type: "text", required: true, placeholder: "machine learning", group: "Parameters" },
      COMMON_LIMIT_20(),
      { key: "sort", label: "Sort (relevance/hot/top/new)", type: "text", placeholder: "relevance", group: "Parameters" },
      { key: "subreddit", label: "Restrict to Subreddit", type: "text", placeholder: "none", group: "Parameters" },
    ],
  },
  {
    provider: "reddit",
    slug: "user",
    name: "Reddit User",
    description: "User profile",
    endpointPath: "/api/v1/data/reddit/user",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/reddit/user",
    fields: [
      { key: "username", label: "Username", type: "text", required: true, placeholder: "spez", group: "Parameters" },
    ],
  },

  // ── Instagram ──
  {
    provider: "instagram",
    slug: "profile",
    name: "Instagram Profile",
    description: "Profile metadata",
    endpointPath: "/api/v1/data/instagram/profile",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/instagram/profile",
    fields: [
      { key: "username", label: "Username (without @)", type: "text", required: true, placeholder: "natgeo", group: "Parameters" },
    ],
  },
  {
    provider: "instagram",
    slug: "search",
    name: "Instagram User Search",
    description: "Search profiles",
    endpointPath: "/api/v1/data/instagram/search",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/instagram/search",
    fields: [
      { key: "query", label: "Search keyword", type: "text", required: true, placeholder: "shaikh", group: "Parameters" },
      COMMON_LIMIT_20(50),
    ],
  },
  {
    provider: "instagram",
    slug: "hashtag-search",
    name: "Instagram Hashtag Search",
    description: "Discover hashtags",
    endpointPath: "/api/v1/data/instagram/hashtags/search",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/instagram/hashtags/search",
    fields: [
      { key: "query", label: "Hashtag keyword", type: "text", required: true, placeholder: "fitness", group: "Parameters" },
      COMMON_LIMIT_20(50),
    ],
  },
  {
    provider: "instagram",
    slug: "hashtag-posts",
    name: "Instagram Hashtag Posts",
    description: "Posts/reels by hashtag",
    endpointPath: "/api/v1/data/instagram/hashtags/posts",
    creditCost: 3,
    docsHref: "https://docs.datablue.dev/data/instagram/hashtags/posts",
    fields: [
      { key: "hashtag", label: "Hashtag", type: "text", required: true, placeholder: "fitness", group: "Parameters" },
      {
        key: "tab",
        label: "Feed tab",
        type: "select",
        defaultValue: "recent",
        group: "Parameters",
        options: [
          { label: "Recent", value: "recent" },
          { label: "Top", value: "top" },
          { label: "Reels", value: "reels" },
        ],
      },
      COMMON_LIMIT_20(100),
    ],
  },
  {
    provider: "instagram",
    slug: "posts",
    name: "Instagram Posts",
    description: "Recent posts",
    endpointPath: "/api/v1/data/instagram/posts",
    creditCost: 3,
    docsHref: "https://docs.datablue.dev/data/instagram/posts",
    fields: [
      { key: "username", label: "Username (without @)", type: "text", required: true, placeholder: "natgeo", group: "Parameters" },
      COMMON_LIMIT_20(100),
    ],
  },
  {
    provider: "instagram",
    slug: "post",
    name: "Instagram Post",
    description: "Single post",
    endpointPath: "/api/v1/data/instagram/post",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/instagram/post",
    fields: [
      { key: "shortcode", label: "Post Shortcode", type: "text", required: true, placeholder: "DWllQsJCPX_", group: "Parameters" },
    ],
  },
  {
    provider: "instagram",
    slug: "comments",
    name: "Instagram Comments",
    description: "Comments on post",
    endpointPath: "/api/v1/data/instagram/comments",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/instagram/comments",
    fields: [
      { key: "shortcode", label: "Post Shortcode", type: "text", required: true, placeholder: "DWllQsJCPX_", group: "Parameters" },
      COMMON_LIMIT_20(100),
    ],
  },

  // ── Telegram ──
  {
    provider: "telegram",
    slug: "channel",
    name: "Telegram Channel",
    description: "Channel metadata",
    endpointPath: "/api/v1/data/telegram/channel",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/telegram/channel",
    fields: [
      { key: "username", label: "Channel Username", type: "text", required: true, placeholder: "durov", group: "Parameters" },
    ],
  },
  {
    provider: "telegram",
    slug: "messages",
    name: "Telegram Messages",
    description: "Channel messages",
    endpointPath: "/api/v1/data/telegram/messages",
    creditCost: 2,
    docsHref: "https://docs.datablue.dev/data/telegram/messages",
    fields: [
      { key: "username", label: "Channel Username", type: "text", required: true, placeholder: "durov", group: "Parameters" },
      COMMON_LIMIT_20(),
    ],
  },
  {
    provider: "telegram",
    slug: "message",
    name: "Telegram Message",
    description: "Single message",
    endpointPath: "/api/v1/data/telegram/message",
    creditCost: 1,
    docsHref: "https://docs.datablue.dev/data/telegram/message",
    fields: [
      { key: "username", label: "Channel Username", type: "text", required: true, placeholder: "durov", group: "Parameters" },
      { key: "message_id", label: "Message ID", type: "number", required: true, placeholder: "457", group: "Parameters", min: 1 },
    ],
  },
]

export function findApi(provider: string, slug: string): ApiSpec | null {
  return APIS.find((a) => a.provider === provider && a.slug === slug) ?? null
}
