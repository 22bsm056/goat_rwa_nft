"use client"

import React from 'react'
import { BarChart3, Shield, Globe, Coins } from 'lucide-react'

const Architecture: React.FC = () => {
  return (
    <section className="bg-nah-mist py-40 px-4 md:px-12 border-y border-nah-line" id="architecture">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-24">
           <span className="nah-section-label mb-4 block">Architecture</span>
           <h2 className="text-4xl md:text-5xl font-manuka uppercase tracking-widest text-nah-ink">
              Protocol Configuration
           </h2>
           <p className="mt-6 text-nah-ink/50 text-sm md:text-base tracking-[0.1em] font-medium max-w-xl mx-auto">
             A dual-layer approach combining off-chain real-world auditing with on-chain cryptographic verification.
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           {[
             { icon: BarChart3, title: "Oracle Layer", desc: "現地の収益・経費データをオフチェーンから取り込み、スマートコントラクトへ反映" },
             { icon: Shield, title: "Smart Contract", desc: "NFT発行、配当分配、ガバナンス投票をPolygon上で自動実行" },
             { icon: Globe, title: "DAO Governance", desc: "NFTホルダーによる民主的な意思決定。修繕・新規投資の提案と投票" },
             { icon: Coins, title: "USDT Distribution", desc: "確定した配当額をUSDTで自動分配。ウォレットへ直接送金" },
           ].map((item, i) => (
             <div key={item.title} className="group p-10 bg-white border border-nah-line hover:border-primary transition-all duration-500 hover:shadow-[0_20px_40px_-5px_rgba(0,0,0,0.05)]">
               <div className="mb-8 flex h-12 w-12 items-center justify-center bg-nah-mist group-hover:bg-primary transition-all duration-500">
                 <item.icon className="h-5 w-5 text-nah-ink group-hover:text-white transition-all duration-500" />
               </div>
               <h3 className="text-lg font-bold text-nah-ink uppercase tracking-tight mb-4">{item.title}</h3>
               <p className="text-xs leading-relaxed text-nah-ink/40 font-medium tracking-wide">{item.desc}</p>
             </div>
           ))}
        </div>
      </div>
    </section>
  )
}

export default Architecture
