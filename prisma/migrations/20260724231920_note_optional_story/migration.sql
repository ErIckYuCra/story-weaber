-- AlterTable
ALTER TABLE "Note" ALTER COLUMN "storyId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Note_storyId_idx" ON "Note"("storyId");
