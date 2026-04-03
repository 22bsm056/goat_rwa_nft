import type { Metadata, Viewport } from 'next'
import { Noto_Sans_JP, Geist_Mono, Syne } from 'next/font/google'
import localFont from 'next/font/local'
import { ThemeProvider } from '@/components/theme-provider'
import { Web3Provider } from '@/components/web3-provider'
import { Toaster } from '@/components/ui/sonner'

import './globals.css'

const _notoSansJP = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-sans-jp' })
const _geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const _syne = Syne({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
})

const manuka = localFont({
  src: '../public/assets/font/manuka-condensed-bold.woff2',
  variable: '--font-manuka',
  weight: '700',
  style: 'normal',
})

export const metadata: Metadata = {
  title: 'Goat RWA Protocol | ウズベキスタン不動産・太陽光RWA投資',
  description: 'ウズベキスタン不動産・太陽光発電NFTトークン化プラットフォーム。DAO統治・USDT配当。',
}

export const viewport: Viewport = {
  themeColor: '#0171e3',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body
        className={`${_notoSansJP.variable} ${_geistMono.variable} ${_syne.variable} ${manuka.variable} font-sans antialiased bg-white text-nah-ink`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <Web3Provider>
            {children}
            <Toaster richColors position="top-center" />
          </Web3Provider>
        </ThemeProvider>
      </body>
    </html>
  )
}
