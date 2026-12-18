-- AlterTable
ALTER TABLE "MaintenanceIssue" ADD COLUMN     "resolutionImageUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "resolutionNotes" TEXT,
ADD COLUMN     "resolvedAt" TIMESTAMP(3);
