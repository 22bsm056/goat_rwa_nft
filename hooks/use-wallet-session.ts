"use client"

import { useEffect, useRef } from "react"

export function useWalletSession(address: string | undefined) {
  const logged = useRef<string | null>(null)

  useEffect(() => {
    if (!address || logged.current === address) return
    logged.current = address
    void fetch("/api/wallet/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "" }),
    }).catch(() => {})
  }, [address])
}
