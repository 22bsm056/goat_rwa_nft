import PropertyNFT from "@/lib/abis/PropertyNFT.json"
import PropertyStaking from "@/lib/abis/PropertyStaking.json"
import MockUSDC from "@/lib/abis/MockUSDC.json"

export const minimalRwaAbis = {
  propertyNFT: PropertyNFT.abi,
  propertyStaking: PropertyStaking.abi,
  usdc: MockUSDC.abi,
} as const

export type MinimalRwaContracts = {
  propertyNFT: `0x${string}`
  propertyStaking: `0x${string}`
  usdc: `0x${string}`
}

const zero = "0x0000000000000000000000000000000000000000" as const

function addr(env: string | undefined, fallback = zero): `0x${string}` {
  const v = env && env.length > 0 ? env : fallback
  return v as `0x${string}`
}

export function getMinimalRwaContracts(chainId: number): MinimalRwaContracts {
  if (chainId === 11155111) {
    return {
      propertyNFT: addr(process.env.NEXT_PUBLIC_PROPERTY_NFT_ADDRESS),
      propertyStaking: addr(process.env.NEXT_PUBLIC_PROPERTY_STAKING_ADDRESS),
      usdc: addr(process.env.NEXT_PUBLIC_USDC_ADDRESS),
    }
  }

  // This demo is Sepolia-first by requirement; on other chains we still read env.
  return {
    propertyNFT: addr(process.env.NEXT_PUBLIC_PROPERTY_NFT_ADDRESS),
    propertyStaking: addr(process.env.NEXT_PUBLIC_PROPERTY_STAKING_ADDRESS),
    usdc: addr(process.env.NEXT_PUBLIC_USDC_ADDRESS),
  }
}

export const USDC_DECIMALS = 6

export function assertMinimalRwaConfigured(c: MinimalRwaContracts) {
  const missing: string[] = []
  if (c.propertyNFT === zero) missing.push("NEXT_PUBLIC_PROPERTY_NFT_ADDRESS")
  if (c.propertyStaking === zero) missing.push("NEXT_PUBLIC_PROPERTY_STAKING_ADDRESS")
  if (c.usdc === zero) missing.push("NEXT_PUBLIC_USDC_ADDRESS")
  if (missing.length) {
    throw new Error(`Missing env: ${missing.join(", ")}`)
  }
}

