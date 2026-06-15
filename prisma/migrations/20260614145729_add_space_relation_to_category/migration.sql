/*
  Warnings:

  - A unique constraint covering the columns `[name,spaceId]` on the table `Category` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `spaceId` to the `Category` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Category_name_key";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "spaceId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Category_spaceId_idx" ON "Category"("spaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_spaceId_key" ON "Category"("name", "spaceId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;
