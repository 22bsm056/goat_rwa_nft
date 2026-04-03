"use client"

import React from 'react'
import { ArrowRight } from 'lucide-react'

const features = [
  {
    id: '01',
    title: '不動産トークン化',
    description: 'ウズベキスタンの優良不動産をNFT化。小口から参加可能な不動産投資を実現します。',
  },
  {
    id: '02',
    title: '太陽光発電投資',
    description: '中央アジアの豊富な日照を活かした太陽光発電所への投資。安定した売電収入を分配。',
  },
  {
    id: '03',
    title: '透明性とガバナンス',
    description: '全ての収益・経費データをオンチェーンで記録。NFTホルダーによるDAO投票で意思決定。',
  },
  {
    id: '04',
    title: 'USDT配当',
    description: 'スマートコントラクトによる自動分配。Oracle経由で確定した実績データに基づく正確な配当。',
  }
]

const About: React.FC = () => {
  return (
    <section className="bg-black text-white py-40 px-4 md:px-12" id="about">
      <div className="container mx-auto">
        <div className="relative h-[60vh] md:h-[80vh] w-full overflow-hidden rounded-sm mb-32 group">
          <video
            src="/assets/video/brandmovie.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover transform scale-105 group-hover:scale-110 transition-transform duration-[3s] ease-out opacity-60"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-center p-6">
            <div className="space-y-8 max-w-4xl">
              <span className="text-white/40 text-[10px] tracking-[0.4em] uppercase block animate-fade-in-up">The Protocol Philosophy</span>
              <h2 className="text-5xl md:text-8xl font-manuka uppercase tracking-tighter leading-[0.8] animate-reveal">
                NATURE<br /> & CAPITAL
              </h2>
              <p className="text-sm md:text-xl tracking-[0.2em] font-light leading-relaxed max-w-2xl mx-auto animate-fade-in-up">
                実物資産とブロックチェーンの融合。<br />
                中央アジアのポテンシャルを、世界中の投資家へ。
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-1px bg-white/10 border border-white/10">
          {features.map((feature, i) => (
            <div 
              key={feature.id} 
              className="group flex flex-col gap-10 p-10 bg-black hover:bg-neutral-900 transition-all duration-700 animate-fade-in-up"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="flex items-center gap-6">
                <span className="text-6xl font-manuka opacity-10 group-hover:opacity-40 group-hover:text-primary transition-all duration-700">
                  {feature.id}
                </span>
                <div className="h-[1px] flex-grow bg-white/10" />
              </div>
              
              <div className="space-y-6">
                <h3 className="text-xl font-bold tracking-tight leading-tight uppercase">
                  {feature.title}
                </h3>
                <p className="text-xs text-white/50 leading-relaxed tracking-wide font-medium">
                  {feature.description}
                </p>
              </div>

              <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between text-[10px] tracking-[0.3em] font-bold uppercase group-hover:text-white transition-colors">
                <span className="text-white/30 group-hover:text-white">Learn More</span>
                <ArrowRight size={16} className="text-white/20 group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default About
