"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Building2, Sun, Vote, FileText, Shield,
  Database, Users, Upload, Wallet, LogOut, ExternalLink,
  Settings, ScrollText, Gavel, ChevronDown, Activity,
  Boxes, Globe, Bell,
} from "lucide-react"
import { WalletConnectButton } from "@/components/wallet-connect-button"
import { useWallet } from "@/lib/wallet-context"
import { cn } from "@/lib/utils"
import { useWalletSession } from "@/hooks/use-wallet-session"
import { useState } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"

const investorNav = [
  { title: "Dashboard",         href: "/dashboard",                icon: LayoutDashboard, badge: null },
  { title: "Marketplace",       href: "/dashboard/marketplace",    icon: Building2,       badge: "2 New" },
  { title: "Transparency",      href: "/dashboard/transparency",   icon: FileText,        badge: null },
  { title: "Governance",        href: "/dashboard/governance",     icon: Vote,            badge: "1 Active" },
]

const adminNav = [
  { title: "Overview",          href: "/admin",                    icon: Shield,   group: "platform" },
  { title: "Properties & NFT",  href: "/admin/properties",         icon: Building2,group: "platform" },
  { title: "New Onboarding",    href: "/admin/properties/new",     icon: Boxes,    group: "platform" },
  { title: "Oracle: Revenue",   href: "/admin/oracle",             icon: Database, group: "oracle",  badge: "3 Pending" },
  { title: "Oracle: Expenses",  href: "/admin/oracle/expenses",    icon: Wallet,   group: "oracle" },
  { title: "Oracle: Documents", href: "/admin/oracle/documents",   icon: Upload,   group: "oracle" },
  { title: "Oracle: Distribution", href: "/admin/oracle/distribution", icon: Globe,group: "oracle" },
  { title: "User Roles",        href: "/admin/users/roles",        icon: Users,    group: "admin" },
  { title: "Governance",        href: "/admin/governance/new",     icon: Gavel,    group: "admin" },
  { title: "Protocol Settings", href: "/admin/settings",           icon: Settings, group: "admin" },
  { title: "Audit Logs",        href: "/admin/logs",               icon: ScrollText, group: "admin" },
]

const adminGroups = [
  { key: "platform", label: "Platform",    color: "#a855f7" },
  { key: "oracle",   label: "Oracle Data", color: "#f59e0b" },
  { key: "admin",    label: "Administration", color: "#ef4444" },
]

