"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type TrashType =
  | "character"
  | "act"
  | "scene"
  | "note"
  | "world"
  | "thread"
  | "era"
  | "event"
  | "chapter"
  | "theme";

export type TrashItem = { id: string; label: string; deletedAt: Date };

export async function getTrash(storyId: string) {
  const [characters, acts, scenes, notes, worldEntries, threads, eras, events, chapters, themes] =
    await Promise.all([
      prisma.character.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, name: true, deletedAt: true },
      }),
      prisma.act.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.scene.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.note.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, content: true, deletedAt: true },
      }),
      prisma.worldEntry.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.plotThread.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.era.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.historyEvent.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.chapter.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, title: true, deletedAt: true },
      }),
      prisma.theme.findMany({
        where: { storyId, deletedAt: { not: null } },
        select: { id: true, name: true, deletedAt: true },
      }),
    ]);

  return {
    character: characters.map((c) => ({ id: c.id, label: c.name, deletedAt: c.deletedAt! })),
    act: acts.map((a) => ({ id: a.id, label: a.title, deletedAt: a.deletedAt! })),
    scene: scenes.map((s) => ({ id: s.id, label: s.title, deletedAt: s.deletedAt! })),
    note: notes.map((n) => ({
      id: n.id,
      label: n.content.slice(0, 40) || "(nota vacía)",
      deletedAt: n.deletedAt!,
    })),
    world: worldEntries.map((w) => ({ id: w.id, label: w.title, deletedAt: w.deletedAt! })),
    thread: threads.map((t) => ({ id: t.id, label: t.title, deletedAt: t.deletedAt! })),
    era: eras.map((e) => ({ id: e.id, label: e.title, deletedAt: e.deletedAt! })),
    event: events.map((e) => ({ id: e.id, label: e.title, deletedAt: e.deletedAt! })),
    chapter: chapters.map((c) => ({ id: c.id, label: c.title, deletedAt: c.deletedAt! })),
    theme: themes.map((t) => ({ id: t.id, label: t.name, deletedAt: t.deletedAt! })),
  } satisfies Record<TrashType, TrashItem[]>;
}

export async function restoreTrashItem(storyId: string, type: TrashType, id: string) {
  switch (type) {
    case "character":
      await prisma.character.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "act":
      await prisma.act.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "scene":
      await prisma.scene.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "note":
      await prisma.note.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "world":
      await prisma.worldEntry.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "thread":
      await prisma.plotThread.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "era":
      await prisma.era.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "event":
      await prisma.historyEvent.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "chapter":
      await prisma.chapter.update({ where: { id }, data: { deletedAt: null } });
      break;
    case "theme":
      await prisma.theme.update({ where: { id }, data: { deletedAt: null } });
      break;
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function purgeTrashItem(storyId: string, type: TrashType, id: string) {
  switch (type) {
    case "character":
      await prisma.character.delete({ where: { id } });
      break;
    case "act":
      await prisma.act.delete({ where: { id } });
      break;
    case "scene":
      await prisma.scene.delete({ where: { id } });
      break;
    case "note":
      await prisma.note.delete({ where: { id } });
      break;
    case "world":
      await prisma.worldEntry.delete({ where: { id } });
      break;
    case "thread":
      await prisma.plotThread.delete({ where: { id } });
      break;
    case "era":
      await prisma.era.delete({ where: { id } });
      break;
    case "event":
      await prisma.historyEvent.delete({ where: { id } });
      break;
    case "chapter":
      await prisma.chapter.delete({ where: { id } });
      break;
    case "theme":
      await prisma.theme.delete({ where: { id } });
      break;
  }
  revalidatePath(`/stories/${storyId}`);
}
