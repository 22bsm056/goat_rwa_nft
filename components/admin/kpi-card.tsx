"use client"

import { useEffect, useRef, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { LineChart, Line, ResponsiveContainer } from "recharts"

interface KpiCardProps {
  title: string
  value: string
  subtitle?: string
  icon: LucideIcon
  trend?: { value: string; positive: boolean }
  color?: "blue" | "green" | "gold" | "purple" | "red"
  sparkData?: number[]
  live?: boolean
}

const colorMap = {
  blue:   { icon: "#0171e3", bg: "rgba(1,113,227,0.12)",  border: "rgba(1,113,227,0.3)",  glow: "rgba(1,113,227,0.12)",  line: "#0171e3" },
  green:  { icon: "#10b981", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", glow: "rgba(16,185,129,0.1)",  line: "#10b981" },
  gold:   { icon: "#f59e0b", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)", glow: "rgba(245,158,11,0.1)",  line: "#f59e0b" },
  purple: { icon: "#a855f7", bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.3)", glow: "rgba(168,85,247,0.1)", line: "#a855f7" },
  red:    { icon: "#ef4444", bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.3)",  glow: "rgba(239,68,68,0.1)",  line: "#ef4444" },
}

export function KpiCard({ title, value, subtitle, icon: Icon, trend, color = "blue", sparkData, live }: KpiCardProps) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const c = colorMap[color]

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const sparkDefault = sparkData ?? [5, 8, 6, 10, 8, 12, 9, 14, 11, 15]
  const chartData = sparkDefault.map((v, i) => ({ v, i }))

  return (
    <div
      ref={ref}
      className="group relative overflow-hidden rounded-xl p-5 border transition-all duration-300 cursor-default hover:scale-[1.01]"
      style={{
        background: "linear-gradient(135deg, #111827 0%, #1a2236 100%)",
        borderColor: "rgba(255,255,255,0.06)",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = c.border
        ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px ${c.glow}`
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)"
        ;(e.currentTarget as HTMLElement).style.boxShadow = "none"
      }}
    >
      {/* Accent top bar */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
        style={{ background: `linear-gradient(90deg, ${c.icon}, transparent)` }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">{title}</span>
            {live && (
              <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold uppercase tracking-wide">
                <span className="status-dot-green w-1.5 h-1.5" />
                Live
              </span>
            )}
          </div>
          <span className={`text-2xl font-bold text-white font-mono-num mt-1 ${visible ? "animate-count-up" : "opacity-0"}`}>
            {value}
          </span>
          {subtitle && <span className="text-xs text-slate-500 mt-0.5">{subtitle}</span>}
          {trend && (
            <span className={`inline-flex items-center gap-1 text-xs font-semibold mt-1 ${trend.positive ? "text-emerald-400" : "text-red-400"}`}>
              {trend.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trend.positive ? "+" : ""}{trend.value}
            </span>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: c.bg }}>
            <Icon className="h-5 w-5" style={{ color: c.icon }} />
          </div>
          <div className="w-20 h-8 opacity-50 group-hover:opacity-100 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <Line type="monotone" dataKey="v" stroke={c.line} strokeWidth={1.5} dot={false}
                  isAnimationActive={visible} animationDuration={1000} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
