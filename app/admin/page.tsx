"use client"

import { Building2, TrendingUp, Database, Users, AlertTriangle, Shield, Activity } from "lucide-react"
import { KpiCard } from "@/components/admin/kpi-card"
import { OracleStatusPanel } from "@/components/admin/oracle-status-panel"
import { ProjectHealthGrid } from "@/components/admin/project-health-grid"
import { PendingQueue } from "@/components/admin/pending-queue"
import { AuditLog } from "@/components/admin/audit-log"
import { demoProjects, demoRevenueEntries } from "@/lib/demo-data"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, LineChart, Line
} from "recharts"

const monthlyStats = [
  { month: "2025/10", revenue: 19300, expenses: 4200, net: 15100 },
  { month: "2025/11", revenue: 19000, expenses: 3900, net: 15100 },
  { month: "2025/12", revenue: 17900, expenses: 3800, net: 14100 },
  { month: "2026/01", revenue: 19800, expenses: 4200, net: 15600 },
  { month: "2026/02", revenue: 20355, expenses: 4816, net: 15539 },
]

function AdminTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass rounded-lg px-3 py-2 text-xs shadow-lg border border-white/10">
      <p className="font-bold text-white mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mb-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="font-bold text-white font-mono-num">${p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminPage() {
  const draftEntries     = demoRevenueEntries.filter(e => e.status === "draft")
  const confirmedEntries = demoRevenueEntries.filter(e => e.status === "confirmed")
  const activeProjects   = demoProjects.filter(p => p.status === "active").length

  return (
    <div className="min-h-full p-4 md:p-6 flex flex-col gap-6" style={{ background: "#0a0f1e" }}>

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-3.5 w-3.5" style={{ color: "#a855f7" }} />
            <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-purple-400">Admin Access</span>
          </div>
          <h1 className="text-2xl font-bold text-white">管理コントロールセンター</h1>
          <p className="text-sm text-slate-500 mt-0.5">プラットフォーム全体のリアルタイム管理</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs" style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.2)" }}>
            <span className="status-dot-green w-1.5 h-1.5" />
            <span className="font-semibold" style={{ color: "#a855f7" }}>システム正常</span>
          </div>
        </div>
      </div>

      {/* ── Alerts ── */}
      {(draftEntries.length > 0 || confirmedEntries.length > 0) && (
        <div
          className="flex items-start gap-3 p-4 rounded-xl border animate-fade-in-up"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
        >
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">要対応項目があります</p>
            <p className="text-xs text-slate-400 mt-0.5">
              下書き状態の収益入力が<span className="font-bold text-red-400">{draftEntries.length}件</span>、
              確定済み未分配が<span className="font-bold text-amber-400 ml-1">{confirmedEntries.length}件</span>あります。
              Oracle管理画面から処理してください。
            </p>
          </div>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-in-up delay-100">
        <KpiCard
          title="総プロジェクト数"
          value={`${demoProjects.length}件`}
          subtitle={`稼働中: ${activeProjects}件`}
          icon={Building2}
          color="blue"
          live
          sparkData={[1,1,1,2,2,2,2,2,2,2]}
        />
        <KpiCard
          title="今月総収益"
          value="$20,355"
          subtitle="2026年2月"
          icon={TrendingUp}
          trend={{ value: "2.8% ↑ vs 先月", positive: true }}
          color="green"
          live
          sparkData={[14,15,16,17,17,18,19,19,20,20]}
        />
        <KpiCard
          title="未処理Oracle"
          value={`${draftEntries.length + confirmedEntries.length}件`}
          subtitle={`Draft:${draftEntries.length} / Confirmed:${confirmedEntries.length}`}
          icon={Database}
          color={draftEntries.length > 0 ? "red" : "gold"}
          sparkData={[5,4,6,3,5,4,3,5,4,draftEntries.length + confirmedEntries.length]}
        />
        <KpiCard
          title="NFTホルダー"
          value="360+"
          subtitle="全トークン流通中"
          icon={Users}
          trend={{ value: "12件 今月", positive: true }}
          color="purple"
          sparkData={[310,320,328,335,340,348,352,356,358,360]}
        />
      </div>

      {/* ── Oracle Status ── */}
      <div className="animate-fade-in-up delay-200">
        <OracleStatusPanel />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid gap-4 lg:grid-cols-2 animate-fade-in-up delay-300">
        {/* Revenue Bar Chart */}
        <div
          className="rounded-xl p-5"
          style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="mb-5">
            <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Analytics</p>
            <h3 className="text-sm font-bold text-white mt-0.5">月次収益 vs 経費</h3>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} width={38} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<AdminTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }} iconType="circle" iconSize={8} />
                <Bar dataKey="revenue" name="総収益" fill="#0171e3" radius={[4,4,0,0]} isAnimationActive animationDuration={800} />
                <Bar dataKey="expenses" name="経費合計" fill="#ef4444" radius={[4,4,0,0]} isAnimationActive animationDuration={1000} />
                <Bar dataKey="net" name="純利益" fill="#10b981" radius={[4,4,0,0]} isAnimationActive animationDuration={1200} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Net trend line */}
        <div
          className="rounded-xl p-5"
          style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="mb-5">
            <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Trend</p>
            <h3 className="text-sm font-bold text-white mt-0.5">純利益トレンド</h3>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} width={38} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<AdminTooltip />} />
                <Line type="monotone" dataKey="net" name="純利益" stroke="#10b981" strokeWidth={2.5}
                  dot={{ r: 4, fill: "#10b981", stroke: "#0a0f1e", strokeWidth: 2 }}
                  activeDot={{ r: 5 }} isAnimationActive animationDuration={800} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Project Health Grid ── */}
      <div className="animate-fade-in-up delay-300">
        <ProjectHealthGrid />
      </div>

      {/* ── Pending Queue + Audit Log ── */}
      <div className="grid gap-4 xl:grid-cols-2 animate-fade-in-up delay-400">
        <PendingQueue />
        <AuditLog />
      </div>

      {/* ── System Status Bar ── */}
      <div
        className="rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 animate-fade-in-up delay-500"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}
      >
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-400">All Systems Operational</span>
        </div>
        <div className="flex flex-wrap gap-4 text-[10px] text-slate-500">
          {[
            { label: "API", status: "ok" },
            { label: "Oracle", status: "warning" },
            { label: "Smart Contract", status: "ok" },
            { label: "Database", status: "ok" },
            { label: "IPFS", status: "ok" },
          ].map(sys => (
            <div key={sys.label} className="flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: sys.status === "ok" ? "#10b981" : "#f59e0b" }}
              />
              <span>{sys.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
