"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

type EntityType = "character" | "world";

export async function addEntityAlias(
  storyId: string,
  entityType: EntityType,
  entityId: string,
  alias: string,
) {
  const trimmed = alias.trim();
  if (!trimmed || !entityId) return;

  if (entityType === "character") {
    const character = await prisma.character.findUnique({
      where: { id: entityId },
      select: { aliases: true },
    });
    if (!character) return;
    const exists = character.aliases.some((a) => a.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      await prisma.character.update({
        where: { id: entityId },
        data: { aliases: { push: trimmed } },
      });
    }
  } else {
    const entry = await prisma.worldEntry.findUnique({
      where: { id: entityId },
      select: { aliases: true },
    });
    if (!entry) return;
    const exists = entry.aliases.some((a) => a.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      await prisma.worldEntry.update({
        where: { id: entityId },
        data: { aliases: { push: trimmed } },
      });
    }
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function removeEntityAlias(
  storyId: string,
  entityType: EntityType,
  entityId: string,
  alias: string,
) {
  if (entityType === "character") {
    const character = await prisma.character.findUnique({
      where: { id: entityId },
      select: { aliases: true },
    });
    if (!character) return;
    await prisma.character.update({
      where: { id: entityId },
      data: { aliases: character.aliases.filter((a) => a !== alias) },
    });
  } else {
    const entry = await prisma.worldEntry.findUnique({
      where: { id: entityId },
      select: { aliases: true },
    });
    if (!entry) return;
    await prisma.worldEntry.update({
      where: { id: entityId },
      data: { aliases: entry.aliases.filter((a) => a !== alias) },
    });
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function createWorldEntryFromSelection(storyId: string, title: string) {
  const trimmed = title.trim();
  if (!trimmed || !storyId) return null;

  const entry = await prisma.worldEntry.create({
    data: { storyId, title: trimmed, description: "", category: "Otro" },
    select: { id: true, title: true },
  });
  revalidatePath(`/stories/${storyId}`);
  return entry;
}
