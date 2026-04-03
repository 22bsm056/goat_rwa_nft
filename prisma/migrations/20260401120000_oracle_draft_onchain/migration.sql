-- AlterTable
ALTER TABLE "OracleDraft" ADD COLUMN     "onChainEpochId" INTEGER,
ADD COLUMN     "submitSnapshotBlock" INTEGER,
ADD COLUMN     "submitTxHash" TEXT,
ADD COLUMN     "depositTxHash" TEXT,
ADD COLUMN     "confirmedAt" TIMESTAMP(3);
