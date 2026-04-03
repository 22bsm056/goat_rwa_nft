"use client"

import { useState } from "react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts"

const allData = {
  "1M": [
    { month: "Week 1", revenue: 18500, net: 14200 },
    { month: "Week 2", revenue: 19200, net: 14800 },
    { month: "Week 3", revenue: 19800, net: 15300 },
    { month: "Week 4", revenue: 20355, net: 15539 },
  ],
  "3M": [
    { month: "2025/12", revenue: 17900, net: 14100 },
    { month: "2026/01", revenue: 19800, net: 15600 },
    { month: "2026/02", revenue: 20355, net: 15539 },
  ],
  "6M": [
    { month: "2025/09", revenue: 17200, net: 13500 },
    { month: "2025/10", revenue: 19300, net: 15100 },
    { month: "2025/11", revenue: 19000, net: 15100 },
    { month: "2025/12", revenue: 17900, net: 14100 },
    { month: "2026/01", revenue: 19800, net: 15600 },
    { month: "2026/02", revenue: 20355, net: 15539 },
  ],
  "1Y": [
    { month: "2025/03", revenue: 14800, net: 11200 },
    { month: "2025/04", revenue: 15200, net: 11800 },
    { month: "2025/05", revenue: 16400, net: 12500 },
    { month: "2025/06", revenue: 16800, net: 12900 },
    { month: "2025/07", revenue: 17500, net: 13400 },
    { month: "2025/08", revenue: 17200, net: 13100 },
    { month: "2025/09", revenue: 17200, net: 13500 },
    { month: "2025/10", revenue: 19300, net: 15100 },
    { month: "2025/11", revenue: 19000, net: 15100 },
    { month: "2025/12", revenue: 17900, net: 14100 },
    { month: "2026/01", revenue: 19800, net: 15600 },
    { month: "2026/02", revenue: 20355, net: 15539 },
  ],
}

type Range = keyof typeof allData

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass rounded-xl px-4 py-3 text-xs shadow-xl border border-white/10">
      <p className="font-bold text-white mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="font-bold text-white font-mono-num">${p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export function RevenueChart() {
  const [range, setRange] = useState<Range>("6M")
  const data = allData[range]

  const ranges: Range[] = ["1M", "3M", "6M", "1Y"]

  return (
    <div
      className="rounded-xl p-5 h-full"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Analytics</p>
          <h3 className="text-sm font-bold text-white mt-0.5">月次収益 vs 純利益</h3>
        </div>
        {/* Range selector */}
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: "rgba(255,255,255,0.05)" }}>
          {ranges.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-3 py-1 rounded-md text-[11px] font-bold transition-all duration-150"
              style={
                range === r
                  ? { background: "#0171e3", color: "white" }
                  : { color: "#64748b" }
              }
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#0171e3" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0171e3" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "#475569", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#475569", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }}
              iconType="circle"
              iconSize={8}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="総収益"
              stroke="#0171e3"
              strokeWidth={2}
              fill="url(#gradRevenue)"
              dot={false}
              activeDot={{ r: 4, fill: "#0171e3", stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={700}
            />
            <Area
              type="monotone"
              dataKey="net"
              name="純配当"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#gradNet)"
              dot={false}
              activeDot={{ r: 4, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={900}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
