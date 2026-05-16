import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function isTokenValid(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const path = request.nextUrl.pathname;
  const rawToken = request.cookies.get("wh_token")?.value;
  const role = request.cookies.get("wh_role")?.value;
  const token = rawToken && isTokenValid(rawToken) ? rawToken : null;

  // docs.datablue.dev — only serve /docs, redirect everything else
  if (host.startsWith("docs.")) {
    if (path !== "/docs" && !path.startsWith("/docs/") && !path.startsWith("/_next/") && !path.startsWith("/api/") && path !== "/favicon.ico") {
      return NextResponse.redirect(new URL("/docs", request.url));
    }
    return NextResponse.next();
  }

  // datablue.dev (public landing) — redirect app pages to app.datablue.dev
  // Skip redirect on localhost for local development
  if (!host.startsWith("app.") && !host.startsWith("localhost")) {
    if (path === "/login" || path === "/overview" || path === "/scraping" || path.startsWith("/dashboard") || path.startsWith("/admin") || path.startsWith("/billing") || path.startsWith("/keys") || path.startsWith("/settings") || path.startsWith("/scraper-pool") || path.startsWith("/jobs")) {
      return NextResponse.redirect(new URL(`https://app.datablue.dev${path}${request.nextUrl.search}`, request.url));
    }
    return NextResponse.next();
  }

  // Below is only for app.datablue.dev

  // Admin routes: require auth + admin role
  if (path.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Root → overview if logged in, show landing if not
  if (path === "/") {
    if (token) {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return NextResponse.next();
  }

  // Already logged in → redirect away from login
  if (path === "/login" && token) {
    return NextResponse.redirect(new URL("/overview", request.url));
  }

  // Protect authenticated pages (skip on localhost for dev)
  if ((path.startsWith("/overview") || path.startsWith("/scraping") || path.startsWith("/dashboard") || path.startsWith("/billing") || path.startsWith("/keys") || path.startsWith("/settings") || path.startsWith("/scraper-pool") || path.startsWith("/jobs")) && !token && !host.startsWith("localhost")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*", "/overview/:path*", "/scraping/:path*", "/billing/:path*", "/keys/:path*", "/settings/:path*", "/scraper-pool/:path*", "/jobs/:path*", "/admin/:path*"],
};
