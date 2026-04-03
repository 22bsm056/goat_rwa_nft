"use client"

import { Building2, Sun, ChevronDown, ChevronUp, ExternalLink, Coins } from "lucide-react"
import { demoHoldings } from "@/lib/demo-data"
import { useState } from "react"
import { cn } from "@/lib/utils"

const typeConfig = {
  "real-estate": {
    icon: Building2,
    color: "#0171e3",
    bg: "rgba(1,113,227,0.12)",
    label: "不動産",
  },
  "solar": {
    icon: Sun,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    label: "太陽光",
  },
}

export function HoldingsTable() {
  const [sortKey, setSortKey] = useState<string>("currentValue")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const sorted = [...demoHoldings].sort((a, b) => {
    const av = (a as any)[sortKey]
    const bv = (b as any)[sortKey]
    if (typeof av === "number" && typeof bv === "number") {
      return sortDir === "asc" ? av - bv : bv - av
    }
    return sortDir === "asc"
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av))
  })

  function toggle(key: string) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc")
    else { setSortKey(key); setSortDir("desc") }
  }

  function SortIcon({ k }: { k: string }) {
    if (sortKey !== k) return <ChevronDown className="h-3 w-3 text-slate-700" />
    return sortDir === "asc"
      ? <ChevronUp className="h-3 w-3 text-blue-400" />
      : <ChevronDown className="h-3 w-3 text-blue-400" />
  }

  const maxValue = Math.max(...demoHoldings.map(h => h.currentValue))

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between p-5 pb-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Portfolio</p>
          <h3 className="text-sm font-bold text-white mt-0.5">保有NFT 一覧</h3>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">{demoHoldings.length}件</span>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              {[
                { key: "projectName", label: "プロジェクト",      align: "left" },
                { key: "tokenId",     label: "Token ID",          align: "left" },
                { key: "purchasePrice",label:"購入金額",           align: "right" },
                { key: "currentValue", label:"現在価値",           align: "right" },
                { key: "totalEarned",  label:"累積収益",           align: "right" },
                { key: "claimableRewards", label: "Claimable",    align: "right" },
              ].map(col => (
                <th
                  key={col.key}
                  className={cn("px-4 py-3 text-[9px] uppercase tracking-widest font-bold text-slate-600 cursor-pointer hover:text-slate-400 transition-colors whitespace-nowrap", col.align === "right" ? "text-right" : "text-left")}
                  onClick={() => toggle(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.align === "right" ? <SortIcon k={col.key} /> : null}
                    {col.label}
                    {col.align === "left" ? <SortIcon k={col.key} /> : null}
                  </span>
                </th>
              ))}
              <th className="px-4 py-3 text-[9px] uppercase tracking-widest font-bold text-slate-600 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((h, i) => {
              const cfg = typeConfig[h.type as keyof typeof typeConfig] ?? typeConfig["real-estate"]
              const Icon = cfg.icon
              const roi = (((h.currentValue - h.purchasePrice) / h.purchasePrice) * 100).toFixed(1)
              const pct = ((h.currentValue / maxValue) * 100).toFixed(0)
              const isPos = parseFloat(roi) >= 0

              return (
                <tr
                  key={h.id}
                  className="group transition-colors cursor-pointer animate-fade-in"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    animationDelay: `${i * 50}ms`,
                    animationFillMode: "both",
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ""}
                >
                  {/* Project */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0" style={{ background: cfg.bg }}>
                        <Icon className="h-3.5 w-3.5" style={{ color: cfg.color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate max-w-[140px]">{h.projectName}</p>
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{ background: cfg.bg, color: cfg.color }}
                        >{cfg.label}</span>
                      </div>
                    </div>
                  </td>
                  {/* Token ID */}
                  <td className="px-4 py-3">
                    <span className="font-mono-num text-xs text-slate-400 tabular-nums">{h.tokenId}</span>
                  </td>
                  {/* Purchase price */}
                  <td className="px-4 py-3 text-right">
                    <span className="font-mono-num text-xs text-slate-400">${h.purchasePrice.toLocaleString()}</span>
                  </td>
                  {/* Current value with mini bar */}
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono-num text-xs font-bold text-white">${h.currentValue.toLocaleString()}</span>
                      <span className="text-[9px] font-semibold" style={{ color: isPos ? "#10b981" : "#ef4444" }}>
                        {isPos ? "+" : ""}{roi}%
                      </span>
                    </div>
                  </td>
                  {/* Total earned */}
                  <td className="px-4 py-3 text-right">
                    <span className="font-mono-num text-xs text-emerald-400 font-semibold">+${h.totalEarned.toLocaleString()}</span>
                  </td>
                  {/* Claimable */}
                  <td className="px-4 py-3 text-right">
                    {h.claimableRewards > 0 ? (
                      <span className="font-mono-num text-xs font-bold" style={{ color: "#10b981" }}>
                        ${h.claimableRewards.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-600">—</span>
                    )}
                  </td>
                  {/* Action */}
                  <td className="px-4 py-3 text-center">
                    {h.claimableRewards > 0 ? (
                      <button
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all hover:opacity-80 mx-auto"
                        style={{ background: "rgba(16,185,129,0.15)", color: "#10b981" }}
                      >
                        <Coins className="h-2.5 w-2.5" />
                        Claim
                      </button>
                    ) : (
                      <button
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-all hover:opacity-70 mx-auto"
                        style={{ background: "rgba(255,255,255,0.04)", color: "#64748b" }}
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                        View
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
