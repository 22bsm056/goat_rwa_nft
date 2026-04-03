"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Contract, ethers } from "ethers"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWallet } from "@/lib/wallet-context"
import { addAndSwitchChain, CHAIN_SEPOLIA } from "@/lib/wallet-network"
import { assertMinimalRwaConfigured, getMinimalRwaContracts, minimalRwaAbis, USDC_DECIMALS } from "@/lib/minimal-rwa"

function isAddress(v: string): v is `0x${string}` {
  return /^0x[0-9a-fA-F]{40}$/.test(v)
}

export default function RwaStakingDemoPage() {
  const { address, chainId, connect } = useWallet()
  const [busy, setBusy] = useState(false)

  const [mintQty, setMintQty] = useState("1")
  const [stakeSelection, setStakeSelection] = useState<Record<number, boolean>>({})
  const [unstakeSelection, setUnstakeSelection] = useState<Record<number, boolean>>({})
  const [fundAmount, setFundAmount] = useState("100") // USDC

  const [saleInfo, setSaleInfo] = useState<{
    mintPriceWei: bigint
    saleActive: boolean
    totalSupply: bigint
    maxSupply: bigint
  } | null>(null)

  const [ownedTokenIds, setOwnedTokenIds] = useState<number[]>([])
  const [stakedTokenIds, setStakedTokenIds] = useState<number[]>([])
  const [claimableRewards, setClaimableRewards] = useState<bigint>(0n)

  const [usdcUserBal, setUsdcUserBal] = useState<bigint>(0n)
  const [usdcStakingBal, setUsdcStakingBal] = useState<bigint>(0n)

  const configured = useMemo(() => {
    const cid = chainId ?? CHAIN_SEPOLIA
    const c = getMinimalRwaContracts(cid)
    return { cid, c }
  }, [chainId])

  const mkProvider = useCallback(() => {
    if (typeof window === "undefined" || !window.ethereum) return null
    return new ethers.BrowserProvider(window.ethereum)
  }, [])

  const refreshRead = useCallback(async () => {
    const provider = mkProvider()
    if (!provider) return
    const cid = chainId ?? CHAIN_SEPOLIA
    if (cid !== CHAIN_SEPOLIA) return

    const c = getMinimalRwaContracts(cid)
    try {
      assertMinimalRwaConfigured(c)
    } catch {
      // Not configured yet in .env
      return
    }

    const nft = new Contract(c.propertyNFT, minimalRwaAbis.propertyNFT, provider)
    const staking = new Contract(c.propertyStaking, minimalRwaAbis.propertyStaking, provider)
    const usdc = new Contract(c.usdc, minimalRwaAbis.usdc, provider)

    const [mintPriceWei, saleActive, totalSupply, maxSupply] = (await Promise.all([
      nft.mintPrice(),
      nft.saleActive(),
      nft.totalSupply(),
      nft.maxSupply(),
    ])) as [bigint, boolean, bigint, bigint]
    setSaleInfo({ mintPriceWei, saleActive, totalSupply, maxSupply })

    if (address && isAddress(address)) {
      const [owned, stakeInfo, userBal, stakingBal] = await Promise.all([
        nft.tokensOfOwner(address).catch(() => [] as bigint[]),
        staking.getStakeInfo(address).catch(() => [[], 0n] as [bigint[], bigint]),
        usdc.balanceOf(address).catch(() => 0n),
        usdc.balanceOf(c.propertyStaking).catch(() => 0n),
      ])
      setOwnedTokenIds((owned as bigint[]).map((x) => Number(x)))
      const [staked, claimable] = stakeInfo as [bigint[], bigint]
      setStakedTokenIds(staked.map((x) => Number(x)))
      setClaimableRewards(BigInt(claimable))
      setUsdcUserBal(BigInt(userBal))
      setUsdcStakingBal(BigInt(stakingBal))
    } else {
      const stakingBal = await usdc.balanceOf(c.propertyStaking).catch(() => 0n)
      setUsdcStakingBal(BigInt(stakingBal))
    }
  }, [address, chainId, mkProvider])

  useEffect(() => {
    void refreshRead()
  }, [refreshRead])

  const ensureConnectedSepolia = async () => {
    if (!address) await connect()
    const provider = mkProvider()
    if (!provider) throw new Error("No wallet")
    const cid = chainId ?? CHAIN_SEPOLIA
    if (cid !== CHAIN_SEPOLIA) {
      await addAndSwitchChain(CHAIN_SEPOLIA)
    }
    const c = getMinimalRwaContracts(CHAIN_SEPOLIA)
    assertMinimalRwaConfigured(c)
    const signer = await provider.getSigner()
    return { signer, c }
  }

  const onMint = async () => {
    setBusy(true)
    try {
      const { signer, c } = await ensureConnectedSepolia()
      const nft = new Contract(c.propertyNFT, minimalRwaAbis.propertyNFT, signer)
      const qty = Math.max(1, Number.parseInt(mintQty, 10) || 1)
      const price: bigint = await nft.mintPrice()
      const tx = await nft.publicMint(qty, { value: price * BigInt(qty) })
      await tx.wait()
      toast.success("Minted")
      await refreshRead()
    } catch (e) {
      console.error(e)
      toast.error("Mint failed")
    } finally {
      setBusy(false)
    }
  }

  const selectedToArray = (m: Record<number, boolean>) =>
    Object.entries(m)
      .filter(([, v]) => v)
      .map(([k]) => Number(k))
      .filter((n) => Number.isFinite(n))

  const onStake = async () => {
    const tokenIds = selectedToArray(stakeSelection)
    if (!tokenIds.length) {
      toast.error("Select at least one token")
      return
    }
    setBusy(true)
    try {
      const { signer, c } = await ensureConnectedSepolia()
      const nft = new Contract(c.propertyNFT, minimalRwaAbis.propertyNFT, signer)
      const staking = new Contract(c.propertyStaking, minimalRwaAbis.propertyStaking, signer)
      const tx1 = await nft.setApprovalForAll(c.propertyStaking, true)
      await tx1.wait()
      const tx2 = await staking.stake(tokenIds)
      await tx2.wait()
      toast.success("Staked")
      setStakeSelection({})
      await refreshRead()
    } catch (e) {
      console.error(e)
      toast.error("Stake failed")
    } finally {
      setBusy(false)
    }
  }

  const onUnstake = async () => {
    const tokenIds = selectedToArray(unstakeSelection)
    if (!tokenIds.length) {
      toast.error("Select at least one staked token")
      return
    }
    setBusy(true)
    try {
      const { signer, c } = await ensureConnectedSepolia()
      const staking = new Contract(c.propertyStaking, minimalRwaAbis.propertyStaking, signer)
      const tx = await staking.withdraw(tokenIds)
      await tx.wait()
      toast.success("Unstaked (auto-claimed rewards)")
      setUnstakeSelection({})
      await refreshRead()
    } catch (e) {
      console.error(e)
      toast.error("Unstake failed")
    } finally {
      setBusy(false)
    }
  }

  const onClaim = async () => {
    setBusy(true)
    try {
      const { signer, c } = await ensureConnectedSepolia()
      const staking = new Contract(c.propertyStaking, minimalRwaAbis.propertyStaking, signer)
      const tx = await staking.claimRewards()
      await tx.wait()
      toast.success("Claimed rewards")
      await refreshRead()
    } catch (e) {
      console.error(e)
      toast.error("Claim failed")
    } finally {
      setBusy(false)
    }
  }

  const onFundRewards = async () => {
    setBusy(true)
    try {
      const { signer, c } = await ensureConnectedSepolia()
      const usdc = new Contract(c.usdc, minimalRwaAbis.usdc, signer)
      const staking = new Contract(c.propertyStaking, minimalRwaAbis.propertyStaking, signer)
      const amt = ethers.parseUnits(fundAmount || "0", USDC_DECIMALS)
      const tx1 = await usdc.approve(c.propertyStaking, amt)
      await tx1.wait()
      const tx2 = await staking.fundRewards(amt)
      await tx2.wait()
      toast.success("Funded staking rewards")
      await refreshRead()
    } catch (e) {
      console.error(e)
      toast.error("Fund failed (must be contract owner)")
    } finally {
      setBusy(false)
    }
  }

  const fmtUsdc = (v: bigint) => ethers.formatUnits(v, USDC_DECIMALS)

  const availableToStake = ownedTokenIds.filter((id) => !stakedTokenIds.includes(id))

  return (
    <div className="min-h-screen bg-nah-mist/50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:px-6 md:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="nah-section-label mb-1 text-[10px]">Sepolia demo</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-nah-ink">
            Minimal RWA NFT Staking Demo (Sepolia)
          </h1>
          <p className="text-sm text-muted-foreground">
            PropertyNFT (sale) + PropertyStaking (ERC-721 staking) + USDC rewards.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard">
            <Button variant="outline">Back to App</Button>
          </Link>
          <Button
            onClick={() => void (address ? refreshRead() : connect().then(refreshRead))}
            disabled={busy}
          >
            {address ? "Refresh" : "Connect Wallet"}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
          <CardDescription>
            This demo is Sepolia-first. Set env vars from `contracts/scripts/deploy-minimal.ts`.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Chain</div>
              <div className="font-mono">{chainId ?? "not connected"}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Wallet</div>
              <div className="font-mono truncate">{address ?? "not connected"}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">USDC balances</div>
              <div className="font-mono">you: {fmtUsdc(usdcUserBal)}</div>
              <div className="font-mono">staking: {fmtUsdc(usdcStakingBal)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="mint" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="mint">Mint</TabsTrigger>
          <TabsTrigger value="stake">Stake</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>

        <TabsContent value="mint" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>NFT Sale</CardTitle>
              <CardDescription>
                Mint PropertyNFTs (must be `saleActive`). Token metadata is served by the `baseURI`.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">saleActive</div>
                  <div className="font-mono">{saleInfo ? String(saleInfo.saleActive) : "—"}</div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">mintPrice (ETH)</div>
                  <div className="font-mono">
                    {saleInfo ? ethers.formatEther(saleInfo.mintPriceWei) : "—"}
                  </div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">supply</div>
                  <div className="font-mono">
                    {saleInfo ? `${saleInfo.totalSupply.toString()} / ${saleInfo.maxSupply.toString()}` : "—"}
                  </div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">your tokens</div>
                  <div className="font-mono">{ownedTokenIds.length}</div>
                </div>
              </div>

              <Separator />

              <div className="grid gap-2 max-w-xs">
                <Label htmlFor="mintQty">Quantity</Label>
                <Input id="mintQty" type="number" min={1} value={mintQty} onChange={(e) => setMintQty(e.target.value)} />
                <Button onClick={() => void onMint()} disabled={busy}>
                  Mint
                </Button>
                <p className="text-xs text-muted-foreground">
                  If you see “Missing env”, paste printed `NEXT_PUBLIC_*` addresses into root `.env` and restart `npm run dev`.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stake" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>NFT Staking</CardTitle>
              <CardDescription>
                Approve → Stake. Staked NFTs are held by the staking contract until withdrawn.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border p-3">
                  <div className="text-sm font-medium mb-2">Available to stake</div>
                  {availableToStake.length ? (
                    <div className="flex flex-wrap gap-2">
                      {availableToStake.map((id) => (
                        <label key={id} className="flex items-center gap-2 rounded-md border px-2 py-1 text-sm">
                          <input
                            type="checkbox"
                            checked={!!stakeSelection[id]}
                            onChange={(e) => setStakeSelection((s) => ({ ...s, [id]: e.target.checked }))}
                          />
                          <span className="font-mono">#{id}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No unstaked tokens.</p>
                  )}
                  <div className="mt-3">
                    <Button onClick={() => void onStake()} disabled={busy || !availableToStake.length}>
                      Stake selected
                    </Button>
                  </div>
                </div>

                <div className="rounded-md border p-3">
                  <div className="text-sm font-medium mb-2">Currently staked</div>
                  {stakedTokenIds.length ? (
                    <div className="flex flex-wrap gap-2">
                      {stakedTokenIds.map((id) => (
                        <label key={id} className="flex items-center gap-2 rounded-md border px-2 py-1 text-sm">
                          <input
                            type="checkbox"
                            checked={!!unstakeSelection[id]}
                            onChange={(e) => setUnstakeSelection((s) => ({ ...s, [id]: e.target.checked }))}
                          />
                          <span className="font-mono">#{id}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No staked tokens.</p>
                  )}
                  <div className="mt-3">
                    <Button variant="outline" onClick={() => void onUnstake()} disabled={busy || !stakedTokenIds.length}>
                      Unstake selected (auto-claim)
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>USDC Yield</CardTitle>
              <CardDescription>
                Rewards accrue over time per staked NFT. Claim anytime in USDC without unstaking.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">staked count</div>
                  <div className="font-mono">{stakedTokenIds.length}</div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">claimable</div>
                  <div className="font-mono">{fmtUsdc(claimableRewards)} USDC</div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs text-muted-foreground">staking balance</div>
                  <div className="font-mono">{fmtUsdc(usdcStakingBal)} USDC</div>
                </div>
              </div>
              <Button onClick={() => void onClaim()} disabled={busy || claimableRewards === 0n}>
                Claim rewards
              </Button>
              <p className="text-xs text-muted-foreground">
                If claim fails, the staking contract may be unfunded or you have no claimable rewards yet.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admin" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Admin funding</CardTitle>
              <CardDescription>
                The staking contract pays rewards from its own USDC balance. Owner pre-funds it with USDC.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-w-md">
              <div className="grid gap-2">
                <Label htmlFor="fund">Fund amount (USDC)</Label>
                <Input id="fund" value={fundAmount} onChange={(e) => setFundAmount(e.target.value)} />
              </div>
              <Button onClick={() => void onFundRewards()} disabled={busy}>
                Approve + fundRewards
              </Button>
              <p className="text-xs text-muted-foreground">
                This call requires the connected wallet to be the staking contract owner (deployer by default).
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}

