import { NextResponse } from "next/server"
import { verifyAdminRequest, writeAudit } from "@/lib/api-admin"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"
import { z } from "zod"

const bodySchema = z.object({
  submitTxHash: z.string().min(10),
  onChainEpochId: z.number().int().positive(),
  submitSnapshotBlock: z.number().int().nonnegative().optional(),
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
    return NextResponse.json({ error: "Invalid body", details: parsed.error.flatten() }, { status: 400 })
  }
  const { submitTxHash, onChainEpochId, submitSnapshotBlock } = parsed.data

  const draft = await prisma.oracleDraft.findUnique({ where: { id }, include: { property: true } })
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 })
  if (draft.status !== "DRAFT") {
    return NextResponse.json({ error: "Draft already confirmed" }, { status: 409 })
  }

  const updated = await prisma.oracleDraft.update({
    where: { id },
    data: {
      status: "CONFIRMED",
      submitTxHash,
      onChainEpochId,
      submitSnapshotBlock: submitSnapshotBlock ?? null,
      confirmedAt: new Date(),
      txStatus: "SUBMITTED",
    },
  })

  await writeAudit(v.identity ?? "admin", "Oracle revenue confirmed on-chain", submitTxHash, {
    draftId: id,
    onChainEpochId,
  })

  return NextResponse.json({ draft: updated })
}
