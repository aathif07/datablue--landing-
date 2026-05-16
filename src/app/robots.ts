import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://datablue.dev/sitemap.xml",
    host: "https://datablue.dev",
  }
}
