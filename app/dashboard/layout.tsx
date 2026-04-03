"use client"

import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { Activity, Bell } from "lucide-react"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset style={{ background: "#0a0f1e" }}>
        {/* Premium dark header */}
        <header
          className="flex h-14 items-center justify-between gap-2 px-4 md:px-6 sticky top-0 z-30"
          style={{ background: "rgba(8,13,28,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-2 text-slate-400 hover:text-white transition-colors" />
            <Separator orientation="vertical" className="mr-2 h-4" style={{ background: "rgba(255,255,255,0.08)" }} />
            <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
              <span className="text-white">投資家ダッシュボード</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-500">マイポートフォリオ</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px]"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}
            >
              <Activity className="h-3 w-3 text-emerald-400" />
              <span className="font-semibold text-emerald-400">Live</span>
            </div>
            {/* Notification bell */}
            <button
              className="relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/5"
            >
              <Bell className="h-4 w-4 text-slate-400 hover:text-white" />
              <span
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                style={{ background: "#f59e0b" }}
              />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
