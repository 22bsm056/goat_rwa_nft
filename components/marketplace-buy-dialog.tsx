"use client"

import { useEffect, useState } from "react"
import { Contract, ethers } from "ethers"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getContractsStrict, USDT_DECIMALS } from "@/lib/contracts"
import { useWallet } from "@/lib/wallet-context"
import { addAndSwitchChain, CHAIN_HARDHAT, CHAIN_SEPOLIA } from "@/lib/wallet-network"

import GoatMarketplace from "@/lib/abis/GoatMarketplace.json"
import GoatSBT from "@/lib/abis/GoatSBT.json"
import MockUSDT from "@/lib/abis/MockUSDT.json"

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  propertyId: number
  name: string
}

export function MarketplaceBuyDialog({ open, onOpenChange, propertyId, name }: Props) {
  const { address, chainId, connect } = useWallet()
  const [amount, setAmount] = useState("1")
  const [busy, setBusy] = useState(false)
  const [listingParsed, setListingParsed] = useState<{
    pricePerFraction: bigint
    totalFractions: bigint
    sold: bigint
    active: boolean
  } | null>(null)
  /** null = loading; true/false when SBT configured; true when SBT address zero (dev). */
  const [kycOk, setKycOk] = useState<boolean | null>(null)

  useEffect(() => {
    if (!open || typeof window === "undefined" || !window.ethereum) return
    const cid = chainId ?? CHAIN_HARDHAT
    const c = getContractsStrict(cid)
    const readOnly = new Contract(
      c.marketplace,
      GoatMarketplace.abi,
      new ethers.BrowserProvider(window.ethereum)
    )
    void readOnly
      .listings(propertyId)
      .then((r: unknown) => {
        const arr = r as [bigint, bigint, bigint, boolean]
        const [pricePerFraction, totalFractions, sold, active] = arr
        setListingParsed({ pricePerFraction, totalFractions, sold, active })
      })
      .catch(() => setListingParsed(null))
  }, [open, chainId, propertyId])

  useEffect(() => {
    if (!open || typeof window === "undefined" || !window.ethereum) return
    const cid = chainId ?? CHAIN_HARDHAT
    const c = getContractsStrict(cid)
    const zero = "0x0000000000000000000000000000000000000000"
    if (c.sbt.toLowerCase() === zero) {
      setKycOk(true)
      return
    }
    if (!address) {
      setKycOk(null)
      return
    }
    const sbt = new Contract(c.sbt, GoatSBT.abi, new ethers.BrowserProvider(window.ethereum))
    void sbt
      .isVerified(address)
      .then((v: boolean) => setKycOk(!!v))
      .catch(() => setKycOk(false))
  }, [open, chainId, address])

  const n = Math.max(1, parseInt(amount, 10) || 0)
  const totalCost = listingParsed ? listingParsed.pricePerFraction * BigInt(n) : BigInt(0)
  const fmt = (v: bigint) => ethers.formatUnits(v, USDT_DECIMALS)

  const onApproveAndBuy = async () => {
    if (!address) {
      await connect().catch(() => {})
      return
    }
    const eth = window.ethereum
    if (!eth) {
      toast.error("ウォレットを接続してください")
      return
    }
    const cid = chainId ?? CHAIN_HARDHAT
    if (cid !== CHAIN_HARDHAT && cid !== CHAIN_SEPOLIA) {
      toast.error("Hardhat (31337) または Sepolia に切り替えてください", {
        action: {
          label: "Sepolia",
          onClick: () => void addAndSwitchChain(CHAIN_SEPOLIA).catch(() => {}),
        },
      })
      return
    }
    if (!listingParsed?.active) {
      toast.error("リスティングがありません")
      return
    }
    const c0 = getContractsStrict(chainId ?? CHAIN_HARDHAT)
    if (
      c0.sbt.toLowerCase() !== "0x0000000000000000000000000000000000000000" &&
      kycOk === false
    ) {
      toast.error("KYC（SBT）が必要です。管理者による検証後に再度お試しください。")
      return
    }
    const c = getContractsStrict(cid)
    const cost = listingParsed.pricePerFraction * BigInt(n)
    setBusy(true)
    try {
      const provider = new ethers.BrowserProvider(eth)
      const signer = await provider.getSigner()
      const usdt = new Contract(c.usdt, MockUSDT.abi, signer)
      const market = new Contract(c.marketplace, GoatMarketplace.abi, signer)
      const tx1 = await usdt.approve(c.marketplace, cost)
      await tx1.wait()
      const tx2 = await market.buyFraction(propertyId, n)
      await tx2.wait()
      toast.success("購入が完了しました")
      onOpenChange(false)
    } catch (e) {
      console.error(e)
      toast.error("トランザクションが失敗しました")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>購入 — {name}</DialogTitle>
          <DialogDescription>
            プロパティID {propertyId}（オンチェーン）。USDTで一次販売を購入します。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="fractions">購入分数</Label>
            <Input
              id="fractions"
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          {listingParsed && (
            <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-mono">
              <div className="flex justify-between">
                <span className="text-muted-foreground">単価 / 1 fraction</span>
                <span>{fmt(listingParsed.pricePerFraction)} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">合計</span>
                <span>{fmt(totalCost)} USDT</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>販売済み</span>
                <span>
                  {listingParsed.sold.toString()} / {listingParsed.totalFractions.toString()}
                </span>
              </div>
            </div>
          )}
          {!listingParsed?.active && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              未リストまたは売切です。オンチェーンでは registerProperty → Active 化 → listProperty
              の後に購入できます（SBT で KYC 済みのウォレットのみミントされます）。
            </p>
          )}
          {address &&
            kycOk === false &&
            getContractsStrict(chainId ?? CHAIN_HARDHAT).sbt.toLowerCase() !==
              "0x0000000000000000000000000000000000000000" && (
              <p className="text-xs text-destructive">
                このチェーンでは購入前に KYC（SBT）が必要です。
              </p>
            )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            キャンセル
          </Button>
          <Button
            onClick={() => void onApproveAndBuy()}
            disabled={
              busy ||
              !listingParsed?.active ||
              kycOk === false ||
              (kycOk === null &&
                !!address &&
                getContractsStrict(chainId ?? CHAIN_HARDHAT).sbt.toLowerCase() !==
                  "0x0000000000000000000000000000000000000000")
            }
            className="bg-primary text-primary-foreground"
          >
            {busy ? "処理中…" : "承認して購入"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
