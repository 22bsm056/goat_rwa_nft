import GoatRWANFT from "@/lib/abis/GoatRWANFT.json"
import GoatMarketplace from "@/lib/abis/GoatMarketplace.json"
import DividendVault from "@/lib/abis/DividendVault.json"
import GoatGovernance from "@/lib/abis/GoatGovernance.json"
import MockUSDT from "@/lib/abis/MockUSDT.json"
import GoatToken from "@/lib/abis/GoatToken.json"
import GoatSBT from "@/lib/abis/GoatSBT.json"

export const abis = {
  goatRWANFT: GoatRWANFT.abi,
  marketplace: GoatMarketplace.abi,
  dividendVault: DividendVault.abi,
  governance: GoatGovernance.abi,
  usdt: MockUSDT.abi,
  goatToken: GoatToken.abi,
  goatSBT: GoatSBT.abi,
} as const

type ChainContracts = {
  goatRWANFT: `0x${string}`
  marketplace: `0x${string}`
  dividendVault: `0x${string}`
  governance: `0x${string}`
  usdt: `0x${string}`
  goatToken: `0x${string}`
  /** Zero address disables SBT reads in UI (local dev only). */
  sbt: `0x${string}`
  treasury: `0x${string}`
}

const zero = "0x0000000000000000000000000000000000000000" as const

function addr(env: string | undefined, fallback: string): `0x${string}` {
  const v = env && env.length > 0 ? env : fallback
  return v as `0x${string}`
}

/** Fallbacks match `contracts/scripts/deploy.ts` against a fresh `npx hardhat node` (chain 31337), deployment order fixed. */
const LOCAL: ChainContracts = {
  usdt: addr(process.env.NEXT_PUBLIC_USDT_ADDRESS, "0x5FbDB2315678afecb367f032d93F642f64180aa3"),
  goatToken: addr(process.env.NEXT_PUBLIC_GOAT_TOKEN_ADDRESS, "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"),
  sbt: addr(process.env.NEXT_PUBLIC_SBT_CONTRACT_ADDRESS, "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"),
  goatRWANFT: addr(process.env.NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS, "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9"),
  marketplace: addr(process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS, "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9"),
  dividendVault: addr(process.env.NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS, "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853"),
  governance: addr(process.env.NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS, "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6"),
  treasury: addr(process.env.NEXT_PUBLIC_TREASURY_ADDRESS, "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"),
}

const SEPOLIA: ChainContracts = {
  goatRWANFT: addr(process.env.NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS, zero),
  marketplace: addr(process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS, zero),
  dividendVault: addr(process.env.NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS, zero),
  governance: addr(process.env.NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS, zero),
  usdt: addr(process.env.NEXT_PUBLIC_USDT_ADDRESS, "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238"),
  goatToken: addr(process.env.NEXT_PUBLIC_GOAT_TOKEN_ADDRESS, zero),
  sbt: addr(process.env.NEXT_PUBLIC_SBT_CONTRACT_ADDRESS, zero),
  treasury: addr(process.env.NEXT_PUBLIC_TREASURY_ADDRESS, zero),
}

export const CONTRACTS_BY_CHAIN: Record<number, ChainContracts> = {
  31337: LOCAL,
  11155111: SEPOLIA,
}

export function getContracts(chainId: number): ChainContracts {
  return CONTRACTS_BY_CHAIN[chainId] ?? LOCAL
}

function isZero(a: string) {
  return a.toLowerCase() === zero
}

/**
 * Production-safe address resolver.
 * - In production, do NOT silently fall back to Hardhat defaults.
 * - For Sepolia/Mainnet deployments, require explicit env addresses for non-token contracts.
 */
export function getContractsStrict(chainId: number): ChainContracts {
  const c = CONTRACTS_BY_CHAIN[chainId]
  if (!c) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Unsupported chainId: ${chainId}`)
    }
    return LOCAL
  }

  if (process.env.NODE_ENV === "production") {
    // Require all core protocol contract addresses to be set (non-zero).
    const required = [
      "goatRWANFT",
      "marketplace",
      "dividendVault",
      "governance",
      "goatToken",
      "sbt",
      "treasury",
    ] as const
    for (const k of required) {
      if (isZero(c[k])) throw new Error(`Missing contract address for ${k} on chain ${chainId}`)
    }
  }

  return c
}

export const USDT_DECIMALS = 6
