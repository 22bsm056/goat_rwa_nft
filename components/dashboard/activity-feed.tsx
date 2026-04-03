"use client"

import { Coins, ShoppingCart, Vote, TrendingUp, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ActivityItem {
  id: string
  type: "dividend" | "purchase" | "governance" | "yield"
  title: string
  subtitle: string
  amount?: string
  time: string
  positive?: boolean
}

const activities: ActivityItem[] = [
  { id: "1", type: "dividend", title: "配当金 Claimed", subtitle: "タシケント不動産 A棟 #TK-001", amount: "+$128.40", time: "2時間前", positive: true },
  { id: "2", type: "purchase", title: "NFT Purchase", subtitle: "サマルカンド太陽光 Phase-1 #SK-042", amount: "-$4,500", time: "1日前", positive: false },
  { id: "3", type: "dividend", title: "配当金 Received", subtitle: "サマルカンド太陽光 #SK-007", amount: "+$96.20", time: "3日前", positive: true },
  { id: "4", type: "governance", title: "DAO Vote Cast", subtitle: "Proposal #12 — 修繕費用の承認", amount: "1 Vote", time: "5日前" },
  { id: "5", type: "yield", title: "Yield Update", subtitle: "月次レポート 2026/02 確定", amount: "9.4% APY", time: "1週間前", positive: true },
  { id: "6", type: "dividend", title: "配当金 Claimed", subtitle: "タシケント不動産 A棟 #TK-003", amount: "+$112.80", time: "2週間前", positive: true },
]

const typeConfig = {
  dividend:   { icon: Coins,        color: "#10b981", bg: "rgba(16,185,129,0.12)",  label: "Dividend" },
  purchase:   { icon: ShoppingCart, color: "#0171e3", bg: "rgba(1,113,227,0.12)",   label: "Purchase" },
  governance: { icon: Vote,         color: "#a855f7", bg: "rgba(168,85,247,0.12)",  label: "Governance" },
  yield:      { icon: TrendingUp,   color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  label: "Yield" },
}

export function ActivityFeed() {
  return (
    <div
      className="rounded-xl p-5 h-full custom-scrollbar"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Timeline</p>
          <h3 className="text-sm font-bold text-white mt-0.5">最近のアクティビティ</h3>
        </div>
        <button className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors font-semibold">
          全て見る <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col">
        {activities.map((item, i) => {
          const cfg = typeConfig[item.type]
          const Icon = cfg.icon
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-3 py-3 group cursor-pointer",
                "animate-fade-in-up",
                "hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors"
              )}
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "both" }}
            >
              {/* Timeline line */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full"
                  style={{ background: cfg.bg }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: cfg.color }} />
                </div>
                {i < activities.length - 1 && (
                  <div className="w-px h-full min-h-[12px] mt-1.5" style={{ background: "rgba(255,255,255,0.06)" }} />
                )}
              </div>

              <div className="flex-1 min-w-0 pb-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">{item.subtitle}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {item.amount && (
                      <p
                        className="text-xs font-bold font-mono-num"
                        style={{
                          color: item.positive === true ? "#10b981"
                               : item.positive === false ? "#ef4444"
                               : "#f59e0b"
                        }}
                      >
                        {item.amount}
                      </p>
                    )}
                    <p className="text-[10px] text-slate-600 mt-0.5">{item.time}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
