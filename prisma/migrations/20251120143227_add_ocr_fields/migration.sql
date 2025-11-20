-- AlterTable
ALTER TABLE "ImageUpload" ADD COLUMN     "detectedText" TEXT,
ADD COLUMN     "parsedData" JSONB;
