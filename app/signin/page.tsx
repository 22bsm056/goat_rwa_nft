"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Mail, Wallet, ArrowRight, Loader2, ChevronLeft, Shield, Lock, Building2, Sun, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoadingEmail, setIsLoadingEmail] = useState(false)
  const [isLoadingWallet, setIsLoadingWallet] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoadingEmail(true)
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })
    setIsLoadingEmail(false)
    if (res?.ok) {
      setEmailSent(true)
      window.location.assign("/admin")
    } else {
      setEmailSent(false)
      alert("サインインに失敗しました（メール/パスワードを確認してください）")
    }
  }

  const handleWalletConnect = async (walletType: string) => {
    setIsLoadingWallet(walletType)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsLoadingWallet(null)
    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen bg-black text-white font-sans antialiased overflow-hidden">

      {/* ── Left: High-end Cinematic Panel ── */}
      <div className="relative hidden w-[60%] flex-col justify-between overflow-hidden lg:flex">
        <video
          src="/assets/video/brandmovie.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
        
        {/* Logo */}
        <div className="relative z-10 p-16">
          <Link href="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
            <div className="flex h-12 w-12 items-center justify-center bg-white">
              <span className="font-display text-lg font-bold text-black">G</span>
            </div>
            <span className="font-manuka text-3xl tracking-widest uppercase">Goat RWA</span>
          </Link>
        </div>

        {/* Narrative content */}
        <div className="relative z-10 flex flex-col justify-center px-24 pb-20">
          <div className="h-0.5 w-16 bg-white mb-8" />
          <h2 className="max-w-2xl font-manuka text-[6rem] leading-[0.85] tracking-tighter uppercase mb-10 animate-reveal">
            Architecture Of<br />
            <span className="text-white/40">Capital Distribution.</span>
          </h2>
          <p className="max-w-md text-white/50 text-base leading-relaxed tracking-wider mb-12 uppercase font-bold animate-fade-in-up">
            実物資産投資を、ブロックチェーンで再定義。<br />
            ウズベキスタンの不動産・太陽光発電、DAOによる透明な統治。
          </p>

          <div className="flex items-center gap-10 animate-fade-in-up">
            <div className="space-y-2">
                <span className="block text-white/20 text-[10px] tracking-widest uppercase">Audit</span>
                <span className="block text-white text-sm font-bold tracking-widest uppercase">Secured</span>
            </div>
            <div className="space-y-2">
                <span className="block text-white/20 text-[10px] tracking-widest uppercase">Market</span>
                <span className="block text-white text-sm font-bold tracking-widest uppercase">Live on Polygon</span>
            </div>
          </div>
        </div>

        {/* Cinematic Footer Info */}
        <div className="relative z-10 p-16 flex justify-between items-center text-[10px] tracking-widest text-white/20 font-bold uppercase">
          <span>Goat RWA Protocol — Version 1.0</span>
          <span>© 2026 Studio Goat</span>
        </div>
      </div>

      {/* ── Right: Minimalist Sign-in ── */}
      <div className="flex w-full flex-col items-center justify-center bg-[#0a0a0a] px-8 lg:w-[40%] border-l border-white/5 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        
        <div className="w-full max-w-sm relative z-10">
          {/* Back link */}
          <Link href="/" className="mb-12 inline-flex items-center gap-3 text-[10px] font-bold tracking-[0.3em] uppercase text-white/40 hover:text-white transition-colors">
            <ChevronLeft size={16} />
            Back to Home
          </Link>

          <div className="space-y-8 mb-12">
            <h1 className="text-4xl font-manuka tracking-widest uppercase">Sign In</h1>
            <p className="text-white/40 text-xs tracking-wider uppercase font-medium">Connect your wallet or use email access</p>
          </div>

          <Tabs defaultValue="wallet" className="w-full">
            <TabsList className="mb-10 flex h-14 w-full bg-white/5 p-1 rounded-none border border-white/10">
              <TabsTrigger
                value="wallet"
                className="flex-1 text-[10px] font-black tracking-[0.3em] uppercase data-[state=active]:bg-white data-[state=active]:text-black rounded-none"
              >
                Wallet
              </TabsTrigger>
              <TabsTrigger
                value="email"
                className="flex-1 text-[10px] font-black tracking-[0.3em] uppercase data-[state=active]:bg-white data-[state=active]:text-black rounded-none"
              >
                Access Key
              </TabsTrigger>
            </TabsList>

            {/* Wallet Integration */}
            <TabsContent value="wallet" className="space-y-4">
              {[
                { id: "metamask", label: "MetaMask", icon: Wallet },
                { id: "walletconnect", label: "WalletConnect", icon: Globe },
                { id: "coinbase", label: "Coinbase", icon: Shield },
              ].map((w) => (
                <button
                  key={w.id}
                  className="w-full h-16 flex items-center justify-between px-6 border border-white/10 bg-white/5 text-white hover:bg-white hover:text-black transition-all group"
                  onClick={() => handleWalletConnect(w.id)}
                  disabled={isLoadingWallet !== null}
                >
                  <span className="text-[10px] font-bold tracking-[0.3em] uppercase">{w.label}</span>
                  {isLoadingWallet === w.id ? (
                    <Loader2 className="h-4 w-4 animate-spin opacity-40" />
                  ) : (
                    <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  )}
                </button>
              ))}

              <p className="pt-10 text-center text-[9px] leading-relaxed text-white/20 tracking-[0.2em] font-bold uppercase">
                By connecting, you agree to the <br />
                <a href="#" className="text-white hover:underline underline-offset-4">Terms</a> and <a href="#" className="text-white hover:underline underline-offset-4">Privacy Policy</a>
              </p>
            </TabsContent>

            {/* Email Access */}
            <TabsContent value="email">
              {emailSent ? (
                <div className="flex flex-col items-center gap-8 py-10 text-center animate-fade-in-up">
                  <div className="flex h-20 w-20 items-center justify-center bg-white/5 border border-white/10">
                    <Mail className="h-8 w-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold tracking-widest uppercase">Verified</h3>
                    <p className="text-[10px] text-white/40 tracking-wider uppercase">Redirecting to management console...</p>
                  </div>
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                </div>
              ) : (
                <form onSubmit={handleEmailSignIn} className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40">Identity</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="YOU@EXAMPLE.COM"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-14 border-white/10 bg-white/5 text-white placeholder:text-white/10 focus-visible:ring-0 focus-visible:border-white rounded-none tracking-widest font-bold"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40">Credential</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-14 border-white/10 bg-white/5 text-white placeholder:text-white/10 focus-visible:ring-0 focus-visible:border-white rounded-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="h-14 w-full flex items-center justify-center gap-3 bg-white text-black text-[10px] font-black tracking-[0.4em] uppercase hover:bg-neutral-200 transition-colors disabled:opacity-50"
                    disabled={isLoadingEmail}
                  >
                    {isLoadingEmail ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Sign In
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <div className="pt-8 text-center">
                    <p className="text-[9px] text-white/30 tracking-[0.2em] font-bold uppercase">
                      New here? <a href="#" className="text-white hover:underline">Create Account</a>
                    </p>
                  </div>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
