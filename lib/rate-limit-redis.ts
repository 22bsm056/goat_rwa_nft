import Redis from "ioredis"

let client: Redis | null = null

function getRedis(): Redis | null {
  const url = process.env.REDIS_URL?.trim()
  if (!url) return null
  if (!client) {
    client = new Redis(url, { maxRetriesPerRequest: 2 })
  }
  return client
}

/**
 * Fixed-window counter rate limit. No-op when REDIS_URL is unset.
 * @returns true if request is allowed
 */
export async function rateLimitAllow(key: string, max: number, windowSec: number): Promise<boolean> {
  const r = getRedis()
  if (!r) return true
  try {
    const t = Math.floor(Date.now() / 1000)
    const w = Math.floor(t / windowSec)
    const redisKey = `rl:${key}:${w}`
    const n = await r.incr(redisKey)
    if (n === 1) await r.expire(redisKey, windowSec + 1)
    return n <= max
  } catch {
    return true
  }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown"
  return req.headers.get("x-real-ip")?.trim() || "unknown"
}
