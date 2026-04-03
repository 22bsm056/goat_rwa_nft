"use client"

import { useState } from "react"
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle, Clock } from "lucide-react"

type OracleStatus = "ok" | "pending" | "error" | "stale"

interface OracleDataPoint {
  id: string
  label: string
  sublabel: string
  value: string
  lastUpdated: string
  status: OracleStatus
  project: string
}

const oracleData: OracleDataPoint[] = [
  { id: "1", label: "総収益", sublabel: "Gross Revenue", value: "$20,355", lastUpdated: "4分前", status: "ok", project: "タシケント A棟" },
  { id: "2", label: "管理費", sublabel: "Management Fee", value: "$2,048", lastUpdated: "4分前", status: "ok", project: "タシケント A棟" },
  { id: "3", label: "土地代", sublabel: "Land Lease", value: "$530", lastUpdated: "12分前", status: "ok", project: "タシケント A棟" },
  { id: "4", label: "発電量", sublabel: "kWh Generated", value: "142,800 kWh", lastUpdated: "2分前", status: "ok", project: "サマルカンド Solar" },
  { id: "5", label: "売電収入", sublabel: "Feed-in Revenue", value: "$8,568", lastUpdated: "2分前", status: "ok", project: "サマルカンド Solar" },
  { id: "6", label: "修繕費", sublabel: "Maintenance", value: "未確認", lastUpdated: "3時間前", status: "pending", project: "サマルカンド Solar" },
  { id: "7", label: "配当分配", sublabel: "Distribution", value: "未処理", lastUpdated: "1日前", status: "stale", project: "全プロジェクト" },
  { id: "8", label: "Oracle署名", sublabel: "Oracle Signature", value: "エラー", lastUpdated: "5分前", status: "error", project: "サマルカンド Solar" },
]

const statusConfig: Record<OracleStatus, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  ok:      { icon: CheckCircle2,  color: "#10b981", bg: "rgba(16,185,129,0.12)",  label: "OK" },
  pending: { icon: Clock,         color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  label: "Pending" },
  error:   { icon: XCircle,       color: "#ef4444", bg: "rgba(239,68,68,0.12)",   label: "Error" },
  stale:   { icon: AlertTriangle, color: "#f97316", bg: "rgba(249,115,22,0.12)",  label: "Stale" },
}

export function OracleStatusPanel() {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = () => {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 1500)
  }

  const counts = {
    ok:      oracleData.filter(d => d.status === "ok").length,
    pending: oracleData.filter(d => d.status === "pending").length,
    error:   oracleData.filter(d => d.status === "error").length,
    stale:   oracleData.filter(d => d.status === "stale").length,
  }

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Oracle</p>
          <h3 className="text-sm font-bold text-white mt-0.5">データフィード ステータス</h3>
        </div>
        <div className="flex items-center gap-3">
          {/* Summary pills */}
          <div className="hidden sm:flex items-center gap-2">
            {counts.error > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}>
                <XCircle className="h-2.5 w-2.5" />{counts.error} Error
              </span>
            )}
            {counts.pending > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>
                <Clock className="h-2.5 w-2.5" />{counts.pending} Pending
              </span>
            )}
            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.12)", color: "#10b981" }}>
              <CheckCircle2 className="h-2.5 w-2.5" />{counts.ok} OK
            </span>
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all hover:opacity-80"
            style={{ background: "rgba(1,113,227,0.12)", color: "#0171e3" }}
          >
            <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {oracleData.map((item, i) => {
          const cfg = statusConfig[item.status]
          const StatusIcon = cfg.icon
          return (
            <div
              key={item.id}
              className="rounded-xl p-3 border transition-all duration-200 hover:scale-[1.01] animate-fade-in-up"
              style={{
                background: "rgba(255,255,255,0.02)",
                borderColor: cfg.color + "30",
                animationDelay: `${i * 50}ms`,
                animationFillMode: "both",
              }}
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">{item.label}</p>
                  <p className="text-[9px] text-slate-600 truncate">{item.sublabel}</p>
                </div>
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-md flex-shrink-0"
                  style={{ background: cfg.bg }}
                >
                  <StatusIcon className="h-3 w-3" style={{ color: cfg.color }} />
                </div>
              </div>
              <p className="text-sm font-bold text-white font-mono-num truncate">{item.value}</p>
              <div className="flex items-center justify-between mt-2">
                <p className="text-[9px] text-slate-600 truncate">{item.project}</p>
                <p className="text-[9px] font-semibold flex-shrink-0" style={{ color: cfg.color }}>
                  {item.lastUpdated}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
