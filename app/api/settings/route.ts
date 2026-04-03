import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { verifyAdminRequest, ensureProtocolSettings } from "@/lib/api-admin"

export async function GET() {
  await ensureProtocolSettings()
  const s = await prisma.protocolSettings.findUnique({ where: { id: 1 } })
  return NextResponse.json({ settings: s })
}

export async function PATCH(req: Request) {
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await ensureProtocolSettings()

  const body = (await req.json()) as {
    managementFeePct?: number
    saasFeePct?: number
    taxRatePct?: number
    treasuryAddress?: string | null
  }

  const s = await prisma.protocolSettings.update({
    where: { id: 1 },
    data: {
      managementFeePct: body.managementFeePct,
      saasFeePct: body.saasFeePct,
      taxRatePct: body.taxRatePct,
      treasuryAddress: body.treasuryAddress,
    },
  })

  return NextResponse.json({ settings: s })
}
