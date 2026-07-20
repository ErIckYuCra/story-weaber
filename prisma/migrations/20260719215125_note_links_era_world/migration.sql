-- CreateTable
CREATE TABLE "NoteEra" (
    "noteId" TEXT NOT NULL,
    "eraId" TEXT NOT NULL,

    CONSTRAINT "NoteEra_pkey" PRIMARY KEY ("noteId","eraId")
);

-- CreateTable
CREATE TABLE "NoteWorldEntry" (
    "noteId" TEXT NOT NULL,
    "worldEntryId" TEXT NOT NULL,

    CONSTRAINT "NoteWorldEntry_pkey" PRIMARY KEY ("noteId","worldEntryId")
);

-- AddForeignKey
ALTER TABLE "NoteEra" ADD CONSTRAINT "NoteEra_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteEra" ADD CONSTRAINT "NoteEra_eraId_fkey" FOREIGN KEY ("eraId") REFERENCES "Era"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteWorldEntry" ADD CONSTRAINT "NoteWorldEntry_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteWorldEntry" ADD CONSTRAINT "NoteWorldEntry_worldEntryId_fkey" FOREIGN KEY ("worldEntryId") REFERENCES "WorldEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
