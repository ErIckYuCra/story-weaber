-- AlterTable
ALTER TABLE "Character" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "WorldEntry" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[];
