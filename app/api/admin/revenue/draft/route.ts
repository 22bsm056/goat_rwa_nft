import { NextResponse } from "next/server"
import { verifyAdminRequest, writeAudit, ensureProtocolSettings } from "@/lib/api-admin"
import { computeDeductions } from "@/lib/revenue"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"

export async function POST(req: Request) {
  if (!(await rateLimitAllow(`admin:${clientIp(req)}`, 30, 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await ensureProtocolSettings()

  const body = (await req.json()) as {
    propertyId: string
    localCurrency?: string
    localAmount: number
    grossUsd?: number
    periodLabel?: string
  }

  if (!body.propertyId || body.localAmount == null) {
    return NextResponse.json({ error: "propertyId and localAmount required" }, { status: 400 })
  }

  const settings = await prisma.protocolSettings.findUnique({ where: { id: 1 } })
  const grossUsd = body.grossUsd ?? body.localAmount
  const d = computeDeductions({
    grossUsd,
    managementFeePct: settings?.managementFeePct ?? 10,
    saasFeePct: settings?.saasFeePct ?? 5,
    taxPct: settings?.taxRatePct ?? 0,
  })

  const draft = await prisma.oracleDraft.create({
    data: {
      propertyId: body.propertyId,
      localCurrency: body.localCurrency ?? "UZS",
      localAmount: body.localAmount,
      usdManagement: d.usdManagement,
      usdSaas: d.usdSaas,
      usdTax: d.usdTax,
      netUsd: d.netUsd,
      periodLabel: body.periodLabel,
      status: "DRAFT",
    },
  })

  await writeAudit(v.identity ?? "admin", "Revenue draft saved", undefined, { draftId: draft.id })

  return NextResponse.json({ draft })
}
