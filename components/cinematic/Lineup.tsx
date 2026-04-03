"use client"

import React from 'react'
import { ArrowRight, Building2, Sun } from 'lucide-react'
import Link from 'next/link'

interface Project {
  name: string
  type: string
  location: string
  value: string
  nfts: string
  yield: string
  occupancy?: string | null
  image: string
}

const projects: Project[] = [
  {
    name: "タシケント市中心部マンション A棟",
    type: "不動産",
    location: "タシケント市",
    value: "$450,000",
    nfts: "100",
    yield: "9.4%",
    occupancy: "94%",
    image: "/assets/img/nature-within-thumnail_326_400.png"
  },
  {
    name: "サマルカンド太陽光発電所 Phase-1",
    type: "太陽光",
    location: "サマルカンド州",
    value: "$320,000",
    nfts: "80",
    yield: "8.8%",
    occupancy: null,
    image: "/assets/img/top-thumnail-suite.png"
  },
]

const Lineup: React.FC = () => {
  return (
    <section className="bg-black py-40 px-4 md:px-12" id="projects">
      <div className="container mx-auto max-w-[1400px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
          <div>
            <span className="text-white/40 text-[10px] tracking-[0.4em] uppercase mb-4 block animate-fade-in-up">Assets Overview</span>
            <h2 className="text-white text-5xl md:text-8xl font-sans uppercase tracking-tight leading-none animate-reveal">
              Portfolio <span className="text-white/10 ml-4 font-manuka">ポートフォリオ</span>
            </h2>
          </div>
          <Link href="/dashboard" className="group flex items-center gap-4 text-white text-[10px] tracking-[0.3em] font-bold uppercase transition-all hover:opacity-60 animate-fade-in-up">
            Browse All Assets
            <div className="w-8 h-[1px] bg-white transition-all group-hover:w-12" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-24">
          {projects.map((proj, i) => (
            <div key={proj.name} className="group relative animate-fade-in-up" style={{ animationDelay: `${i * 0.2}s` }}>
              {/* Image Container */}
              <div className="relative aspect-[16/9] md:aspect-[3/2] overflow-hidden mb-10 bg-neutral-950">
                <span className="absolute top-8 left-8 z-20 bg-white text-black px-3 py-1 text-[9px] font-black tracking-widest uppercase rounded-sm translate-y-0 opacity-100 transition-all duration-700 group-hover:-translate-y-2 group-hover:opacity-0">
                  {proj.type}
                </span>
                
                <img
                  src={proj.image}
                  alt={proj.name}
                  className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-[1.5s] ease-out opacity-80 group-hover:opacity-100"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
              </div>

              {/* Info */}
              <div className="space-y-6 px-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-white/40 mb-2">
                     {proj.type === "不動産" ? <Building2 size={14} /> : <Sun size={14} />}
                     <span className="text-[10px] tracking-[0.2em] font-medium uppercase">{proj.location}, Uzbekistan</span>
                  </div>
                  <h3 className="text-white text-3xl font-bold tracking-tight uppercase group-hover:text-white/80 transition-colors">
                    {proj.name}
                  </h3>
                </div>
                
                <div className="grid grid-cols-3 gap-8 py-8 border-y border-white/10 uppercase tracking-widest text-[9px]">
                    <div>
                        <span className="text-white/20 block mb-2">Total Value</span>
                        <span className="text-white font-bold text-sm tracking-tight">{proj.value}</span>
                    </div>
                    <div>
                        <span className="text-white/20 block mb-2">NFT Supply</span>
                        <span className="text-white font-bold text-sm tracking-tight">{proj.nfts}</span>
                    </div>
                    <div>
                        <span className="text-white/20 block mb-2">{proj.occupancy ? "Occupancy" : "Target Yield"}</span>
                        <span className="text-primary font-bold text-sm tracking-tight">{proj.occupancy ?? proj.yield}</span>
                    </div>
                </div>
                
                <div className="pt-4 flex items-center justify-between">
                  <Link href="/dashboard" className="group/btn inline-flex items-center gap-3 text-white/50 text-[10px] tracking-[0.3em] font-bold uppercase hover:text-white transition-colors">
                    View Project Stats
                    <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                  <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-all duration-300">
                    <ArrowRight size={20} className="text-white group-hover:text-white transition-colors" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Lineup
