import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function verifyAdminRequest(req: Request): Promise<{ ok: boolean; identity?: string }> {
  const auth = req.headers.get("authorization")
  const apiKey = process.env.ADMIN_API_KEY
  if (apiKey && auth === `Bearer ${apiKey}`) {
    return { ok: true, identity: "api-key" }
  }

  const session = await getServerSession(authOptions)
  if (session?.user?.role === "ADMIN") {
    return { ok: true, identity: session.user.email ?? "admin-session" }
  }

  return { ok: false }
}

export async function writeAudit(address: string, action: string, txHash?: string, meta?: Record<string, unknown>) {
  await prisma.auditLog.create({
    data: {
      address,
      action,
      txHash: txHash ?? null,
      meta: meta ? JSON.stringify(meta) : null,
    },
  })
}

export async function ensureProtocolSettings() {
  const row = await prisma.protocolSettings.findUnique({ where: { id: 1 } })
  if (!row) {
    await prisma.protocolSettings.create({
      data: { id: 1, managementFeePct: 10, saasFeePct: 5, taxRatePct: 0 },
    })
  }
}
