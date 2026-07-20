-- SceneCharacter: give it its own id, make sceneId nullable, SET NULL on scene delete
ALTER TABLE "SceneCharacter" DROP CONSTRAINT "SceneCharacter_sceneId_fkey";
ALTER TABLE "SceneCharacter" DROP CONSTRAINT "SceneCharacter_pkey";
ALTER TABLE "SceneCharacter" ADD COLUMN "id" TEXT;
UPDATE "SceneCharacter" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "SceneCharacter" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "SceneCharacter" ADD CONSTRAINT "SceneCharacter_pkey" PRIMARY KEY ("id");
ALTER TABLE "SceneCharacter" ALTER COLUMN "sceneId" DROP NOT NULL;
ALTER TABLE "SceneCharacter" ADD CONSTRAINT "SceneCharacter_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "SceneCharacter_sceneId_characterId_key" ON "SceneCharacter"("sceneId", "characterId");
CREATE INDEX "SceneCharacter_characterId_idx" ON "SceneCharacter"("characterId");

-- ScenePlotThread: give it its own id, make sceneId nullable, SET NULL on scene delete
ALTER TABLE "ScenePlotThread" DROP CONSTRAINT "ScenePlotThread_sceneId_fkey";
ALTER TABLE "ScenePlotThread" DROP CONSTRAINT "ScenePlotThread_pkey";
ALTER TABLE "ScenePlotThread" ADD COLUMN "id" TEXT;
UPDATE "ScenePlotThread" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "ScenePlotThread" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "ScenePlotThread" ADD CONSTRAINT "ScenePlotThread_pkey" PRIMARY KEY ("id");
ALTER TABLE "ScenePlotThread" ALTER COLUMN "sceneId" DROP NOT NULL;
ALTER TABLE "ScenePlotThread" ADD CONSTRAINT "ScenePlotThread_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "ScenePlotThread_sceneId_plotThreadId_key" ON "ScenePlotThread"("sceneId", "plotThreadId");
CREATE INDEX "ScenePlotThread_plotThreadId_idx" ON "ScenePlotThread"("plotThreadId");

-- HistoryEventCharacter: give it its own id, make eventId nullable, SET NULL on event delete
ALTER TABLE "HistoryEventCharacter" DROP CONSTRAINT "HistoryEventCharacter_eventId_fkey";
ALTER TABLE "HistoryEventCharacter" DROP CONSTRAINT "HistoryEventCharacter_pkey";
ALTER TABLE "HistoryEventCharacter" ADD COLUMN "id" TEXT;
UPDATE "HistoryEventCharacter" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "HistoryEventCharacter" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "HistoryEventCharacter" ADD CONSTRAINT "HistoryEventCharacter_pkey" PRIMARY KEY ("id");
ALTER TABLE "HistoryEventCharacter" ALTER COLUMN "eventId" DROP NOT NULL;
ALTER TABLE "HistoryEventCharacter" ADD CONSTRAINT "HistoryEventCharacter_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "HistoryEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "HistoryEventCharacter_eventId_characterId_key" ON "HistoryEventCharacter"("eventId", "characterId");
CREATE INDEX "HistoryEventCharacter_characterId_idx" ON "HistoryEventCharacter"("characterId");

-- HistoryEventThread: give it its own id, make eventId nullable, SET NULL on event delete
ALTER TABLE "HistoryEventThread" DROP CONSTRAINT "HistoryEventThread_eventId_fkey";
ALTER TABLE "HistoryEventThread" DROP CONSTRAINT "HistoryEventThread_pkey";
ALTER TABLE "HistoryEventThread" ADD COLUMN "id" TEXT;
UPDATE "HistoryEventThread" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "HistoryEventThread" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "HistoryEventThread" ADD CONSTRAINT "HistoryEventThread_pkey" PRIMARY KEY ("id");
ALTER TABLE "HistoryEventThread" ALTER COLUMN "eventId" DROP NOT NULL;
ALTER TABLE "HistoryEventThread" ADD CONSTRAINT "HistoryEventThread_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "HistoryEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "HistoryEventThread_eventId_plotThreadId_key" ON "HistoryEventThread"("eventId", "plotThreadId");
CREATE INDEX "HistoryEventThread_plotThreadId_idx" ON "HistoryEventThread"("plotThreadId");
