-- DropIndex
DROP INDEX "Theme_storyId_name_key";

-- AlterTable
ALTER TABLE "Theme" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Theme_storyId_idx" ON "Theme"("storyId");
