import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StoryWorkspace } from "@/components/StoryWorkspace";

export default async function StoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;

  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: {
      id: true,
      title: true,
      description: true,
      scratchpad: true,
      wordGoal: true,
      dailyWordGoal: true,
    },
  });
  if (!story) notFound();

  const notDeleted = { deletedAt: null } as const;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const [
    characters,
    acts,
    scenes,
    themes,
    notes,
    worldEntries,
    relationships,
    plotThreads,
    eras,
    historyEvents,
    chapters,
    todayLog,
  ] = await Promise.all([
    prisma.character.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        want: true,
        need: true,
        wound: true,
        arcChange: true,
        themes: { select: { themeId: true } },
      },
    }),
    prisma.act.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: { id: true, title: true, description: true, position: true },
    }),
    prisma.scene.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: {
        id: true,
        actId: true,
        title: true,
        content: true,
        status: true,
        inWorldTime: true,
        position: true,
        characters: {
          where: { character: { deletedAt: null } },
          select: {
            characterId: true,
            arcNote: true,
            character: { select: { id: true, name: true } },
          },
        },
        themes: {
          select: {
            themeId: true,
            theme: { select: { id: true, name: true, color: true } },
          },
        },
        plotThreads: {
          where: { plotThread: { deletedAt: null } },
          select: {
            plotThreadId: true,
            plotThread: { select: { id: true, title: true, status: true } },
          },
        },
        notes: { where: notDeleted, select: { id: true, content: true } },
        historyEvents: { where: notDeleted, select: { id: true, title: true } },
      },
    }),
    prisma.theme.findMany({
      where: { storyId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, color: true },
    }),
    prisma.note.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        sceneId: true,
        themes: { select: { themeId: true } },
      },
    }),
    prisma.worldEntry.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, category: true, description: true },
    }),
    prisma.characterRelationship.findMany({
      where: { storyId, characterA: { deletedAt: null }, characterB: { deletedAt: null } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        label: true,
        characterAId: true,
        characterA: { select: { id: true, name: true } },
        characterBId: true,
        characterB: { select: { id: true, name: true } },
      },
    }),
    prisma.plotThread.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        description: true,
        scenes: {
          where: { scene: { deletedAt: null } },
          select: {
            sceneId: true,
            progressNote: true,
            scene: { select: { id: true, title: true, position: true } },
          },
        },
        characters: { where: { character: { deletedAt: null } }, select: { characterId: true } },
      },
    }),
    prisma.era.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: { id: true, title: true, description: true, position: true },
    }),
    prisma.historyEvent.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: {
        id: true,
        eraId: true,
        title: true,
        timeLabel: true,
        description: true,
        position: true,
        sceneId: true,
        characters: {
          where: { character: { deletedAt: null } },
          select: {
            characterId: true,
            note: true,
            character: { select: { id: true, name: true } },
          },
        },
        threads: {
          where: { plotThread: { deletedAt: null } },
          select: {
            plotThreadId: true,
            note: true,
            plotThread: { select: { id: true, title: true } },
          },
        },
      },
    }),
    prisma.chapter.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: {
        id: true,
        title: true,
        content: true,
        actId: true,
        position: true,
        scenes: { where: { scene: { deletedAt: null } }, select: { sceneId: true } },
      },
    }),
    prisma.dailyWritingLog.findUnique({
      where: { storyId_date: { storyId, date: todayStart } },
      select: { wordCount: true },
    }),
  ]);

  return (
    <StoryWorkspace
      story={story}
      characters={characters}
      acts={acts}
      scenes={scenes}
      themes={themes}
      notes={notes}
      worldEntries={worldEntries}
      relationships={relationships}
      plotThreads={plotThreads}
      eras={eras}
      historyEvents={historyEvents}
      chapters={chapters}
      todayWordCount={Math.max(todayLog?.wordCount ?? 0, 0)}
    />
  );
}
