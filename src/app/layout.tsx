import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono, Geist } from "next/font/google";
import { ThemeProvider } from "@/components/layout/theme-provider";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const geistSans = localFont({
  src: "../../public/fonts/geist-sans-latin.woff2",
  variable: "--font-geist-sans-fallback",
  display: "swap",
});

const geistMono = localFont({
  src: "../../public/fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono-fallback",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://datablue.dev"),
  title: {
    default: "DataBlue - The Google SERP API for the AI era",
    template: "%s | DataBlue",
  },
  description:
    "Real-time Google SERP results in clean JSON, plus scrape, crawl, map, and extract workflows priced from the live DataBlue plan catalog.",
  keywords: [
    "serp api",
    "google search api",
    "serpapi alternative",
    "ai search agents",
    "rank tracking api",
  ],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "DataBlue",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@databluedev",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        jetbrainsMono.variable,
        geist.variable,
        geistSans.variable,
        geistMono.variable
      )}
    >
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-orange-500/20 selection:text-white">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
