"use client"

import React from 'react'
import { ArrowRight, Play } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const Hero: React.FC = () => {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black selection:bg-white selection:text-black">
      {/* Background Media */}
      <div className="absolute inset-0 z-0">
        <video
          src="/assets/video/brandmovie.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-60 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 md:px-0">
        <div className="mb-10 overflow-hidden">
          <div className="inline-flex items-center gap-3 rounded-none border border-white/10 bg-black/60 px-4 py-2 font-display text-[11px] font-black uppercase tracking-[0.2em] text-white/80 backdrop-blur-md animate-fade-in-up">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Infrastructure for Digital Inclusion
          </div>
        </div>
        
        <h1 className="text-white text-7xl md:text-[14rem] font-manuka leading-[0.8] tracking-tighter uppercase mb-12 animate-reveal">
          REAL WORLD<br /> 
          <span className="text-white/20">ASSETS</span><br />
          TOKENIZED.
        </h1>

        <div className="flex flex-col items-center gap-12 animate-fade-in-up">
          <p className="text-white text-sm md:text-xl tracking-[0.2em] max-w-3xl mx-auto leading-relaxed md:leading-loose font-bold uppercase">
             ウズベキスタンの不動産・太陽光発電。<br className="hidden md:block" />
             実物資産をブロックチェーンで再定義するプロトコル。
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-12">
            <Link href="/signin">
              <span className="group relative text-white text-sm tracking-[0.4em] font-black uppercase hover:text-white/60 transition-all">
                Enter Protocol
                <div className="absolute -bottom-1 left-0 w-full h-[1px] bg-white transform origin-right scale-x-0 transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </span>
            </Link>
            
            <Link href="/dashboard" className="flex items-center gap-4 group">
               <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:border-white transition-all duration-500 overflow-hidden">
                  <Play size={20} className="fill-white group-hover:fill-black text-white group-hover:text-black transition-colors ml-1" />
               </div>
               <span className="text-white text-[10px] tracking-[0.3em] font-bold uppercase transition-all group-hover:opacity-70">
                  View Showcase
               </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Indicators */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-8 z-10 px-8">
        <div className="flex flex-col gap-2 items-center">
            <span className="text-white/20 text-[9px] tracking-widest font-black uppercase">Current</span>
            <div className="w-[1px] h-8 bg-white" />
        </div>
        <div className="flex flex-col gap-2 items-center">
            <span className="text-white/20 text-[9px] tracking-widest font-black uppercase opacity-20 transition-opacity hover:opacity-100">Project</span>
            <div className="w-[1px] h-8 bg-white/10 hover:bg-white transition-all" />
        </div>
        <div className="flex flex-col gap-2 items-center">
            <span className="text-white/20 text-[9px] tracking-widest font-black uppercase opacity-20 transition-opacity hover:opacity-100">About</span>
            <div className="w-[1px] h-8 bg-white/10 hover:bg-white transition-all" />
        </div>
      </div>
    </section>
  )
}

export default Hero
