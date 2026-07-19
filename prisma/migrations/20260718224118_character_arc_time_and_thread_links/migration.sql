-- AlterTable
ALTER TABLE "Character" ADD COLUMN     "arcChange" TEXT,
ADD COLUMN     "need" TEXT,
ADD COLUMN     "want" TEXT,
ADD COLUMN     "wound" TEXT;

-- AlterTable
ALTER TABLE "Scene" ADD COLUMN     "inWorldTime" TEXT;

-- CreateTable
CREATE TABLE "PlotThreadCharacter" (
    "plotThreadId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,

    CONSTRAINT "PlotThreadCharacter_pkey" PRIMARY KEY ("plotThreadId","characterId")
);

-- AddForeignKey
ALTER TABLE "PlotThreadCharacter" ADD CONSTRAINT "PlotThreadCharacter_plotThreadId_fkey" FOREIGN KEY ("plotThreadId") REFERENCES "PlotThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlotThreadCharacter" ADD CONSTRAINT "PlotThreadCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;
