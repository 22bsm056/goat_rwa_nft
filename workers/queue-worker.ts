import "dotenv/config"
import { Worker } from "bullmq"
import { getRedisConnection } from "@/lib/queue"
import { runIndexerOnce } from "@/workers/tasks/indexerTask"
import { runReconcileOnce } from "@/workers/tasks/reconcileTask"

async function main() {
  const connection = getRedisConnection()

  const indexer = new Worker(
    "indexer",
    async () => {
      await runIndexerOnce()
    },
    { connection }
  )

  const reconcile = new Worker(
    "reconcile",
    async () => {
      await runReconcileOnce()
    },
    { connection }
  )

  indexer.on("failed", (_, err) => console.error("indexer job failed", err))
  reconcile.on("failed", (_, err) => console.error("reconcile job failed", err))

  console.log("Queue workers started")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

