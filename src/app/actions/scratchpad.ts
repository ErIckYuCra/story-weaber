"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateScratchpad(storyId: string, content: string) {
  await prisma.story.update({ where: { id: storyId }, data: { scratchpad: content || null } });
  revalidatePath(`/stories/${storyId}`);
}

type EntityType = "scene" | "character" | "act" | "event" | "era" | "note" | "world" | "thread";

function joinText(existing: string | null | undefined, addition: string): string {
  const trimmedAddition = addition.trim();
  if (!existing || !existing.trim()) return trimmedAddition;
  return `${existing}\n\n${trimmedAddition}`;
}

export async function appendTextToEntity(
  storyId: string,
  entityType: EntityType,
  entityId: string,
  text: string,
) {
  const trimmed = text.trim();
  if (!trimmed) return;

  switch (entityType) {
    case "scene": {
      const scene = await prisma.scene.findUnique({
        where: { id: entityId },
        select: { content: true },
      });
      await prisma.scene.update({
        where: { id: entityId },
        data: { content: joinText(scene?.content, trimmed) },
      });
      break;
    }
    case "character": {
      const character = await prisma.character.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.character.update({
        where: { id: entityId },
        data: { description: joinText(character?.description, trimmed) },
      });
      break;
    }
    case "act": {
      const act = await prisma.act.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.act.update({
        where: { id: entityId },
        data: { description: joinText(act?.description, trimmed) },
      });
      break;
    }
    case "event": {
      const event = await prisma.historyEvent.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.historyEvent.update({
        where: { id: entityId },
        data: { description: joinText(event?.description, trimmed) },
      });
      break;
    }
    case "era": {
      const era = await prisma.era.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.era.update({
        where: { id: entityId },
        data: { description: joinText(era?.description, trimmed) },
      });
      break;
    }
    case "note": {
      const note = await prisma.note.findUnique({
        where: { id: entityId },
        select: { content: true },
      });
      await prisma.note.update({
        where: { id: entityId },
        data: { content: joinText(note?.content, trimmed) },
      });
      break;
    }
    case "world": {
      const entry = await prisma.worldEntry.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.worldEntry.update({
        where: { id: entityId },
        data: { description: joinText(entry?.description, trimmed) },
      });
      break;
    }
    case "thread": {
      const thread = await prisma.plotThread.findUnique({
        where: { id: entityId },
        select: { description: true },
      });
      await prisma.plotThread.update({
        where: { id: entityId },
        data: { description: joinText(thread?.description, trimmed) },
      });
      break;
    }
  }

  revalidatePath(`/stories/${storyId}`);
}
