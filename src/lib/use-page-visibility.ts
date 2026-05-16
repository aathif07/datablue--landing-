"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

/**
 * Page visibility settings fetched from admin system settings.
 * Maps page IDs (e.g. "scrapper_pool", "playground") to booleans.
 *
 * Cached in sessionStorage for 5 minutes to avoid repeated API calls
 * on every page navigation.
 */

const CACHE_KEY = "wh_page_visibility";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CachedData {
  pages: Record<string, boolean>;
  ts: number;
}

function getCached(): Record<string, boolean> | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data: CachedData = JSON.parse(raw);
    if (Date.now() - data.ts > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return data.pages;
  } catch {
    return null;
  }
}

function setCache(pages: Record<string, boolean>) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ pages, ts: Date.now() })
    );
  } catch {
    // sessionStorage full or unavailable — ignore
  }
}

/** Invalidate the cache (call after admin updates settings). */
export function invalidatePageVisibility() {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Hook that returns page visibility flags.
 *
 * Usage:
 *   const { isPageVisible, loaded } = usePageVisibility();
 *   if (loaded && !isPageVisible("scrapper_pool")) return <Redirect />;
 */
export function usePageVisibility() {
  const [pages, setPages] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const cached = getCached();
    if (cached) {
      setPages(cached);
      setLoaded(true);
      return;
    }

    api
      .getPageVisibility()
      .then((data) => {
        setPages(data.pages);
        setCache(data.pages);
        setLoaded(true);
      })
      .catch(() => {
        // On error, assume all pages visible
        setLoaded(true);
      });
  }, []);

  /** Check if a page is visible. Unknown pages default to visible. */
  const isPageVisible = (pageId: string): boolean => {
    if (pageId in pages) return pages[pageId];
    return true; // default: visible
  };

  return { pages, isPageVisible, loaded };
}
