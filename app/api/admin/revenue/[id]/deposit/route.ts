import { NextResponse } from "next/server"
import { verifyAdminRequest, writeAudit } from "@/lib/api-admin"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"
import { z } from "zod"

const bodySchema = z.object({
  depositTxHash: z.string().min(10),
})

type Ctx = { params: Promise<{ id: string }> }

export async function POST(req: Request, ctx: Ctx) {
  if (!(await rateLimitAllow(`admin:${clientIp(req)}`, 30, 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await ctx.params
  const json = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 })
  }

  const draft = await prisma.oracleDraft.findUnique({ where: { id } })
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 })

  const updated = await prisma.oracleDraft.update({
    where: { id },
    data: {
      depositTxHash: parsed.data.depositTxHash,
      txStatus: "FUNDED",
    },
  })

  await writeAudit(v.identity ?? "admin", "Dividend epoch funded (deposit)", parsed.data.depositTxHash, {
    draftId: id,
  })

  return NextResponse.json({ draft: updated })
}
