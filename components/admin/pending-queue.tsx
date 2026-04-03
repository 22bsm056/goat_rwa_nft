"use client"

import { AlertTriangle, Clock, Database, ChevronRight, CheckCircle2 } from "lucide-react"
import Link from "next/link"

type Priority = "high" | "medium" | "low"

interface PendingItem {
  id: string
  title: string
  description: string
  priority: Priority
  action: string
  href: string
  age: string
}

const pendingItems: PendingItem[] = [
  {
    id: "1",
    title: "Oracle署名エラー — サマルカンド Solar",
    description: "Oracle署名が無効です。Oracleノードの設定を確認してください。",
    priority: "high",
    action: "今すぐ対応",
    href: "/admin/oracle",
    age: "5分前",
  },
  {
    id: "2",
    title: "修繕費 未確認 — サマルカンド Solar",
    description: "2026年2月の修繕費レポートが確認待ちです。入力して承認が必要です。",
    priority: "high",
    action: "確認する",
    href: "/admin/oracle",
    age: "3時間前",
  },
  {
    id: "3",
    title: "配当分配 未処理 — 全プロジェクト",
    description: "2026年2月分の配当分配が未処理です。Oracle承認後に実行可能です。",
    priority: "medium",
    action: "分配実行",
    href: "/admin/oracle/distribution",
    age: "1日前",
  },
  {
    id: "4",
    title: "月次レポート 未公開 — タシケント A棟",
    description: "2026年2月の月次透明性レポートが未生成です。投資家が閲覧できません。",
    priority: "medium",
    action: "生成する",
    href: "/admin/oracle/documents",
    age: "2日前",
  },
  {
    id: "5",
    title: "KYC 審査待ち — 3ユーザー",
    description: "3ユーザーのKYC書類が審査待ちです。48時間以内に対応が必要です。",
    priority: "low",
    action: "審査する",
    href: "/admin/users/roles",
    age: "1日前",
  },
]

const priorityConfig: Record<Priority, { color: string; bg: string; border: string; label: string; icon: typeof AlertTriangle }> = {
  high:   { color: "#ef4444", bg: "rgba(239,68,68,0.1)",  border: "rgba(239,68,68,0.25)",  label: "緊急", icon: AlertTriangle },
  medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)", label: "中",   icon: Clock },
  low:    { color: "#64748b", bg: "rgba(100,116,139,0.1)",border: "rgba(100,116,139,0.2)", label: "低",   icon: Database },
}

export function PendingQueue() {
  const highCount = pendingItems.filter(i => i.priority === "high").length

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Actions</p>
            <h3 className="text-sm font-bold text-white mt-0.5">要対応キュー</h3>
          </div>
          {highCount > 0 && (
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
              style={{ background: "#ef4444", color: "white" }}
            >
              {highCount}
            </span>
          )}
        </div>
        <span className="text-[11px] font-semibold text-slate-500">{pendingItems.length}件 未処理</span>
      </div>

      <div className="flex flex-col gap-2">
        {pendingItems.map((item, i) => {
          const cfg = priorityConfig[item.priority]
          const Icon = cfg.icon
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 hover:scale-[1.005] group animate-fade-in-up"
              style={{
                background: cfg.bg,
                borderColor: cfg.border,
                animationDelay: `${i * 60}ms`,
                animationFillMode: "both",
              }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0" style={{ background: cfg.color + "20" }}>
                <Icon className="h-3.5 w-3.5" style={{ color: cfg.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 mb-0.5">
                  <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                  <span
                    className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide flex-shrink-0"
                    style={{ background: cfg.color + "20", color: cfg.color }}
                  >
                    {cfg.label}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-slate-600">{item.age}</span>
                <Link
                  href={item.href}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all hover:opacity-80"
                  style={{ background: cfg.color + "20", color: cfg.color }}
                >
                  {item.action}
                  <ChevronRight className="h-2.5 w-2.5" />
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {/* All resolved state (hidden) */}
      {pendingItems.length === 0 && (
        <div className="flex flex-col items-center py-8 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mb-3" />
          <p className="text-sm font-semibold text-white">全て完了</p>
          <p className="text-xs text-slate-500 mt-1">要対応項目はありません</p>
        </div>
      )}
    </div>
  )
}
