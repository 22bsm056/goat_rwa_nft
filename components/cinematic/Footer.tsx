"use client"

import React from 'react'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

const Footer: React.FC = () => {
  return (
    <footer className="bg-black text-white py-32 px-4 md:px-12 border-t border-white/5">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-20 mb-24">
          <div className="col-span-1 lg:col-span-2 space-y-12">
            <Link href="/" className="flex items-center gap-4 group">
               <div className="flex h-10 w-10 items-center justify-center bg-white transition-transform group-hover:scale-110">
                <span className="font-display text-sm font-bold text-black uppercase">G</span>
              </div>
              <span className="font-manuka text-3xl tracking-[0.1em] uppercase">Goat RWA Protocol</span>
            </Link>
            <p className="text-white/30 text-sm max-w-sm uppercase tracking-[0.1em] leading-relaxed font-medium">
              Real world assets meet blockchain efficiency. <br />
              Invest in high-yield properties and solar energy through fractionalized NFTs.
            </p>
            
            <div className="flex items-center gap-2 text-primary text-[10px] tracking-[0.2em] font-black uppercase">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                Live on Polygon Mainnet
            </div>
          </div>
          
          <div>
            <h4 className="text-white/20 text-[10px] tracking-[0.4em] uppercase mb-10 font-bold">Platform</h4>
            <ul className="space-y-6 text-[10px] tracking-[0.2em] uppercase font-bold">
              <li><Link href="#projects" className="hover:text-primary transition-colors">Portofolio</Link></li>
              <li><Link href="#about" className="hover:text-primary transition-colors">Our Protocol</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Marketplace</Link></li>
              <li><Link href="/signin" className="hover:text-primary transition-colors">My Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white/20 text-[10px] tracking-[0.4em] uppercase mb-10 font-bold">Company</h4>
            <ul className="space-y-6 text-[10px] tracking-[0.2em] uppercase font-bold">
               <li><Link href="#" className="hover:text-primary transition-colors">利用規約</Link></li>
               <li><Link href="#" className="hover:text-primary transition-colors">プライバシーポリシー</Link></li>
               <li><Link href="#" className="hover:text-primary transition-colors">お問い合わせ</Link></li>
               <li><Link href="#" className="hover:text-primary transition-colors">Protocol Specs</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-white/10 text-[9px] tracking-[0.3em] uppercase font-bold">
            © 2026 GOAT RWA Protocol Ltd. All rights reserved.
          </p>
          <div className="flex gap-10 text-white/30 text-[10px] tracking-[0.2em] font-bold uppercase">
            <a href="#" className="hover:text-white transition-all transform hover:-translate-y-1">X</a>
            <a href="#" className="hover:text-white transition-all transform hover:-translate-y-1">Telegram</a>
            <a href="#" className="hover:text-white transition-all transform hover:-translate-y-1">Discord</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
