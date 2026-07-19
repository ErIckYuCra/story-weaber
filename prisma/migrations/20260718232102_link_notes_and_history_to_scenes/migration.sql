-- AlterTable
ALTER TABLE "HistoryEvent" ADD COLUMN     "sceneId" TEXT;

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "sceneId" TEXT;

-- CreateIndex
CREATE INDEX "HistoryEvent_sceneId_idx" ON "HistoryEvent"("sceneId");

-- CreateIndex
CREATE INDEX "Note_sceneId_idx" ON "Note"("sceneId");

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEvent" ADD CONSTRAINT "HistoryEvent_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;
