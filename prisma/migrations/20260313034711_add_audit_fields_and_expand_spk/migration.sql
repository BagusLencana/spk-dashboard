/*
  Warnings:

  - You are about to drop the column `title` on the `SPK` table. All the data in the column will be lost.
  - Added the required column `judulSpk` to the `SPK` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mulai` to the `SPK` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nilaiSpk` to the `SPK` table without a default value. This is not possible if the table is not empty.
  - Made the column `contractId` on table `SPK` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "SPKStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED');

-- DropForeignKey
ALTER TABLE "SPK" DROP CONSTRAINT "SPK_contractId_fkey";

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "createdByName" TEXT,
ADD COLUMN     "updatedById" TEXT,
ADD COLUMN     "updatedByName" TEXT;

-- AlterTable
ALTER TABLE "SPK" DROP COLUMN "title",
ADD COLUMN     "area" TEXT,
ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "createdByName" TEXT,
ADD COLUMN     "judulSpk" TEXT NOT NULL,
ADD COLUMN     "mulai" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "nilaiSpk" DECIMAL(18,2) NOT NULL,
ADD COLUMN     "progressSpk" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "purchaseRequest" TEXT,
ADD COLUMN     "realisasiAktual" DECIMAL(18,2) NOT NULL DEFAULT 0,
ADD COLUMN     "releaseOrder" TEXT,
ADD COLUMN     "selesaiActual" TIMESTAMP(3),
ADD COLUMN     "selesaiTarget" TIMESTAMP(3),
ADD COLUMN     "serviceAcceptance" TEXT,
ADD COLUMN     "statusSpk" "SPKStatus" NOT NULL DEFAULT 'IN_PROGRESS',
ADD COLUMN     "updatedById" TEXT,
ADD COLUMN     "updatedByName" TEXT,
ALTER COLUMN "contractId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Contract_createdById_idx" ON "Contract"("createdById");

-- CreateIndex
CREATE INDEX "Contract_updatedById_idx" ON "Contract"("updatedById");

-- CreateIndex
CREATE INDEX "SPK_departmentId_idx" ON "SPK"("departmentId");

-- CreateIndex
CREATE INDEX "SPK_contractId_idx" ON "SPK"("contractId");

-- CreateIndex
CREATE INDEX "SPK_judulSpk_idx" ON "SPK"("judulSpk");

-- CreateIndex
CREATE INDEX "SPK_statusSpk_idx" ON "SPK"("statusSpk");

-- CreateIndex
CREATE INDEX "SPK_createdById_idx" ON "SPK"("createdById");

-- CreateIndex
CREATE INDEX "SPK_updatedById_idx" ON "SPK"("updatedById");

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SPK" ADD CONSTRAINT "SPK_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SPK" ADD CONSTRAINT "SPK_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SPK" ADD CONSTRAINT "SPK_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
