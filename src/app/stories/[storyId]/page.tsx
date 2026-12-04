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
        aliases: true,
        description: true,
        want: true,
        secretDesire: true,
        need: true,
        wound: true,
        arcChange: true,
        boardX: true,
        boardY: true,
        boardZ: true,
        themes: { where: { theme: { deletedAt: null } }, select: { themeId: true } },
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
    }),
    prisma.act.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        position: true,
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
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
          where: { theme: { deletedAt: null } },
          select: {
            themeId: true,
            theme: { select: { id: true, name: true, color: true } },
          },
        },
        plotThreads: {
          where: { plotThread: { deletedAt: null } },
          select: {
            plotThreadId: true,
            progressNote: true,
            plotThread: { select: { id: true, title: true, status: true } },
          },
        },
        notes: { where: notDeleted, select: { id: true, content: true } },
        historyEvents: { where: notDeleted, select: { id: true, title: true } },
      },
    }),
    prisma.theme.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        color: true,
        description: true,
        resolution: true,
        boardX: true,
        boardY: true,
        boardZ: true,
        aphorisms: { orderBy: { createdAt: "asc" }, select: { id: true, content: true } },
        relationshipsA: {
          where: { themeB: { deletedAt: null } },
          select: { id: true, label: true, themeB: { select: { id: true, name: true } } },
        },
        relationshipsB: {
          where: { themeA: { deletedAt: null } },
          select: { id: true, label: true, themeA: { select: { id: true, name: true } } },
        },
        notes: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
    }),
    prisma.note.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        sceneId: true,
        category: true,
        resolved: true,
        flaggedNew: true,
        convertedToType: true,
        convertedToId: true,
        boardX: true,
        boardY: true,
        boardZ: true,
        themes: { where: { theme: { deletedAt: null } }, select: { themeId: true } },
        characters: {
          where: { character: { deletedAt: null } },
          select: { characterId: true, character: { select: { id: true, name: true } } },
        },
        plotThreads: {
          where: { plotThread: { deletedAt: null } },
          select: { plotThreadId: true, plotThread: { select: { id: true, title: true } } },
        },
        acts: {
          where: { act: { deletedAt: null } },
          select: { actId: true, act: { select: { id: true, title: true } } },
        },
        eras: {
          where: { era: { deletedAt: null } },
          select: { eraId: true, era: { select: { id: true, title: true } } },
        },
        worldEntries: {
          where: { worldEntry: { deletedAt: null } },
          select: { worldEntryId: true, worldEntry: { select: { id: true, title: true } } },
        },
        historyEvents: {
          where: { event: { deletedAt: null } },
          select: { eventId: true, event: { select: { id: true, title: true } } },
        },
      },
    }),
    prisma.worldEntry.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        aliases: true,
        category: true,
        description: true,
        scenes: {
          where: { scene: { deletedAt: null } },
          select: { sceneId: true, note: true, scene: { select: { id: true, title: true } } },
        },
        characters: {
          where: { character: { deletedAt: null } },
          select: { characterId: true, character: { select: { id: true, name: true } } },
        },
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
    }),
    prisma.characterRelationship.findMany({
      where: { storyId, characterA: { deletedAt: null }, characterB: { deletedAt: null } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        label: true,
        mutual: true,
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
            scene: { select: { id: true, title: true, actId: true, position: true, content: true } },
          },
        },
        characters: { where: { character: { deletedAt: null } }, select: { characterId: true } },
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
    }),
    prisma.era.findMany({
      where: { storyId, ...notDeleted },
      orderBy: { position: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        position: true,
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
        },
      },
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
        noteLinks: {
          where: { note: { deletedAt: null } },
          select: { note: { select: { id: true, content: true } } },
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
