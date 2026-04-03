import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const propertyId = searchParams.get("propertyId")

  const rows = await prisma.dividendRecord.findMany({
    where: propertyId ? { propertyId } : undefined,
    orderBy: { createdAt: "desc" },
    take: 24,
  })

  return NextResponse.json({ history: rows })
}
