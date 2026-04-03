"use client"

import { useState } from "react"
import { Shield, Database, Users, Settings, FileText, ChevronDown, ExternalLink } from "lucide-react"

type LogType = "oracle" | "admin" | "user" | "settings" | "distribution"

interface LogEntry {
  id: string
  type: LogType
  actor: string
  action: string
  detail: string
  time: string
  target?: string
}

const logs: LogEntry[] = [
  { id:"1", type:"oracle",       actor:"0xAb12...3f9c", action:"Oracle Data Submitted", detail:"タシケント A棟 2026/02 収益データ確定", time:"4分前", target:"task-a" },
  { id:"2", type:"admin",        actor:"admin@goatrwa",  action:"Distribution Approved",detail:"サマルカンド Solar $9,920 USDT 配当承認", time:"2時間前" },
  { id:"3", type:"user",         actor:"0x7f4d...8e2b", action:"Role Granted",          detail:"0x29fa...c4e1 に Oracle ロール付与", time:"5時間前" },
  { id:"4", type:"oracle",       actor:"0xAb12...3f9c", action:"Oracle Data Submitted", detail:"サマルカンド Solar 2026/02 収益確定", time:"1日前", target:"solar-ph1" },
  { id:"5", type:"settings",     actor:"admin@goatrwa",  action:"Protocol Updated",     detail:"配当分配率を 76.35% → 76.35% で維持", time:"2日前" },
  { id:"6", type:"distribution", actor:"0xAb12...3f9c", action:"Distribution Executed", detail:"タシケント A棟 $15,539 USDT 100 NFTに分配", time:"3日前" },
  { id:"7", type:"admin",        actor:"admin@goatrwa",  action:"Property Added",       detail:"新規物件 タシケント B棟 登録完了", time:"1週間前" },
  { id:"8", type:"user",         actor:"admin@goatrwa",  action:"KYC Approved",         detail:"3ユーザーの本人確認を承認", time:"1週間前" },
]

const typeConfig: Record<LogType, { icon: typeof Shield; color: string; bg: string; label: string }> = {
  oracle:       { icon: Database, color: "#0171e3", bg: "rgba(1,113,227,0.12)",  label: "Oracle" },
  admin:        { icon: Shield,   color: "#a855f7", bg: "rgba(168,85,247,0.12)", label: "Admin" },
  user:         { icon: Users,    color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "User" },
  settings:     { icon: Settings, color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Settings" },
  distribution: { icon: FileText, color: "#38bdf8", bg: "rgba(56,189,248,0.12)", label: "Distribution" },
}

const filters: ("all" | LogType)[] = ["all", "oracle", "admin", "user", "distribution", "settings"]

export function AuditLog() {
  const [filter, setFilter] = useState<"all" | LogType>("all")
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = filter === "all" ? logs : logs.filter(l => l.type === filter)

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">System</p>
          <h3 className="text-sm font-bold text-white mt-0.5">監査ログ</h3>
        </div>
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1">
          {filters.map(f => {
            const isActive = filter === f
            const cfg = f !== "all" ? typeConfig[f] : null
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all"
                style={
                  isActive
                    ? { background: cfg?.color ?? "#334155", color: "white" }
                    : { background: "rgba(255,255,255,0.04)", color: "#64748b" }
                }
              >
                {f === "all" ? "All" : typeConfig[f].label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        {filtered.map((log, i) => {
          const cfg = typeConfig[log.type]
          const Icon = cfg.icon
          const isExpanded = expanded === log.id

          return (
            <div
              key={log.id}
              className="py-3 group animate-fade-in"
              style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}
            >
              <button
                className="w-full flex items-start gap-3 text-left"
                onClick={() => setExpanded(isExpanded ? null : log.id)}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg flex-shrink-0 mt-0.5" style={{ background: cfg.bg }}>
                  <Icon className="h-3 w-3" style={{ color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{log.action}</p>
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase flex-shrink-0"
                        style={{ background: cfg.bg, color: cfg.color }}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-slate-600">{log.time}</span>
                      <ChevronDown
                        className="h-3 w-3 text-slate-600 transition-transform"
                        style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 truncate">{log.detail}</p>
                </div>
              </button>

              {isExpanded && (
                <div
                  className="mt-3 ml-10 p-3 rounded-xl text-xs animate-fade-in"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[9px] text-slate-600 uppercase tracking-widest">Actor</p>
                      <p className="text-slate-300 font-mono-num mt-0.5">{log.actor}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-600 uppercase tracking-widest">Timestamp</p>
                      <p className="text-slate-300 mt-0.5">{log.time}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[9px] text-slate-600 uppercase tracking-widest">Detail</p>
                      <p className="text-slate-300 mt-0.5">{log.detail}</p>
                    </div>
                  </div>
                  {log.target && (
                    <button className="flex items-center gap-1 mt-2 text-[10px] font-semibold" style={{ color: cfg.color }}>
                      <ExternalLink className="h-2.5 w-2.5" />
                      View on Explorer
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
