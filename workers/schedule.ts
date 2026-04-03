import "dotenv/config"
import { indexerQueue, reconcileQueue } from "@/lib/queue"

async function main() {
  // Repeat intervals are configurable; defaults are safe for Sepolia staging.
  const indexEvery = process.env.INDEXER_REPEAT_MS ?? "30000"
  const reconcileEvery = process.env.RECONCILE_REPEAT_MS ?? "300000"

  await indexerQueue.add(
    "index-chain",
    {},
    { repeat: { every: Number(indexEvery) }, removeOnComplete: 100, removeOnFail: 100 }
  )
  await reconcileQueue.add(
    "reconcile",
    {},
    { repeat: { every: Number(reconcileEvery) }, removeOnComplete: 50, removeOnFail: 50 }
  )

  console.log("Scheduled jobs:", { indexEvery, reconcileEvery })
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

