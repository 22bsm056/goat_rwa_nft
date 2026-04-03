import { NextResponse } from "next/server"
import { verifyAdminRequest, writeAudit, ensureProtocolSettings } from "@/lib/api-admin"
import { uploadToIpfs } from "@/lib/ipfs"
import { prisma } from "@/lib/db"
import { clientIp, rateLimitAllow } from "@/lib/rate-limit-redis"

export async function POST(req: Request) {
  if (!(await rateLimitAllow(`admin:${clientIp(req)}`, 30, 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }
  const v = await verifyAdminRequest(req)
  if (!v.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  await ensureProtocolSettings()

  const form = await req.formData()
  const file = form.get("file")
  const propertyId = form.get("propertyId")?.toString() ?? null
  const label = form.get("label")?.toString() ?? "document"

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file required" }, { status: 400 })
  }

  const { cid, gatewayUrl } = await uploadToIpfs(file, label)

  const doc = await prisma.document.create({
    data: {
      propertyId: propertyId || undefined,
      label,
      cid,
      gatewayUrl,
      mimeType: file.type || "application/octet-stream",
    },
  })

  await writeAudit(v.identity ?? "admin", "Uploaded document", undefined, { docId: doc.id, cid, label })

  return NextResponse.json({ cid, gatewayUrl, id: doc.id })
}
