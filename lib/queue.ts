import { Queue } from "bullmq"
import IORedis from "ioredis"

export function getRedisConnection() {
  const url = process.env.REDIS_URL ?? "redis://127.0.0.1:6379"
  return new IORedis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  })
}

export const indexerQueue = new Queue("indexer", { connection: getRedisConnection() })
export const reconcileQueue = new Queue("reconcile", { connection: getRedisConnection() })

