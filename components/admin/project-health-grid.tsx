"use client"

import { Building2, Sun, ExternalLink, Settings, Database, FileText } from "lucide-react"
import Link from "next/link"

interface ProjectHealth {
  id: string
  name: string
  type: "real-estate" | "solar"
  location: string
  value: string
  nfts: number
  yieldApy: string
  occupancy: number  // 0-100
  status: "active" | "pending" | "maintenance"
  monthlyRevenue: number
  distributable: number
}

const projects: ProjectHealth[] = [
  {
    id: "p1",
    name: "タシケント市中心部マンション A棟",
    type: "real-estate",
    location: "Tashkent City, Uzbekistan",
    value: "$450,000",
    nfts: 100,
    yieldApy: "9.4%",
    occupancy: 94,
    status: "active",
    monthlyRevenue: 20355,
    distributable: 15539,
  },
  {
    id: "p2",
    name: "サマルカンド太陽光発電所 Phase-1",
    type: "solar",
    location: "Samarkand Province, Uzbekistan",
    value: "$320,000",
    nfts: 80,
    yieldApy: "8.8%",
    occupancy: 98,
    status: "active",
    monthlyRevenue: 12800,
    distributable: 9920,
  },
]

const typeConfig = {
  "real-estate": {
    icon: Building2,
    color: "#0171e3",
    bg: "rgba(1,113,227,0.12)",
    grad: "linear-gradient(135deg, #0d1b3e 0%, #0a1628 100%)",
    barColor: "#0171e3",
    label: "不動産",
  },
  "solar": {
    icon: Sun,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    grad: "linear-gradient(135deg, #231a00 0%, #1a1200 100%)",
    barColor: "#f59e0b",
    label: "太陽光",
  },
}

const statusConfig = {
  active:      { label: "稼働中",  color: "#10b981", bg: "rgba(16,185,129,0.12)" },
  pending:     { label: "準備中",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  maintenance: { label: "メンテ中", color: "#f97316", bg: "rgba(249,115,22,0.12)" },
}

export function ProjectHealthGrid() {
  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Projects</p>
          <h3 className="text-sm font-bold text-white mt-0.5">プロジェクト ヘルス</h3>
        </div>
        <Link
          href="/admin/properties"
          className="flex items-center gap-1 text-[11px] font-semibold transition-colors hover:opacity-80"
          style={{ color: "#0171e3" }}
        >
          全プロジェクト <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((proj, i) => {
          const cfg = typeConfig[proj.type]
          const sc = statusConfig[proj.status]
          const Icon = cfg.icon

          return (
            <div
              key={proj.id}
              className="group rounded-xl overflow-hidden border transition-all duration-300 hover:scale-[1.01] animate-fade-in-up"
              style={{
                borderColor: cfg.color + "25",
                animationDelay: `${i * 100}ms`,
                animationFillMode: "both",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = cfg.color + "55"
                ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${cfg.color}18`
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = cfg.color + "25"
                ;(e.currentTarget as HTMLElement).style.boxShadow = "none"
              }}
            >
              {/* Header gradient bg */}
              <div className="p-4" style={{ background: cfg.grad }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl flex-shrink-0" style={{ background: cfg.bg }}>
                      <Icon className="h-5 w-5" style={{ color: cfg.color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white leading-tight">{proj.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{proj.location}</p>
                    </div>
                  </div>
                  <span
                    className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide flex-shrink-0 mt-0.5"
                    style={{ background: sc.bg, color: sc.color }}
                  >
                    {sc.label}
                  </span>
                </div>

                {/* Occupancy bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] mb-1.5">
                    <span className="text-slate-500 font-medium">
                      {proj.type === "real-estate" ? "入居率" : "稼働率"}
                    </span>
                    <span className="font-bold" style={{ color: cfg.color }}>{proj.occupancy}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-bar-fill transition-all duration-1000"
                      style={{
                        width: `${proj.occupancy}%`,
                        background: `linear-gradient(90deg, ${cfg.barColor}, ${cfg.barColor}cc)`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Metrics row */}
              <div
                className="grid grid-cols-3 divide-x"
                style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.04)" }}
              >
                {[
                  { label: "資産総額", value: proj.value },
                  { label: "NFT数", value: `${proj.nfts}件` },
                  { label: "年利回り", value: proj.yieldApy, accent: true },
                ].map(m => (
                  <div key={m.label} className="p-3 text-center" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <p className="text-[9px] text-slate-600 uppercase tracking-wider font-bold">{m.label}</p>
                    <p
                      className="text-[13px] font-bold mt-0.5 font-mono-num"
                      style={{ color: m.accent ? cfg.color : "white" }}
                    >
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Revenue row */}
              <div className="p-3 flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="text-xs">
                  <span className="text-slate-500">今月収益: </span>
                  <span className="font-bold text-white font-mono-num">${proj.monthlyRevenue.toLocaleString()}</span>
                  <span className="mx-2 text-slate-700">|</span>
                  <span className="text-slate-500">配当原資: </span>
                  <span className="font-bold font-mono-num" style={{ color: "#10b981" }}>${proj.distributable.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link href="/admin/oracle" className="p-1.5 rounded-lg transition-colors hover:bg-white/5" title="Oracle">
                    <Database className="h-3.5 w-3.5 text-slate-500 hover:text-blue-400" />
                  </Link>
                  <Link href="/admin/oracle/documents" className="p-1.5 rounded-lg transition-colors hover:bg-white/5" title="Documents">
                    <FileText className="h-3.5 w-3.5 text-slate-500 hover:text-blue-400" />
                  </Link>
                  <Link href="/admin/properties" className="p-1.5 rounded-lg transition-colors hover:bg-white/5" title="Settings">
                    <Settings className="h-3.5 w-3.5 text-slate-500 hover:text-blue-400" />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
