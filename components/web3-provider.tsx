"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { WalletProvider } from "@/lib/wallet-context"
import { SessionProvider } from "next-auth/react"

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
})

export function Web3Provider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <WalletProvider>{children}</WalletProvider>
      </SessionProvider>
    </QueryClientProvider>
  )
}
