"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts"

const data = [
  { name: "不動産 (Real Estate)", value: 62, color: "#0171e3" },
  { name: "太陽光 (Solar Energy)", value: 38, color: "#f59e0b" },
]

const RADIAN = Math.PI / 180

function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight="700">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs">
        <p className="text-white font-semibold">{payload[0].name}</p>
        <p style={{ color: payload[0].payload.color }} className="font-bold mt-0.5">
          {payload[0].value}%
        </p>
      </div>
    )
  }
  return null
}

export function PortfolioDonut() {
  return (
    <div
      className="rounded-xl p-5 h-full"
      style={{ background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Portfolio</p>
          <h3 className="text-sm font-bold text-white mt-0.5">資産配分</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="status-dot-green" />
          <span className="text-[10px] text-emerald-400 font-semibold">All Active</span>
        </div>
      </div>

      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={76}
              paddingAngle={3}
              dataKey="value"
              labelLine={false}
              label={CustomLabel}
              isAnimationActive
              animationDuration={800}
              animationEasing="ease-out"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col gap-2 mt-1">
        {data.map(d => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
              <span className="text-slate-400 truncate max-w-[140px]">{d.name}</span>
            </div>
            <span className="font-bold text-white font-mono-num">{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
