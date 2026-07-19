"use server";

import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function exportStoryData(storyId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: {
      title: true,
      description: true,
      scratchpad: true,
      wordGoal: true,
      dailyWordGoal: true,
    },
  });
  if (!story) throw new Error("Historia no encontrada");

  const notDeleted = { deletedAt: null } as const;

  const [
    characters,
    relationships,
    acts,
    scenes,
    sceneCharacters,
    themes,
    sceneThemes,
    characterThemes,
    notes,
    noteThemes,
    worldEntries,
    plotThreads,
    scenePlotThreads,
    plotThreadCharacters,
    eras,
    historyEvents,
    historyEventCharacters,
    historyEventThreads,
    chapters,
    chapterScenes,
    chapterVersions,
  ] = await Promise.all([
    prisma.character.findMany({ where: { storyId, ...notDeleted } }),
    prisma.characterRelationship.findMany({ where: { storyId } }),
    prisma.act.findMany({ where: { storyId, ...notDeleted } }),
    prisma.scene.findMany({ where: { storyId, ...notDeleted } }),
    prisma.sceneCharacter.findMany({ where: { scene: { storyId } } }),
    prisma.theme.findMany({ where: { storyId } }),
    prisma.sceneTheme.findMany({ where: { scene: { storyId } } }),
    prisma.characterTheme.findMany({ where: { character: { storyId } } }),
    prisma.note.findMany({ where: { storyId, ...notDeleted } }),
    prisma.noteTheme.findMany({ where: { note: { storyId } } }),
    prisma.worldEntry.findMany({ where: { storyId, ...notDeleted } }),
    prisma.plotThread.findMany({ where: { storyId, ...notDeleted } }),
    prisma.scenePlotThread.findMany({ where: { scene: { storyId } } }),
    prisma.plotThreadCharacter.findMany({ where: { plotThread: { storyId } } }),
    prisma.era.findMany({ where: { storyId, ...notDeleted } }),
    prisma.historyEvent.findMany({ where: { storyId, ...notDeleted } }),
    prisma.historyEventCharacter.findMany({ where: { event: { storyId } } }),
    prisma.historyEventThread.findMany({ where: { event: { storyId } } }),
    prisma.chapter.findMany({ where: { storyId, ...notDeleted } }),
    prisma.chapterScene.findMany({ where: { chapter: { storyId } } }),
    prisma.chapterVersion.findMany({ where: { chapter: { storyId } } }),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    story,
    characters,
    relationships,
    acts,
    scenes,
    sceneCharacters,
    themes,
    sceneThemes,
    characterThemes,
    notes,
    noteThemes,
    worldEntries,
    plotThreads,
    scenePlotThreads,
    plotThreadCharacters,
    eras,
    historyEvents,
    historyEventCharacters,
    historyEventThreads,
    chapters,
    chapterScenes,
    chapterVersions,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function importStoryData(data: any): Promise<{ ok: true; storyId: string } | { ok: false; error: string }> {
  try {
    if (!data || typeof data !== "object" || !data.story || typeof data.story.title !== "string") {
      return { ok: false, error: "El archivo no tiene el formato esperado." };
    }

    const newStoryId = randomUUID();
    const characterMap = new Map<string, string>();
    const actMap = new Map<string, string>();
    const sceneMap = new Map<string, string>();
    const themeMap = new Map<string, string>();
    const noteMap = new Map<string, string>();
    const worldEntryMap = new Map<string, string>();
    const plotThreadMap = new Map<string, string>();
    const eraMap = new Map<string, string>();
    const historyEventMap = new Map<string, string>();
    const chapterMap = new Map<string, string>();

    for (const c of data.characters ?? []) characterMap.set(c.id, randomUUID());
    for (const a of data.acts ?? []) actMap.set(a.id, randomUUID());
    for (const s of data.scenes ?? []) sceneMap.set(s.id, randomUUID());
    for (const t of data.themes ?? []) themeMap.set(t.id, randomUUID());
    for (const n of data.notes ?? []) noteMap.set(n.id, randomUUID());
    for (const w of data.worldEntries ?? []) worldEntryMap.set(w.id, randomUUID());
    for (const p of data.plotThreads ?? []) plotThreadMap.set(p.id, randomUUID());
    for (const e of data.eras ?? []) eraMap.set(e.id, randomUUID());
    for (const e of data.historyEvents ?? []) historyEventMap.set(e.id, randomUUID());
    for (const c of data.chapters ?? []) chapterMap.set(c.id, randomUUID());

    const ops = [
      prisma.story.create({
        data: {
          id: newStoryId,
          title: data.story.title,
          description: data.story.description ?? null,
          scratchpad: data.story.scratchpad ?? null,
          wordGoal: data.story.wordGoal ?? null,
          dailyWordGoal: data.story.dailyWordGoal ?? null,
        },
      }),
      ...(data.characters ?? []).map((c: Record<string, unknown>) =>
        prisma.character.create({
          data: {
            id: characterMap.get(c.id as string)!,
            storyId: newStoryId,
            name: c.name as string,
            description: c.description as string,
            want: (c.want as string | null) ?? null,
            need: (c.need as string | null) ?? null,
            wound: (c.wound as string | null) ?? null,
            arcChange: (c.arcChange as string | null) ?? null,
          },
        }),
      ),
      ...(data.acts ?? []).map((a: Record<string, unknown>) =>
        prisma.act.create({
          data: {
            id: actMap.get(a.id as string)!,
            storyId: newStoryId,
            title: a.title as string,
            description: (a.description as string | null) ?? null,
            position: a.position as number,
          },
        }),
      ),
      ...(data.scenes ?? []).map((s: Record<string, unknown>) =>
        prisma.scene.create({
          data: {
            id: sceneMap.get(s.id as string)!,
            storyId: newStoryId,
            actId: s.actId ? actMap.get(s.actId as string) ?? null : null,
            title: s.title as string,
            content: s.content as string,
            status: s.status as string,
            inWorldTime: (s.inWorldTime as string | null) ?? null,
            position: s.position as number,
          },
        }),
      ),
      ...(data.themes ?? []).map((t: Record<string, unknown>) =>
        prisma.theme.create({
          data: {
            id: themeMap.get(t.id as string)!,
            storyId: newStoryId,
            name: t.name as string,
            color: t.color as string,
          },
        }),
      ),
      ...(data.notes ?? []).map((n: Record<string, unknown>) =>
        prisma.note.create({
          data: {
            id: noteMap.get(n.id as string)!,
            storyId: newStoryId,
            sceneId: n.sceneId ? sceneMap.get(n.sceneId as string) ?? null : null,
            content: n.content as string,
          },
        }),
      ),
      ...(data.worldEntries ?? []).map((w: Record<string, unknown>) =>
        prisma.worldEntry.create({
          data: {
            id: worldEntryMap.get(w.id as string)!,
            storyId: newStoryId,
            title: w.title as string,
            category: w.category as string,
            description: w.description as string,
          },
        }),
      ),
      ...(data.plotThreads ?? []).map((p: Record<string, unknown>) =>
        prisma.plotThread.create({
          data: {
            id: plotThreadMap.get(p.id as string)!,
            storyId: newStoryId,
            title: p.title as string,
            status: p.status as string,
            description: (p.description as string | null) ?? null,
          },
        }),
      ),
      ...(data.eras ?? []).map((e: Record<string, unknown>) =>
        prisma.era.create({
          data: {
            id: eraMap.get(e.id as string)!,
            storyId: newStoryId,
            title: e.title as string,
            description: (e.description as string | null) ?? null,
            position: e.position as number,
          },
        }),
      ),
      ...(data.historyEvents ?? []).map((e: Record<string, unknown>) =>
        prisma.historyEvent.create({
          data: {
            id: historyEventMap.get(e.id as string)!,
            storyId: newStoryId,
            eraId: e.eraId ? eraMap.get(e.eraId as string) ?? null : null,
            sceneId: e.sceneId ? sceneMap.get(e.sceneId as string) ?? null : null,
            title: e.title as string,
            timeLabel: (e.timeLabel as string | null) ?? null,
            description: (e.description as string | null) ?? null,
            position: e.position as number,
          },
        }),
      ),
      ...(data.chapters ?? []).map((c: Record<string, unknown>) =>
        prisma.chapter.create({
          data: {
            id: chapterMap.get(c.id as string)!,
            storyId: newStoryId,
            actId: c.actId ? actMap.get(c.actId as string) ?? null : null,
            title: c.title as string,
            content: c.content as string,
            position: c.position as number,
          },
        }),
      ),
      // tablas de union
      ...(data.sceneCharacters ?? [])
        .filter((sc: Record<string, unknown>) => sceneMap.has(sc.sceneId as string) && characterMap.has(sc.characterId as string))
        .map((sc: Record<string, unknown>) =>
          prisma.sceneCharacter.create({
            data: {
              sceneId: sceneMap.get(sc.sceneId as string)!,
              characterId: characterMap.get(sc.characterId as string)!,
              arcNote: (sc.arcNote as string | null) ?? null,
            },
          }),
        ),
      ...(data.sceneThemes ?? [])
        .filter((st: Record<string, unknown>) => sceneMap.has(st.sceneId as string) && themeMap.has(st.themeId as string))
        .map((st: Record<string, unknown>) =>
          prisma.sceneTheme.create({
            data: {
              sceneId: sceneMap.get(st.sceneId as string)!,
              themeId: themeMap.get(st.themeId as string)!,
            },
          }),
        ),
      ...(data.characterThemes ?? [])
        .filter((ct: Record<string, unknown>) => characterMap.has(ct.characterId as string) && themeMap.has(ct.themeId as string))
        .map((ct: Record<string, unknown>) =>
          prisma.characterTheme.create({
            data: {
              characterId: characterMap.get(ct.characterId as string)!,
              themeId: themeMap.get(ct.themeId as string)!,
            },
          }),
        ),
      ...(data.noteThemes ?? [])
        .filter((nt: Record<string, unknown>) => noteMap.has(nt.noteId as string) && themeMap.has(nt.themeId as string))
        .map((nt: Record<string, unknown>) =>
          prisma.noteTheme.create({
            data: {
              noteId: noteMap.get(nt.noteId as string)!,
              themeId: themeMap.get(nt.themeId as string)!,
            },
          }),
        ),
      ...(data.scenePlotThreads ?? [])
        .filter((sp: Record<string, unknown>) => sceneMap.has(sp.sceneId as string) && plotThreadMap.has(sp.plotThreadId as string))
        .map((sp: Record<string, unknown>) =>
          prisma.scenePlotThread.create({
            data: {
              sceneId: sceneMap.get(sp.sceneId as string)!,
              plotThreadId: plotThreadMap.get(sp.plotThreadId as string)!,
              progressNote: (sp.progressNote as string | null) ?? null,
            },
          }),
        ),
      ...(data.plotThreadCharacters ?? [])
        .filter((pc: Record<string, unknown>) => plotThreadMap.has(pc.plotThreadId as string) && characterMap.has(pc.characterId as string))
        .map((pc: Record<string, unknown>) =>
          prisma.plotThreadCharacter.create({
            data: {
              plotThreadId: plotThreadMap.get(pc.plotThreadId as string)!,
              characterId: characterMap.get(pc.characterId as string)!,
            },
          }),
        ),
      ...(data.historyEventCharacters ?? [])
        .filter((ec: Record<string, unknown>) => historyEventMap.has(ec.eventId as string) && characterMap.has(ec.characterId as string))
        .map((ec: Record<string, unknown>) =>
          prisma.historyEventCharacter.create({
            data: {
              eventId: historyEventMap.get(ec.eventId as string)!,
              characterId: characterMap.get(ec.characterId as string)!,
              note: (ec.note as string | null) ?? null,
            },
          }),
        ),
      ...(data.historyEventThreads ?? [])
        .filter((et: Record<string, unknown>) => historyEventMap.has(et.eventId as string) && plotThreadMap.has(et.plotThreadId as string))
        .map((et: Record<string, unknown>) =>
          prisma.historyEventThread.create({
            data: {
              eventId: historyEventMap.get(et.eventId as string)!,
              plotThreadId: plotThreadMap.get(et.plotThreadId as string)!,
              note: (et.note as string | null) ?? null,
            },
          }),
        ),
      ...(data.chapterScenes ?? [])
        .filter((cs: Record<string, unknown>) => chapterMap.has(cs.chapterId as string) && sceneMap.has(cs.sceneId as string))
        .map((cs: Record<string, unknown>) =>
          prisma.chapterScene.create({
            data: {
              chapterId: chapterMap.get(cs.chapterId as string)!,
              sceneId: sceneMap.get(cs.sceneId as string)!,
            },
          }),
        ),
      ...(data.chapterVersions ?? [])
        .filter((cv: Record<string, unknown>) => chapterMap.has(cv.chapterId as string))
        .map((cv: Record<string, unknown>) =>
          prisma.chapterVersion.create({
            data: {
              chapterId: chapterMap.get(cv.chapterId as string)!,
              title: cv.title as string,
              content: cv.content as string,
            },
          }),
        ),
      ...(data.relationships ?? [])
        .filter((r: Record<string, unknown>) => characterMap.has(r.characterAId as string) && characterMap.has(r.characterBId as string))
        .map((r: Record<string, unknown>) =>
          prisma.characterRelationship.create({
            data: {
              storyId: newStoryId,
              characterAId: characterMap.get(r.characterAId as string)!,
              characterBId: characterMap.get(r.characterBId as string)!,
              label: r.label as string,
            },
          }),
        ),
    ];

    await prisma.$transaction(ops);
    revalidatePath("/");
    return { ok: true, storyId: newStoryId };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error desconocido al importar." };
  }
}
