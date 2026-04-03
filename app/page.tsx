"use client"

import React from 'react'
import Header from '@/components/cinematic/Header'
import Hero from '@/components/cinematic/Hero'
import Lineup from '@/components/cinematic/Lineup'
import About from '@/components/cinematic/About'
import Architecture from '@/components/cinematic/Architecture'
import News from '@/components/cinematic/News'
import Footer from '@/components/cinematic/Footer'
import Ticker from '@/components/cinematic/Ticker'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black antialiased">
      <Ticker />
      <Header />
      
      <main>
        <Hero />
        <Lineup />
        <About />
        <Architecture />
        <News />
      </main>

      <Footer />
    </div>
  )
}
