-- AlterTable
ALTER TABLE "Theme" ADD COLUMN     "description" TEXT,
ADD COLUMN     "resolution" TEXT;

-- CreateTable
CREATE TABLE "ThemeAphorism" (
    "id" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThemeAphorism_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThemeRelationship" (
    "id" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "themeAId" TEXT NOT NULL,
    "themeBId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThemeRelationship_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ThemeAphorism_themeId_idx" ON "ThemeAphorism"("themeId");

-- CreateIndex
CREATE INDEX "ThemeRelationship_storyId_idx" ON "ThemeRelationship"("storyId");

-- AddForeignKey
ALTER TABLE "ThemeAphorism" ADD CONSTRAINT "ThemeAphorism_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeRelationship" ADD CONSTRAINT "ThemeRelationship_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeRelationship" ADD CONSTRAINT "ThemeRelationship_themeAId_fkey" FOREIGN KEY ("themeAId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeRelationship" ADD CONSTRAINT "ThemeRelationship_themeBId_fkey" FOREIGN KEY ("themeBId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;
