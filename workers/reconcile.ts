import "dotenv/config"
import { prisma } from "@/lib/db"
import { runReconcileOnce } from "@/workers/tasks/reconcileTask"

async function main() {
  await runReconcileOnce()
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

