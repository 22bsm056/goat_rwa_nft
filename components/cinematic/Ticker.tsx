"use client"

import React from 'react'

const Ticker: React.FC = () => {
  return (
    <div className="w-full border-b border-white/10 bg-black px-4 py-2.5 text-[10px] font-bold tracking-[0.1em] text-white/50 md:px-12 flex justify-between items-center uppercase z-[60] relative">
      <div className="flex gap-6">
        <span>
            Total AUM: <strong className="text-white ml-1 font-black tracking-tight">$1,560,000 USDT</strong>
        </span>
        <span className="hidden md:block border-l border-white/10 pl-6">
            Active NFTs: <strong className="text-white font-black ml-1">360</strong>
        </span>
        <span className="hidden md:block border-l border-white/10 pl-6">
            Avg Yield: <strong className="text-primary font-black ml-1">9.2%</strong>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        <span className="text-[9px] tracking-[0.2em]">Polygon Mainnet</span>
      </div>
    </div>
  )
}

export default Ticker
