import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"

/** Aggregated properties for marketplace — DB + optional on-chain id */
export async function GET(req: Request) {
  if (!(await rateLimitAllow(`public:${clientIp(req)}`, 100, 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }
  const list = await prisma.property.findMany({
    where: { status: { in: ["ACTIVE", "ON_CHAIN"] } },
    orderBy: { createdAt: "desc" },
    include: { documents: { take: 3 } },
  })

  return NextResponse.json({ properties: list })
}
