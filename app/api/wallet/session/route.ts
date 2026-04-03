import { PrismaClientInitializationError } from "@prisma/client/runtime/library"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function POST(req: Request) {
  const body = (await req.json()) as { address: string; userAgent?: string }
  if (!body.address) {
    return NextResponse.json({ error: "address required" }, { status: 400 })
  }

  try {
    const user = await prisma.user.upsert({
      where: { walletAddress: body.address.toLowerCase() },
      create: { walletAddress: body.address.toLowerCase() },
      update: {},
    })

    await prisma.walletSession.create({
      data: {
        userId: user.id,
        address: body.address.toLowerCase(),
        userAgent: body.userAgent ?? req.headers.get("user-agent") ?? undefined,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    if (e instanceof PrismaClientInitializationError) {
      return NextResponse.json(
        {
          ok: false,
          error: "database_unavailable",
          message:
            "Cannot reach Postgres. For Supabase, try the Session pooler URL (port 6543) with ?pgbouncer=true in DATABASE_URL, confirm the project is not paused, and check your network allows outbound DB traffic.",
        },
        { status: 503 }
      )
    }
    console.error(e)
    return NextResponse.json({ ok: false, error: "wallet_session_failed" }, { status: 500 })
  }
}
