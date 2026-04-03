"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { WalletConnectButton } from '@/components/wallet-connect-button'
import { Button } from '@/components/ui/button'

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled ? 'bg-black/90 backdrop-blur-md py-3' : 'bg-transparent py-6'
      }`}
      id="header"
    >
      <div className="container mx-auto px-4 md:px-12 flex items-center justify-between">
        <h1 className="flex items-center">
          <Link href="/" className="text-white hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-2">
               <div className="flex h-8 w-8 items-center justify-center bg-white">
                <span className="font-display text-xs font-bold text-black">G</span>
              </div>
              <span className="font-manuka text-2xl tracking-[0.1em] uppercase hidden sm:block">Goat RWA</span>
            </div>
          </Link>
        </h1>

        <nav className="hidden lg:flex items-center">
          <ul className="flex items-center space-x-8 text-[10px] font-bold tracking-[0.2em] uppercase">
            <li>
              <a href="#features" className="text-white/70 hover:text-white transition-colors">Features</a>
            </li>
            <li>
              <a href="#how-it-works" className="text-white/70 hover:text-white transition-colors">How it works</a>
            </li>
            <li>
              <a href="#projects" className="text-white/70 hover:text-white transition-colors">Projects</a>
            </li>
            <li>
              <a href="#company" className="text-white/70 hover:text-white transition-colors">Company</a>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/signin">
            <Button variant="ghost" size="sm" className="hidden md:flex text-white/80 hover:text-white hover:bg-white/10 text-[10px] tracking-[0.1em] uppercase font-bold">
              My Page
            </Button>
          </Link>
          <WalletConnectButton />
          
          <button className="lg:hidden text-white p-2" aria-label="Menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="10" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
