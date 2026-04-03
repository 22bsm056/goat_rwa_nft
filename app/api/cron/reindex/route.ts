import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

/**
 * Off-chain indexer stub: call from Vercel cron or after txs.
 * Production: subscribe to Alchemy/Infura websockets for TransferSingle.
 */
export async function POST(req: Request) {
  const secret = req.headers.get("x-cron-secret")
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = (await req.json().catch(() => ({}))) as {
    propertyId?: string
    chainPropertyId?: number
    soldDelta?: number
    volumeUsdt?: number
  }

  if (body.propertyId && body.soldDelta != null) {
    await prisma.property.update({
      where: { id: body.propertyId },
      data: {
        currentSupplySold: { increment: body.soldDelta },
        totalVolumeUsdt: body.volumeUsdt != null ? { increment: body.volumeUsdt } : undefined,
      },
    })
  }

  return NextResponse.json({ ok: true, message: "Indexer tick (stub)" })
}
