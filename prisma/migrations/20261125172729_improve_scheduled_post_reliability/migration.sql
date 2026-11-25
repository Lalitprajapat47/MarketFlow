-- AlterEnum
ALTER TYPE "PostStatus" ADD VALUE 'PROCESSING';

-- AlterTable
ALTER TABLE "scheduled_posts" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "processingStartedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "scheduled_posts_status_scheduledAt_idx" ON "scheduled_posts"("status", "scheduledAt");
