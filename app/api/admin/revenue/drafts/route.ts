import { NextResponse } from "next/server"
import { verifyAdminRequest } from "@/lib/api-admin"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"

export async function GET(req: Request) {
  if (!(await rateLimitAllow(`admin:${clientIp(req)}`, 30, 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status") ?? undefined
  const take = Math.min(100, Math.max(1, Number(searchParams.get("take") ?? 50)))

  const drafts = await prisma.oracleDraft.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take,
    include: { property: { select: { id: true, name: true, chainPropertyId: true } } },
  })

  return NextResponse.json({ drafts })
}
