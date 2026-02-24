/*
  Warnings:

  - You are about to drop the column `key` on the `rateLimit` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[identifier]` on the table `rateLimit` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `identifier` to the `rateLimit` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "rateLimit_key_key";

-- AlterTable
ALTER TABLE "rateLimit" DROP COLUMN "key",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "identifier" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "count" SET DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "rateLimit_identifier_key" ON "rateLimit"("identifier");
