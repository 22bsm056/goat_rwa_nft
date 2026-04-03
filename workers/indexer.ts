import "dotenv/config"
import { prisma } from "@/lib/db"
import { runIndexerOnce } from "@/workers/tasks/indexerTask"

async function main() {
  await runIndexerOnce()
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

