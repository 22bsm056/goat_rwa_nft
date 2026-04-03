import { NextResponse } from "next/server"
import { verifyAdminRequest } from "@/lib/api-admin"
import { prisma } from "@/lib/db"

export async function GET(req: Request) {
  const v = await verifyAdminRequest(req)
  if (!v.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const take = Math.min(Number(searchParams.get("take") ?? 50), 200)

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
  })

  return NextResponse.json({ logs })
}
