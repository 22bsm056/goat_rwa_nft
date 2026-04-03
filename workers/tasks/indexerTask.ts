import { Contract, JsonRpcProvider } from "ethers"
import { prisma } from "@/lib/db"
import GoatMarketplace from "@/lib/abis/GoatMarketplace.json"
import DividendVault from "@/lib/abis/DividendVault.json"
import GoatRWANFT from "@/lib/abis/GoatRWANFT.json"

type IndexerEnv = {
  CHAIN_ID: number
  RPC_URL: string
  MARKETPLACE_ADDRESS: string
  DIVIDEND_VAULT_ADDRESS: string
  RWA_NFT_ADDRESS: string
}

function must(name: string): string {
  const v = process.env[name]?.trim()
  if (!v) throw new Error(`Missing env ${name}`)
  return v
}

function loadEnv(): IndexerEnv {
  const chainId = Number(process.env.CHAIN_ID ?? 11155111)
  return {
    CHAIN_ID: chainId,
    RPC_URL: must("INDEXER_RPC_URL"),
    MARKETPLACE_ADDRESS: must("INDEXER_MARKETPLACE_ADDRESS"),
    DIVIDEND_VAULT_ADDRESS: must("INDEXER_DIVIDEND_VAULT_ADDRESS"),
    RWA_NFT_ADDRESS: must("INDEXER_RWA_NFT_ADDRESS"),
  }
}

async function getCursor(chainId: number, contractKey: string): Promise<number> {
  const row = await prisma.chainCursor.findUnique({ where: { chainId_contractKey: { chainId, contractKey } } })
  if (row) return row.nextBlock
  const start = Number(process.env.INDEXER_START_BLOCK ?? 0)
  await prisma.chainCursor.create({ data: { chainId, contractKey, nextBlock: start } })
  return start
}

async function setCursor(chainId: number, contractKey: string, nextBlock: number) {
  await prisma.chainCursor.upsert({
    where: { chainId_contractKey: { chainId, contractKey } },
    create: { chainId, contractKey, nextBlock },
    update: { nextBlock },
  })
}

function json(v: unknown) {
  return JSON.stringify(v, (_, val) => (typeof val === "bigint" ? val.toString() : val))
}

async function indexMarketplacePurchases(env: IndexerEnv, provider: JsonRpcProvider, fromBlock: number, toBlock: number) {
  const market = new Contract(env.MARKETPLACE_ADDRESS, GoatMarketplace.abi, provider)
  const events = await market.queryFilter(market.filters.FractionsPurchased(), fromBlock, toBlock)

  for (const ev of events) {
    if (!("args" in ev)) continue
    const txHash = ev.transactionHash
    const logIndex = ev.index
    const blockNumber = ev.blockNumber
    const args = ev.args as unknown as {
      buyer: string
      propertyId: bigint
      amount: bigint
      totalCost: bigint
    }

    await prisma.chainEvent.upsert({
      where: { chainId_txHash_logIndex: { chainId: env.CHAIN_ID, txHash, logIndex } },
      create: {
        chainId: env.CHAIN_ID,
        txHash,
        logIndex,
        blockNumber,
        kind: "FractionsPurchased",
        address: ev.address,
        payload: json({
          buyer: args.buyer,
          propertyId: args.propertyId,
          amount: args.amount,
          totalCost: args.totalCost,
        }),
      },
      update: {},
    })

    const chainPropertyId = Number(args.propertyId)
    const prop = await prisma.property.findUnique({ where: { chainPropertyId } })
    if (prop) {
      await prisma.property.update({
        where: { id: prop.id },
        data: {
          currentSupplySold: { increment: Number(args.amount) },
          totalVolumeUsdt: { increment: Number(args.totalCost) / 1_000_000 },
        },
      })
    }
  }
}

