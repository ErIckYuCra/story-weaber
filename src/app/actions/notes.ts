"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const CATEGORIES = ["idea", "duda", "investigacion", "recordatorio"] as const;

function normalizeCategory(value: string): string {
  return (CATEGORIES as readonly string[]).includes(value) ? value : "idea";
}

export async function createNote(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const content = String(formData.get("content") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  const category = normalizeCategory(String(formData.get("category") ?? "idea"));
  if (!content || !storyId) return;

  const [count, maxZ] = await Promise.all([
    prisma.note.count({ where: { storyId } }),
    prisma.note.aggregate({ where: { storyId }, _max: { boardZ: true } }),
  ]);
  const boardX = 40 + (count % 5) * 220;
  const boardY = 40 + Math.floor(count / 5) * 160;

  await prisma.note.create({
    data: { storyId, content, sceneId, category, boardX, boardY, boardZ: (maxZ._max.boardZ ?? 0) + 1 },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateNoteBoardPosition(
  storyId: string,
  noteId: string,
  x: number,
  y: number,
  z: number,
) {
  await prisma.note.update({
    where: { id: noteId },
    data: { boardX: x, boardY: y, boardZ: z },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateNote(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const content = String(formData.get("content") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  const category = normalizeCategory(String(formData.get("category") ?? "idea"));
  if (!id || !content) return;

  await prisma.note.update({ where: { id }, data: { content, sceneId, category } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteNote(storyId: string, noteId: string) {
  await prisma.note.update({ where: { id: noteId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteResolved(storyId: string, noteId: string, resolved: boolean) {
  await prisma.note.update({ where: { id: noteId }, data: { resolved } });
  revalidatePath(`/stories/${storyId}`);
}

export async function createQuickNote(storyId: string, content: string) {
  const trimmed = content.trim();
  if (!trimmed || !storyId) return;
  await prisma.note.create({
    data: { storyId, content: trimmed, category: "idea", flaggedNew: true },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function clearNoteFlag(storyId: string, noteId: string) {
  await prisma.note.update({ where: { id: noteId }, data: { flaggedNew: false } });
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteCharacter(
  storyId: string,
  noteId: string,
  characterId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.noteCharacter.upsert({
      where: { noteId_characterId: { noteId, characterId } },
      create: { noteId, characterId },
      update: {},
    });
  } else {
    await prisma.noteCharacter
      .delete({ where: { noteId_characterId: { noteId, characterId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNotePlotThread(
  storyId: string,
  noteId: string,
  plotThreadId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.notePlotThread.upsert({
      where: { noteId_plotThreadId: { noteId, plotThreadId } },
      create: { noteId, plotThreadId },
      update: {},
    });
  } else {
    await prisma.notePlotThread
      .delete({ where: { noteId_plotThreadId: { noteId, plotThreadId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteAct(storyId: string, noteId: string, actId: string, attach: boolean) {
  if (attach) {
    await prisma.noteAct.upsert({
      where: { noteId_actId: { noteId, actId } },
      create: { noteId, actId },
      update: {},
    });
  } else {
    await prisma.noteAct.delete({ where: { noteId_actId: { noteId, actId } } }).catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteEvent(
  storyId: string,
  noteId: string,
  eventId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.noteEvent.upsert({
      where: { noteId_eventId: { noteId, eventId } },
      create: { noteId, eventId },
      update: {},
    });
  } else {
    await prisma.noteEvent
      .delete({ where: { noteId_eventId: { noteId, eventId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteEra(storyId: string, noteId: string, eraId: string, attach: boolean) {
  if (attach) {
    await prisma.noteEra.upsert({
      where: { noteId_eraId: { noteId, eraId } },
      create: { noteId, eraId },
      update: {},
    });
  } else {
    await prisma.noteEra.delete({ where: { noteId_eraId: { noteId, eraId } } }).catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteWorldEntry(
  storyId: string,
  noteId: string,
  worldEntryId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.noteWorldEntry.upsert({
      where: { noteId_worldEntryId: { noteId, worldEntryId } },
      create: { noteId, worldEntryId },
      update: {},
    });
  } else {
    await prisma.noteWorldEntry
      .delete({ where: { noteId_worldEntryId: { noteId, worldEntryId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}
