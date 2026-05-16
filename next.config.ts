import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  output: "standalone",
  experimental: {
    proxyTimeout: 120_000,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.API_BACKEND_URL || "http://datablue-datablue-api-1:8000"}/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/compare/serpapi",
        destination: "/compare/datablue-vs-serpapi",
        permanent: true,
      },
      {
        source: "/compare/dataforseo",
        destination: "/compare/datablue-vs-dataforseo",
        permanent: true,
      },
      {
        source: "/compare/scraperapi",
        destination: "/compare/datablue-vs-scraperapi",
        permanent: true,
      },
      {
        source: "/compare/bright-data",
        destination: "/compare/datablue-vs-bright-data-serp",
        permanent: true,
      },
      {
        source: "/compare/valueserp",
        destination: "/compare/datablue-vs-valueserp",
        permanent: true,
      },
      {
        source: "/compare/oxylabs",
        destination: "/compare/datablue-vs-oxylabs",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
