import { cookies } from "next/headers"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { CompletionNotifications } from "@/components/dashboard/completion-notifications"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies()
  const initialCollapsed = store.get("datablue_sidebar_collapsed")?.value === "1"
  return (
    <>
      <CompletionNotifications />
      <DashboardShell initialCollapsed={initialCollapsed}>{children}</DashboardShell>
    </>
  )
}
