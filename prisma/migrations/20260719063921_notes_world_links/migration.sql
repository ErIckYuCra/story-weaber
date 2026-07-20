-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'idea',
ADD COLUMN     "resolved" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "NoteCharacter" (
    "noteId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,

    CONSTRAINT "NoteCharacter_pkey" PRIMARY KEY ("noteId","characterId")
);

-- CreateTable
CREATE TABLE "NotePlotThread" (
    "noteId" TEXT NOT NULL,
    "plotThreadId" TEXT NOT NULL,

    CONSTRAINT "NotePlotThread_pkey" PRIMARY KEY ("noteId","plotThreadId")
);

-- CreateTable
CREATE TABLE "NoteAct" (
    "noteId" TEXT NOT NULL,
    "actId" TEXT NOT NULL,

    CONSTRAINT "NoteAct_pkey" PRIMARY KEY ("noteId","actId")
);

-- CreateTable
CREATE TABLE "NoteEvent" (
    "noteId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,

    CONSTRAINT "NoteEvent_pkey" PRIMARY KEY ("noteId","eventId")
);

-- CreateTable
CREATE TABLE "WorldEntryScene" (
    "worldEntryId" TEXT NOT NULL,
    "sceneId" TEXT NOT NULL,

    CONSTRAINT "WorldEntryScene_pkey" PRIMARY KEY ("worldEntryId","sceneId")
);

-- CreateTable
CREATE TABLE "WorldEntryCharacter" (
    "worldEntryId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,

    CONSTRAINT "WorldEntryCharacter_pkey" PRIMARY KEY ("worldEntryId","characterId")
);

-- AddForeignKey
ALTER TABLE "NoteCharacter" ADD CONSTRAINT "NoteCharacter_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteCharacter" ADD CONSTRAINT "NoteCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotePlotThread" ADD CONSTRAINT "NotePlotThread_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotePlotThread" ADD CONSTRAINT "NotePlotThread_plotThreadId_fkey" FOREIGN KEY ("plotThreadId") REFERENCES "PlotThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteAct" ADD CONSTRAINT "NoteAct_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteAct" ADD CONSTRAINT "NoteAct_actId_fkey" FOREIGN KEY ("actId") REFERENCES "Act"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteEvent" ADD CONSTRAINT "NoteEvent_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteEvent" ADD CONSTRAINT "NoteEvent_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "HistoryEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorldEntryScene" ADD CONSTRAINT "WorldEntryScene_worldEntryId_fkey" FOREIGN KEY ("worldEntryId") REFERENCES "WorldEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorldEntryScene" ADD CONSTRAINT "WorldEntryScene_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorldEntryCharacter" ADD CONSTRAINT "WorldEntryCharacter_worldEntryId_fkey" FOREIGN KEY ("worldEntryId") REFERENCES "WorldEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorldEntryCharacter" ADD CONSTRAINT "WorldEntryCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;
