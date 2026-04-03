"use client"

import { Wallet, TrendingUp, Coins, Building2, Zap, ArrowRight } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { HoldingsTable } from "@/components/dashboard/holdings-table"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { PortfolioDonut } from "@/components/dashboard/portfolio-donut"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { NftCardGrid } from "@/components/dashboard/nft-card-grid"
import { demoHoldings } from "@/lib/demo-data"

export default function DashboardPage() {
  const totalClaimable = demoHoldings.reduce((sum, h) => sum + h.claimableRewards, 0)
  const totalEarned    = demoHoldings.reduce((sum, h) => sum + h.totalEarned, 0)
  const totalValue     = demoHoldings.reduce((sum, h) => sum + h.currentValue, 0)
  const claimableCount = demoHoldings.filter(h => h.claimableRewards > 0).length

  return (
    <div
      className="min-h-full p-4 md:p-6 flex flex-col gap-6"
      style={{ background: "#0a0f1e" }}
    >
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-1.5 w-1.5 rounded-full status-dot-green" />
            <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-emerald-400">
              Live on Polygon
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">マイダッシュボード</h1>
          <p className="text-sm text-slate-500 mt-0.5">保有資産と収益の概要 — 2026年2月</p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="font-mono-num text-slate-400">Block</span>
            <span className="font-bold text-white font-mono-num">58,293,441</span>
          </div>
        </div>
      </div>

      {/* ── Claim Alert Banner ── */}
      {totalClaimable > 0 && (
        <div
          className="relative overflow-hidden rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in-up"
          style={{
            background: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.05) 100%)",
            border: "1px solid rgba(16,185,129,0.25)",
          }}
        >
          {/* Glow blob */}
          <div
            className="absolute -left-10 -top-10 w-40 h-40 rounded-full blur-3xl pointer-events-none"
            style={{ background: "rgba(16,185,129,0.12)" }}
          />
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "rgba(16,185,129,0.2)" }}>
              <Coins className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
                <span className="text-sm font-bold text-white">未請求の配当金があります</span>
              </div>
              <p className="text-xs text-emerald-300/80 mt-0.5">
                {claimableCount}件 NFTに対して合計
                <span className="font-bold text-emerald-400 font-mono-num ml-1">${totalClaimable.toLocaleString()} USDT</span>
              </p>
            </div>
          </div>
          <button
            className="relative flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] hover:opacity-90 flex-shrink-0"
            style={{ background: "linear-gradient(90deg, #10b981, #059669)", boxShadow: "0 4px 16px rgba(16,185,129,0.3)" }}
          >
            <Zap className="h-4 w-4" />
            全てClaim — ${totalClaimable.toLocaleString()} USDT
          </button>
        </div>
      )}

      {/* ── KPI Stats ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-in-up delay-100">
        <StatCard
          title="保有NFT数"
          value={`${demoHoldings.length}件`}
          subtitle="3プロジェクト"
          icon={Building2}
          trend={{ value: "1件 今月", positive: true }}
          color="blue"
          sparkData={[1,1,2,2,2,3,3,3,3,3]}
        />
        <StatCard
          title="ポートフォリオ総額"
          value={`$${totalValue.toLocaleString()}`}
          subtitle="USDT換算"
          icon={Wallet}
          trend={{ value: "8.2%", positive: true }}
          color="green"
          sparkData={[10,11,10,13,12,15,14,16,15,18]}
        />
        <StatCard
          title="未請求配当金"
          value={`$${totalClaimable.toLocaleString()}`}
          subtitle="Claimable USDT"
          icon={Coins}
          color="gold"
          sparkData={[4,6,5,8,7,9,8,11,9,12]}
        />
        <StatCard
          title="累積収益"
          value={`$${totalEarned.toLocaleString()}`}
          subtitle="全期間合計"
          icon={TrendingUp}
          trend={{ value: "12.4%", positive: true }}
          color="purple"
          sparkData={[5,7,8,10,12,11,14,13,15,17]}
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid gap-4 lg:grid-cols-3 animate-fade-in-up delay-200">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <PortfolioDonut />
      </div>

      {/* ── NFT Grid ── */}
      <div className="animate-fade-in-up delay-300">
        <NftCardGrid />
      </div>

      {/* ── Bottom Row: Holdings Table + Activity Feed ── */}
      <div className="grid gap-4 xl:grid-cols-3 animate-fade-in-up delay-400">
        <div className="xl:col-span-2">
          <HoldingsTable />
        </div>
        <ActivityFeed />
      </div>

      {/* ── Revenue Breakdown ── */}
      <div
        className="rounded-xl p-5 animate-fade-in-up delay-500"
        style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="mb-4">
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Breakdown</p>
          <h3 className="text-sm font-bold text-white mt-0.5">収益構造 — 2026年2月</h3>
        </div>
        <div className="flex flex-col gap-2 max-w-lg">
          <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
            <span className="text-sm text-white font-medium">総売上（Gross Revenue）</span>
            <span className="font-mono-num font-bold text-white">$20,355</span>
          </div>
          {[
            { label: "管理費", value: "-$2,048" },
            { label: "SaaS利用料", value: "-$1,024" },
            { label: "土地代", value: "-$530" },
            { label: "納税額", value: "-$844" },
            { label: "修繕費", value: "-$370" },
          ].map(row => (
            <div key={row.label} className="flex items-center justify-between text-sm py-1">
              <span className="text-slate-500">— {row.label}</span>
              <span className="font-mono-num text-red-400">{row.value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-3 mt-1 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <span className="font-bold text-white">配当原資（Net Dividend）</span>
            <span className="font-mono-num font-bold text-xl" style={{ color: "#10b981" }}>$15,539</span>
          </div>
        </div>
      </div>
    </div>
  )
}
