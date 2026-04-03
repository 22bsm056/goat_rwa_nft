"use client"

import { Building2, Sun, Coins, TrendingUp, ArrowUpRight, BadgeCheck } from "lucide-react"
import { demoHoldings } from "@/lib/demo-data"
import { cn } from "@/lib/utils"

const typeConfig = {
  "real-estate": {
    icon: Building2,
    color: "#0171e3",
    bg: "rgba(1,113,227,0.12)",
    badgeBg: "rgba(1,113,227,0.15)",
    label: "不動産",
    gradient: "linear-gradient(135deg, rgba(1,113,227,0.2) 0%, rgba(1,113,227,0.05) 100%)",
    headerGrad: "linear-gradient(135deg, #0f1a2e 0%, #0d1b3e 100%)",
    accentLine: "#0171e3",
  },
  "solar": {
    icon: Sun,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    badgeBg: "rgba(245,158,11,0.15)",
    label: "太陽光",
    gradient: "linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(245,158,11,0.03) 100%)",
    headerGrad: "linear-gradient(135deg, #1a1500 0%, #231a00 100%)",
    accentLine: "#f59e0b",
  },
}

export function NftCardGrid() {
  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Holdings</p>
          <h3 className="text-sm font-bold text-white mt-0.5">保有NFT — {demoHoldings.length}件</h3>
        </div>
        <button className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors font-semibold">
          詳細テーブル <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {demoHoldings.map((h, i) => {
          const cfg = typeConfig[h.type as keyof typeof typeConfig] ?? typeConfig["real-estate"]
          const Icon = cfg.icon
          const roi = (((h.currentValue - h.purchasePrice) / h.purchasePrice) * 100).toFixed(1)
          const isPositive = parseFloat(roi) >= 0

          return (
            <div
              key={h.id}
              className="group relative overflow-hidden rounded-xl border cursor-pointer transition-all duration-300 hover:scale-[1.02]"
              style={{
                background: cfg.headerGrad,
                borderColor: "rgba(255,255,255,0.07)",
                animationDelay: `${i * 60}ms`,
                animationFillMode: "both",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = cfg.accentLine + "55"
                ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${cfg.accentLine}18`
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"
                ;(e.currentTarget as HTMLElement).style.boxShadow = "none"
              }}
            >
              {/* Accent top bar */}
              <div className="h-0.5 w-full" style={{ background: cfg.accentLine }} />

              {/* Header */}
              <div className="p-4 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0" style={{ background: cfg.bg }}>
                      <Icon className="h-4 w-4" style={{ color: cfg.color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate leading-tight">{h.projectName}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className="text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded"
                          style={{ background: cfg.badgeBg, color: cfg.color }}
                        >
                          {cfg.label}
                        </span>
                        <BadgeCheck className="h-3 w-3" style={{ color: cfg.color }} />
                      </div>
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded text-right flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.05)", color: "#94a3b8" }}
                  >
                    {h.tokenId}
                  </span>
                </div>
              </div>

              {/* Metrics */}
              <div className="px-4 pb-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[9px] text-slate-600 uppercase tracking-widest font-bold mb-0.5">現在価値</p>
                  <p className="text-sm font-bold text-white font-mono-num">${h.currentValue.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-slate-600 uppercase tracking-widest font-bold mb-0.5">ROI</p>
                  <p
                    className="text-sm font-bold font-mono-num"
                    style={{ color: isPositive ? "#10b981" : "#ef4444" }}
                  >
                    {isPositive ? "+" : ""}{roi}%
                  </p>
                </div>
              </div>

              {/* Claimable bar */}
              {h.claimableRewards > 0 && (
                <div className="px-4 pb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
                      <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wide">Claimable</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-400 font-mono-num">
                      +${h.claimableRewards.toLocaleString()} USDT
                    </span>
                  </div>
                  <button
                    className="w-full py-1.5 rounded-lg text-[11px] font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98]"
                    style={{ background: `linear-gradient(90deg, #10b981, #059669)` }}
                  >
                    <Coins className="inline h-3 w-3 mr-1" />
                    Claim Rewards
                  </button>
                </div>
              )}

              {h.claimableRewards === 0 && (
                <div className="px-4 pb-4">
                  <div className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <TrendingUp className="h-3 w-3 text-slate-600" />
                    <span className="text-[10px] text-slate-600">累積収益: ${h.totalEarned.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
