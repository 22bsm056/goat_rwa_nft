"use client"

import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { AdminRouteGuard } from "@/components/admin-route-guard"
import { Shield, Bell, Activity } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminRouteGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset style={{ background: "#0a0f1e" }}>
          {/* Admin dark header with purple accent */}
          <header
            className="flex h-14 items-center justify-between gap-2 px-4 md:px-6 sticky top-0 z-30"
            style={{
              background: "rgba(8,13,28,0.85)",
              backdropFilter: "blur(12px)",
              borderBottom: "1px solid rgba(168,85,247,0.12)",
            }}
          >
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-2 text-slate-400 hover:text-white transition-colors" />
              <Separator orientation="vertical" className="mr-2 h-4" style={{ background: "rgba(255,255,255,0.08)" }} />
              <div className="flex items-center gap-2">
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-md"
                  style={{ background: "rgba(168,85,247,0.15)" }}
                >
                  <Shield className="h-3.5 w-3.5" style={{ color: "#a855f7" }} />
                </div>
                <span className="text-sm font-semibold text-white">管理者パネル</span>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(168,85,247,0.15)", color: "#a855f7" }}
                >
                  Admin Access
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px]"
                style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}
              >
                <Activity className="h-3 w-3 text-emerald-400" />
                <span className="font-semibold text-emerald-400">システム正常</span>
              </div>
              <button className="relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/5">
                <Bell className="h-4 w-4 text-slate-400 hover:text-white" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: "#ef4444" }} />
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </AdminRouteGuard>
  )
}
