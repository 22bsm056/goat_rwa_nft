"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Wallet } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import {
  addAndSwitchChain,
  CHAIN_HARDHAT,
  CHAIN_SEPOLIA,
  switchToPreferredChainIfConfigured,
} from "@/lib/wallet-network"
import { toast } from "sonner"

export function WalletConnectButton() {
  const { address, chainId, connect, disconnect, status } = useWallet()
  const wrongNetwork =
    address &&
    chainId != null &&
    chainId !== CHAIN_HARDHAT &&
    chainId !== CHAIN_SEPOLIA

  if (address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={`font-mono text-xs gap-2 border-border ${wrongNetwork ? "border-amber-500 text-amber-800 dark:text-amber-200" : ""}`}
          >
            <Wallet className="h-3.5 w-3.5" />
            {address.slice(0, 6)}…{address.slice(-4)}
            <span className="text-muted-foreground hidden sm:inline">{chainId ?? "—"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {wrongNetwork && (
            <div className="px-2 py-1.5 text-xs text-amber-700 dark:text-amber-400 max-w-[220px]">
              未対応ネットです。Sepolia か Hardhat (31337) に切り替えてください。
            </div>
          )}
          <DropdownMenuItem
            onClick={() =>
              void addAndSwitchChain(CHAIN_SEPOLIA).catch((e) =>
                toast.error(e instanceof Error ? e.message : "Sepolia 切替に失敗")
              )
            }
          >
            Sepolia に切り替え（テストネット）
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              void addAndSwitchChain(CHAIN_HARDHAT).catch((e) =>
                toast.error(
                  e instanceof Error
                    ? e.message
                    : "Hardhat 切替に失敗（ターミナルで npx hardhat node を起動してください）"
                )
              )
            }
          >
            Hardhat ローカル (31337)
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => disconnect()}>切断</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <Button
      size="sm"
      className="bg-nah-blue text-white hover:bg-nah-blue-dark"
      disabled={status === "connecting"}
      onClick={() =>
        void (async () => {
          try {
            await connect()
            await switchToPreferredChainIfConfigured()
          } catch {
            /* connect() already toasts via parent */
          }
        })()
      }
    >
      {status === "connecting" ? "接続中…" : "ウォレット接続"}
    </Button>
  )
}
