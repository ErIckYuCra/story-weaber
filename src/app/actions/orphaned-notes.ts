"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getOrphanedCharacterSceneNotes(characterId: string) {
  return prisma.sceneCharacter.findMany({
    where: { characterId, sceneId: null },
    select: { id: true, arcNote: true },
  });
}

export async function getOrphanedCharacterEventNotes(characterId: string) {
  return prisma.historyEventCharacter.findMany({
    where: { characterId, eventId: null },
    select: { id: true, note: true },
  });
}

export async function getOrphanedThreadSceneNotes(plotThreadId: string) {
  return prisma.scenePlotThread.findMany({
    where: { plotThreadId, sceneId: null },
    select: { id: true, progressNote: true },
  });
}

export async function getOrphanedThreadEventNotes(plotThreadId: string) {
  return prisma.historyEventThread.findMany({
    where: { plotThreadId, eventId: null },
    select: { id: true, note: true },
  });
}

type OrphanType = "sceneCharacter" | "eventCharacter" | "scenePlotThread" | "eventThread";

export async function discardOrphanedNote(storyId: string, type: OrphanType, id: string) {
  switch (type) {
    case "sceneCharacter":
      await prisma.sceneCharacter.delete({ where: { id } });
      break;
    case "eventCharacter":
      await prisma.historyEventCharacter.delete({ where: { id } });
      break;
    case "scenePlotThread":
      await prisma.scenePlotThread.delete({ where: { id } });
      break;
    case "eventThread":
      await prisma.historyEventThread.delete({ where: { id } });
      break;
  }
  revalidatePath(`/stories/${storyId}`);
}