function NavItem({ item, isActive }: {
  item: { title: string; href: string; icon: any; badge?: string | null }
  isActive: boolean
}) {
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-150",
        isActive
          ? "text-white font-semibold"
          : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
      )}
      style={isActive ? { background: "rgba(1,113,227,0.15)" } : {}}
    >
      {/* Active left accent */}
      {isActive && (
        <span
          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
          style={{ background: "#0171e3" }}
        />
      )}

      <Icon
        className={cn("h-4 w-4 flex-shrink-0 transition-colors", isActive ? "" : "group-hover:text-slate-200")}
        style={{ color: isActive ? "#0171e3" : undefined }}
      />
      <span className="flex-1 truncate">{item.title}</span>
      {item.badge && (
        <span
          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
          style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

export function AppSidebar() {
  const pathname = usePathname()
  const { address } = useWallet()
  useWalletSession(address ?? undefined)

  const [investorOpen, setInvestorOpen] = useState(true)
  const [adminOpen, setAdminOpen]       = useState(true)

  return (
    <Sidebar className="border-r" style={{ borderColor: "rgba(255,255,255,0.06)", background: "#080d1c" }}>

      {/* ── Logo Header ── */}
      <SidebarHeader style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }} className="px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div
            className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #0171e3, #0055b2)" }}
          >
            <span className="font-display text-base font-black text-white">G</span>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full" style={{ background: "#10b981", border: "2px solid #080d1c" }} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm font-bold text-white">Goat RWA</span>
            <span className="text-[10px] text-slate-500">Protocol v2.0</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-3 flex flex-col gap-1 custom-scrollbar overflow-y-auto">

        {/* Wallet Connect */}
        <div className="px-3 pb-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
          <WalletConnectButton />
        </div>

        {/* ── Investor Section ── */}
        <div className="px-3 pt-3">
          <button
            onClick={() => setInvestorOpen(v => !v)}
            className="flex items-center justify-between w-full px-2 py-1.5 rounded-lg mb-1 group"
          >
            <span className="text-[10px] font-bold tracking-[0.12em] uppercase text-slate-600 group-hover:text-slate-400 transition-colors">
              投資家メニュー
            </span>
            <ChevronDown
              className="h-3 w-3 text-slate-700 group-hover:text-slate-500 transition-all"
              style={{ transform: investorOpen ? "rotate(0deg)" : "rotate(-90deg)" }}
            />
          </button>

          {investorOpen && (
            <div className="flex flex-col gap-0.5 animate-fade-in">
              {investorNav.map(item => (
                <NavItem key={item.href} item={item} isActive={pathname === item.href} />
              ))}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="mx-3 my-2 h-px" style={{ background: "rgba(255,255,255,0.05)" }} />

        {/* ── Admin Section ── */}
        <div className="px-3">
          <button
            onClick={() => setAdminOpen(v => !v)}
            className="flex items-center justify-between w-full px-2 py-1.5 rounded-lg mb-1 group"
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-[0.12em] uppercase text-slate-600 group-hover:text-slate-400 transition-colors">
                管理者メニュー
              </span>
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: "rgba(168,85,247,0.15)", color: "#a855f7" }}
              >
                Admin
              </span>
            </div>
            <ChevronDown
              className="h-3 w-3 text-slate-700 group-hover:text-slate-500 transition-all"
              style={{ transform: adminOpen ? "rotate(0deg)" : "rotate(-90deg)" }}
            />
          </button>

          {adminOpen && (
            <div className="flex flex-col gap-4 animate-fade-in">
              {adminGroups.map(group => {
                const items = adminNav.filter(n => n.group === group.key)
                return (
                  <div key={group.key}>
                    <p
                      className="text-[9px] font-bold uppercase tracking-[0.14em] px-2 mb-1"
                      style={{ color: group.color + "99" }}
                    >
                      {group.label}
                    </p>
                    <div className="flex flex-col gap-0.5">
                      {items.map(item => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                        return (
                          <NavItem
                            key={item.href}
                            item={{ ...item, badge: (item as any).badge ?? null }}
                            isActive={isActive}
                          />
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </SidebarContent>

      {/* ── Footer ── */}
      <SidebarFooter className="p-3 flex flex-col gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        {/* Network status */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.12)" }}
        >
          <Activity className="h-3 w-3 text-emerald-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <span className="status-dot-green w-1.5 h-1.5" />
              <span className="text-[10px] font-semibold text-emerald-400">Polygon Mainnet</span>
            </div>
            <p className="text-[9px] text-slate-600 font-mono-num">Block: 58,293,441</p>
          </div>
        </div>

        {/* Wallet info */}
        <div
          className="flex items-center justify-between rounded-xl p-3"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
              style={{ background: "rgba(1,113,227,0.15)" }}
            >
              <Wallet className="h-4 w-4" style={{ color: "#0171e3" }} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-white truncate font-mono-num">
                {address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "未接続"}
              </span>
              <span className="text-[9px] text-slate-500">Web3 Wallet</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/" title="トップページ">
              <ExternalLink className="h-3.5 w-3.5 text-slate-600 hover:text-slate-300 transition-colors" />
            </Link>
            <Link href="/signin" title="Sign Out">
              <LogOut className="h-3.5 w-3.5 text-slate-600 hover:text-red-400 transition-colors ml-1" />
            </Link>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
