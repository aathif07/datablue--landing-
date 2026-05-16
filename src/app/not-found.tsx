import Link from "next/link"
import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"

export const dynamic = "force-dynamic"

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="font-[family-name:var(--font-dot)] text-6xl text-foreground">404</h1>
        <p className="mt-4 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link 
          href="/" 
          className="mt-8 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background hover:opacity-90"
        >
          Back to safety
        </Link>
      </main>
      <SerpFooter />
    </>
  )
}
