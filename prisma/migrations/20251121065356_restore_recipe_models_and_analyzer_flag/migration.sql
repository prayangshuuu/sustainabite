/*
  Warnings:

  - You are about to drop the column `createdAt` on the `GeneratedRecipe` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "RecipeTried" DROP CONSTRAINT "RecipeTried_generatedRecipeId_fkey";

-- DropIndex
DROP INDEX "GeneratedRecipe_createdAt_idx";

-- DropIndex
DROP INDEX "GeneratedRecipe_userId_idx";

-- DropIndex
DROP INDEX "RecipeTried_triedAt_idx";

-- DropIndex
DROP INDEX "RecipeTried_userId_idx";

-- AlterTable
ALTER TABLE "GeneratedRecipe" DROP COLUMN "createdAt",
ADD COLUMN     "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "RecipeTried" ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "SystemSettings" ADD COLUMN     "enableConsumptionAnalyzer" BOOLEAN NOT NULL DEFAULT true;

-- AddForeignKey
ALTER TABLE "RecipeTried" ADD CONSTRAINT "RecipeTried_generatedRecipeId_fkey" FOREIGN KEY ("generatedRecipeId") REFERENCES "GeneratedRecipe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
