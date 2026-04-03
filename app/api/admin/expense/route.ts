import { NextResponse } from "next/server"
import { verifyAdminRequest, writeAudit, ensureProtocolSettings } from "@/lib/api-admin"
import { prisma } from "@/lib/db"

export async function POST(req: Request) {
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await ensureProtocolSettings()

  const body = (await req.json()) as {
    propertyId: string
    category: string
    amountUsd: number
    note?: string
  }

  if (!body.propertyId || !body.category || body.amountUsd == null) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 })
  }

  const exp = await prisma.expense.create({
    data: {
      propertyId: body.propertyId,
      category: body.category,
      amountUsd: body.amountUsd,
      status: "PENDING_APPROVAL",
      note: body.note,
    },
  })

  await writeAudit(v.identity ?? "admin", "Expense submitted", undefined, { expenseId: exp.id })

  return NextResponse.json({ expense: exp })
}