async function indexVaultEvents(env: IndexerEnv, provider: JsonRpcProvider, fromBlock: number, toBlock: number) {
  const vault = new Contract(env.DIVIDEND_VAULT_ADDRESS, DividendVault.abi, provider)
  const revenue = await vault.queryFilter(vault.filters.RevenueSubmitted(), fromBlock, toBlock)
  const deposits = await vault.queryFilter(vault.filters.DividendDeposited(), fromBlock, toBlock)
  const claims = await vault.queryFilter(vault.filters.DividendClaimed(), fromBlock, toBlock)

  for (const ev of revenue) {
    if (!("args" in ev)) continue
    await prisma.chainEvent.upsert({
      where: { chainId_txHash_logIndex: { chainId: env.CHAIN_ID, txHash: ev.transactionHash, logIndex: ev.index } },
      create: {
        chainId: env.CHAIN_ID,
        txHash: ev.transactionHash,
        logIndex: ev.index,
        blockNumber: ev.blockNumber,
        kind: "RevenueSubmitted",
        address: ev.address,
        payload: json(ev.args),
      },
      update: {},
    })
  }

  for (const ev of deposits) {
    if (!("args" in ev)) continue
    await prisma.chainEvent.upsert({
      where: { chainId_txHash_logIndex: { chainId: env.CHAIN_ID, txHash: ev.transactionHash, logIndex: ev.index } },
      create: {
        chainId: env.CHAIN_ID,
        txHash: ev.transactionHash,
        logIndex: ev.index,
        blockNumber: ev.blockNumber,
        kind: "DividendDeposited",
        address: ev.address,
        payload: json(ev.args),
      },
      update: {},
    })
  }

  for (const ev of claims) {
    if (!("args" in ev)) continue
    await prisma.chainEvent.upsert({
      where: { chainId_txHash_logIndex: { chainId: env.CHAIN_ID, txHash: ev.transactionHash, logIndex: ev.index } },
      create: {
        chainId: env.CHAIN_ID,
        txHash: ev.transactionHash,
        logIndex: ev.index,
        blockNumber: ev.blockNumber,
        kind: "DividendClaimed",
        address: ev.address,
        payload: json(ev.args),
      },
      update: {},
    })
  }
}

async function indexNftMints(env: IndexerEnv, provider: JsonRpcProvider, fromBlock: number, toBlock: number) {
  const nft = new Contract(env.RWA_NFT_ADDRESS, GoatRWANFT.abi, provider)
  const mints = await nft.queryFilter(nft.filters.PropertyMinted(), fromBlock, toBlock)
  for (const ev of mints) {
    if (!("args" in ev)) continue
    await prisma.chainEvent.upsert({
      where: { chainId_txHash_logIndex: { chainId: env.CHAIN_ID, txHash: ev.transactionHash, logIndex: ev.index } },
      create: {
        chainId: env.CHAIN_ID,
        txHash: ev.transactionHash,
        logIndex: ev.index,
        blockNumber: ev.blockNumber,
        kind: "PropertyMinted",
        address: ev.address,
        payload: json(ev.args),
      },
      update: {},
    })
  }
}

export async function runIndexerOnce() {
  const env = loadEnv()
  const provider = new JsonRpcProvider(env.RPC_URL, env.CHAIN_ID)

  const latest = await provider.getBlockNumber()
  const batch = Math.max(100, Number(process.env.INDEXER_BATCH ?? 2_000))

  const keys = {
    marketplace: `marketplace:${env.MARKETPLACE_ADDRESS.toLowerCase()}`,
    vault: `vault:${env.DIVIDEND_VAULT_ADDRESS.toLowerCase()}`,
    nft: `nft:${env.RWA_NFT_ADDRESS.toLowerCase()}`,
  }

  for (const [kind, contractKey] of Object.entries(keys)) {
    let next = await getCursor(env.CHAIN_ID, contractKey)
    while (next <= latest) {
      const fromBlock = next
      const toBlock = Math.min(latest, fromBlock + batch)

      if (kind === "marketplace") await indexMarketplacePurchases(env, provider, fromBlock, toBlock)
      if (kind === "vault") await indexVaultEvents(env, provider, fromBlock, toBlock)
      if (kind === "nft") await indexNftMints(env, provider, fromBlock, toBlock)

      next = toBlock + 1
      await setCursor(env.CHAIN_ID, contractKey, next)
      console.log(`[${kind}] indexed blocks ${fromBlock}..${toBlock} (next=${next})`)
    }
  }
}

