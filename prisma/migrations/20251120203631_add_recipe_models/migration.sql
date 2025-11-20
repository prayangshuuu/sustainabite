-- CreateTable
CREATE TABLE "GeneratedRecipe" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "ingredientsUsed" JSONB NOT NULL,
    "instructions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedRecipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecipeTried" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "generatedRecipeId" TEXT NOT NULL,
    "triedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecipeTried_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GeneratedRecipe_userId_idx" ON "GeneratedRecipe"("userId");

-- CreateIndex
CREATE INDEX "GeneratedRecipe_createdAt_idx" ON "GeneratedRecipe"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RecipeTried_generatedRecipeId_key" ON "RecipeTried"("generatedRecipeId");

-- CreateIndex
CREATE INDEX "RecipeTried_userId_idx" ON "RecipeTried"("userId");

-- CreateIndex
CREATE INDEX "RecipeTried_triedAt_idx" ON "RecipeTried"("triedAt");

-- AddForeignKey
ALTER TABLE "GeneratedRecipe" ADD CONSTRAINT "GeneratedRecipe_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecipeTried" ADD CONSTRAINT "RecipeTried_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecipeTried" ADD CONSTRAINT "RecipeTried_generatedRecipeId_fkey" FOREIGN KEY ("generatedRecipeId") REFERENCES "GeneratedRecipe"("id") ON DELETE CASCADE ON UPDATE CASCADE;
