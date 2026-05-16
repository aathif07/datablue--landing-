import { Navbar } from "@/components/layout/navbar"
import { SerpFooter } from "@/components/sections/serp/serp-footer"

export const metadata = {
  title: "Privacy Policy",
  description: "DataBlue Privacy Policy.",
}

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-[800px] px-6 pt-32 pb-24">
        <h1 className="font-[family-name:var(--font-dot)] text-4xl mb-6">Privacy Policy</h1>
        <p className="text-muted-foreground">
          This policy is being drafted. Email{" "}
          <a className="text-foreground underline" href="mailto:legal@datablue.dev">
            legal@datablue.dev
          </a>{" "}
          for the latest version.
        </p>
      </main>
      <SerpFooter />
    </>
  )
}
