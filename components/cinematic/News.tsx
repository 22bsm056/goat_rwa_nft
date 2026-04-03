"use client"

import React from 'react'
import { ArrowRight, MessageSquare, Newspaper, Bell } from 'lucide-react'
import Link from 'next/link'

const news = [
  {
    date: "2026.04.12",
    tag: "Protocol",
    title: "Validator Staking V2 Launch in Central Asia Region",
    description: "ウズベキスタン太陽光発電所の収益分配アルゴリズムをV2にアップグレードしました。"
  },
  {
    date: "2026.03.28",
    tag: "Project",
    title: "New Property Acquisition: Tashkent Sky Residency B",
    description: "タシケント市中心部の新築レジデンスB棟のトークン化プロジェクトを開始します。"
  },
  {
    date: "2026.03.15",
    tag: "Media",
    title: "Reuters Features Goat RWA for Blockchain Transparency",
    description: "ロイター通信にて、ブロックチェーンを活用した実物資産投資の透明性向上の事例として掲載。"
  }
]

const News: React.FC = () => {
  return (
    <section className="bg-black py-40 px-4 md:px-12 border-t border-white/5" id="news">
      <div className="container mx-auto max-w-[1400px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
          <div>
            <span className="text-white/40 text-[10px] tracking-[0.4em] uppercase mb-4 block animate-fade-in-up">Latest Feed</span>
            <h2 className="text-white text-5xl md:text-8xl font-sans uppercase tracking-tight leading-none animate-reveal">
              Updates <span className="text-white/10 ml-4 font-manuka">ニュースルーム</span>
            </h2>
          </div>
          <Link href="#" className="group flex items-center gap-4 text-white text-[10px] tracking-[0.3em] font-bold uppercase transition-all hover:opacity-60 animate-fade-in-up">
            View All Stories
            <div className="w-8 h-[1px] bg-white transition-all group-hover:w-12" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-px bg-white/5 border border-white/5">
          {news.map((item, i) => (
            <div 
              key={item.title} 
              className="group flex flex-col md:flex-row items-start md:items-center justify-between p-10 md:p-14 bg-black hover:bg-[#0a0a0a] transition-all duration-700 animate-fade-in-up"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="flex items-center gap-12 mb-6 md:mb-0">
                  <div className="flex flex-col gap-1">
                      <span className="text-white/20 text-[10px] font-bold tracking-widest">{item.date}</span>
                      <span className="text-primary text-[10px] font-black tracking-[0.2em] uppercase">{item.tag}</span>
                  </div>
                  <div className="h-10 w-[1px] bg-white/10 hidden md:block" />
                  <div className="space-y-2 max-w-2xl">
                      <h3 className="text-white text-xl md:text-2xl font-bold tracking-tight uppercase group-hover:text-white/80 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-white/30 text-xs md:text-sm tracking-wide font-medium leading-relaxed">
                        {item.description}
                      </p>
                  </div>
              </div>

              <div className="flex items-center gap-4 text-[10px] tracking-[0.3em] font-bold uppercase text-white/20 group-hover:text-white transition-all">
                <span>Article</span>
                <div className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center group-hover:bg-white group-hover:border-white transition-all">
                   <ArrowRight size={16} className="text-white group-hover:text-black transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default News
