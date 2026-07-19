-- AlterTable
ALTER TABLE "HistoryEvent" ADD COLUMN     "eraId" TEXT;

-- CreateTable
CREATE TABLE "Era" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "position" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Era_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistoryEventCharacter" (
    "eventId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "HistoryEventCharacter_pkey" PRIMARY KEY ("eventId","characterId")
);

-- CreateTable
CREATE TABLE "HistoryEventThread" (
    "eventId" TEXT NOT NULL,
    "plotThreadId" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "HistoryEventThread_pkey" PRIMARY KEY ("eventId","plotThreadId")
);

-- CreateIndex
CREATE INDEX "Era_storyId_position_idx" ON "Era"("storyId", "position");

-- CreateIndex
CREATE INDEX "HistoryEvent_eraId_position_idx" ON "HistoryEvent"("eraId", "position");

-- AddForeignKey
ALTER TABLE "Era" ADD CONSTRAINT "Era_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEvent" ADD CONSTRAINT "HistoryEvent_eraId_fkey" FOREIGN KEY ("eraId") REFERENCES "Era"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEventCharacter" ADD CONSTRAINT "HistoryEventCharacter_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "HistoryEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEventCharacter" ADD CONSTRAINT "HistoryEventCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEventThread" ADD CONSTRAINT "HistoryEventThread_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "HistoryEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoryEventThread" ADD CONSTRAINT "HistoryEventThread_plotThreadId_fkey" FOREIGN KEY ("plotThreadId") REFERENCES "PlotThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;
