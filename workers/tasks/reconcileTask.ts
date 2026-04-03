import { Contract, JsonRpcProvider } from "ethers"
import { prisma } from "@/lib/db"
import GoatMarketplace from "@/lib/abis/GoatMarketplace.json"

function must(name: string): string {
  const v = process.env[name]?.trim()
  if (!v) throw new Error(`Missing env ${name}`)
  return v
}

export async function runReconcileOnce() {
  const chainId = Number(process.env.CHAIN_ID ?? 11155111)
  const rpc = must("INDEXER_RPC_URL")
  const marketplaceAddr = must("INDEXER_MARKETPLACE_ADDRESS")

  const provider = new JsonRpcProvider(rpc, chainId)
  const market = new Contract(marketplaceAddr, GoatMarketplace.abi, provider)

  const props = await prisma.property.findMany({
    where: { chainPropertyId: { not: null } },
    select: { id: true, chainPropertyId: true, currentSupplySold: true },
  })

  for (const p of props) {
    const pid = Number(p.chainPropertyId)
    try {
      const listing = (await market.listings(pid)) as [bigint, bigint, bigint, boolean]
      const sold = Number(listing[2])
      if (sold !== p.currentSupplySold) {
        await prisma.integrityAlert.create({
          data: {
            chainId,
            kind: "SOLD_MISMATCH",
            payload: JSON.stringify({ propertyId: p.id, chainPropertyId: pid, dbSold: p.currentSupplySold, chainSold: sold }),
          },
        })
      }
    } catch (e) {
      await prisma.integrityAlert.create({
        data: {
          chainId,
          kind: "LISTING_READ_FAILED",
          payload: JSON.stringify({ propertyId: p.id, chainPropertyId: pid, error: String(e) }),
        },
      })
    }
  }
}

