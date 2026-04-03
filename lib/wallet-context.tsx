"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

type WalletContextValue = {
  address: string | null
  chainId: number | null
  connect: () => Promise<void>
  disconnect: () => void
  status: "idle" | "connecting" | "connected"
  /** true after initial eth_accounts probe */
  ready: boolean
}

const WalletContext = createContext<WalletContextValue | null>(null)

function getEthereum() {
  return typeof window !== "undefined" ? window.ethereum : undefined
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [status, setStatus] = useState<WalletContextValue["status"]>("idle")
  const [ready, setReady] = useState(false)

  const refreshChain = useCallback(async () => {
    const eth = getEthereum()
    if (!eth) return
    const cid = await eth.request({ method: "eth_chainId" })
    setChainId(Number.parseInt(String(cid), 16))
  }, [])

  const connect = useCallback(async () => {
    const eth = getEthereum()
    if (!eth) throw new Error("ウォレットが見つかりません（MetaMask 等をインストールしてください）")
    setStatus("connecting")
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[]
      setAddress(accounts[0] ?? null)
      await refreshChain()
      setStatus("connected")
    } catch {
      setStatus("idle")
      throw new Error("接続がキャンセルされました")
    }
  }, [refreshChain])

  const disconnect = useCallback(() => {
    setAddress(null)
    setChainId(null)
    setStatus("idle")
  }, [])

  useEffect(() => {
    const eth = getEthereum()
    if (!eth) {
      queueMicrotask(() => setReady(true))
      return
    }
    const onAccounts = (...args: unknown[]) => {
      const accs = args[0] as string[] | undefined
      setAddress(accs?.[0] ?? null)
      setStatus(accs?.[0] ? "connected" : "idle")
    }
    const onChain = () => {
      void refreshChain()
    }
    eth.on?.("accountsChanged", onAccounts)
    eth.on?.("chainChanged", onChain)
    void eth
      .request({ method: "eth_accounts" })
      .then((accs: string[]) => {
        if (accs?.[0]) {
          setAddress(accs[0])
          setStatus("connected")
          void refreshChain()
        }
      })
      .finally(() => setReady(true))
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts)
      eth.removeListener?.("chainChanged", onChain)
    }
  }, [refreshChain])

  const value = useMemo(
    () => ({ address, chainId, connect, disconnect, status, ready }),
    [address, chainId, connect, disconnect, status, ready]
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error("WalletProvider が必要です")
  return ctx
}
