import { config } from "dotenv"
import { resolve } from "node:path"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"

// Load repo root .env when seed is run via tsx (same vars as Next.js)
config({ path: resolve(process.cwd(), ".env") })

const prisma = new PrismaClient()

/**
 * Upserts the admin user from ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD.
 * Run: `npm run db:seed` — keeps login working without relying on bootstrap flags at runtime.
 */
async function ensureBootstrapAdmin() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase().trim()
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD ?? ""
  if (!email || !password) {
    console.log("Seed: skip admin upsert (set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD in .env)")
    return
  }
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, role: "ADMIN" },
    update: { passwordHash, role: "ADMIN" },
  })
  console.log(`Seed: upserted ADMIN user ${email}`)
}

async function main() {
  await prisma.protocolSettings.upsert({
    where: { id: 1 },
    create: { id: 1, managementFeePct: 10, saasFeePct: 5, taxRatePct: 2 },
    update: {},
  })

  await ensureBootstrapAdmin()

  const existing = await prisma.property.count()
  if (existing > 0) {
    console.log("Seed skipped: properties already exist")
    return
  }

  const p1 = await prisma.property.create({
    data: {
      id: "seed-tashkent",
      name: "タシケント市中心部マンション A棟",
      type: "REAL_ESTATE",
      location: "タシケント市, ウズベキスタン",
      totalValuationUsd: 450_000,
      nftTotalSupply: 100,
      yieldTargetPct: 9.4,
      monthlyReturnPct: 0.78,
      status: "ON_CHAIN",
      chainPropertyId: 1,
      currentSupplySold: 42,
      totalVolumeUsdt: 189_000,
    },
  })

  await prisma.property.create({
    data: {
      id: "seed-solar",
      name: "サマルカンド太陽光 Phase-1",
      type: "SOLAR",
      location: "サマルカンド州, ウズベキスタン",
      totalValuationUsd: 320_000,
      nftTotalSupply: 80,
      yieldTargetPct: 8.8,
      monthlyReturnPct: 0.73,
      status: "ON_CHAIN",
      chainPropertyId: 2,
      currentSupplySold: 55,
      totalVolumeUsdt: 176_000,
    },
  })

  await prisma.dividendRecord.createMany({
    data: [
      { propertyId: p1.id, chainId: 1, month: "2026-01", amountUsd: 3200 },
      { propertyId: p1.id, chainId: 1, month: "2026-02", amountUsd: 3150 },
      { propertyId: p1.id, chainId: 1, month: "2026-03", amountUsd: 3280 },
    ],
  })
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e)
    prisma.$disconnect()
    process.exit(1)
  })
