/** MetaMask / injected wallet: add + switch chain. */

export const CHAIN_HARDHAT = 31337
export const CHAIN_SEPOLIA = 11155111

function getEth() {
  return typeof window !== "undefined" ? window.ethereum : undefined
}

function preferredChainId(): number | null {
  const raw = process.env.NEXT_PUBLIC_WALLET_CHAIN_ID?.trim()
  if (!raw) return null
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? n : null
}

export function getPreferredChainId(): number | null {
  return preferredChainId()
}

export async function addAndSwitchChain(chainId: number): Promise<void> {
  const eth = getEth()
  if (!eth) throw new Error("ウォレットが見つかりません")

  const hex = `0x${chainId.toString(16)}`

  if (chainId === CHAIN_SEPOLIA) {
    const rpc =
      process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL?.trim() || "https://rpc.sepolia.org"
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] })
      return
    } catch (e: unknown) {
      const code = (e as { code?: number })?.code
      if (code !== 4902) throw e
    }
    await eth.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: hex,
          chainName: "Sepolia",
          nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
          rpcUrls: [rpc],
          blockExplorerUrls: ["https://sepolia.etherscan.io"],
        },
      ],
    })
    return
  }

  if (chainId === CHAIN_HARDHAT) {
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] })
      return
    } catch (e: unknown) {
      const code = (e as { code?: number })?.code
      if (code !== 4902) throw e
    }
    await eth.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: hex,
          chainName: "Hardhat Local",
          nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
          rpcUrls: ["http://127.0.0.1:8545"],
        },
      ],
    })
    return
  }

  await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] })
}

/** If NEXT_PUBLIC_WALLET_CHAIN_ID is set, switch MetaMask to that chain after connect. */
export async function switchToPreferredChainIfConfigured(): Promise<void> {
  const id = preferredChainId()
  if (id == null) return
  await addAndSwitchChain(id)
}
