"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTheme(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const color = String(formData.get("color") || "#6366f1");
  const description = String(formData.get("description") ?? "").trim();
  const resolution = String(formData.get("resolution") ?? "").trim();
  if (!name || !storyId) return;

  const duplicate = await prisma.theme.findFirst({
    where: { storyId, name, deletedAt: null },
  });
  if (duplicate) return;

  const [count, maxZ] = await Promise.all([
    prisma.theme.count({ where: { storyId, deletedAt: null } }),
    prisma.theme.aggregate({ where: { storyId }, _max: { boardZ: true } }),
  ]);
  const boardX = 40 + (count % 5) * 220;
  const boardY = 40 + Math.floor(count / 5) * 160;

  await prisma.theme.create({
    data: {
      storyId,
      name,
      color,
      description: description || null,
      resolution: resolution || null,
      boardX,
      boardY,
      boardZ: (maxZ._max.boardZ ?? 0) + 1,
    },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateThemeBoardPosition(
  storyId: string,
  themeId: string,
  x: number,
  y: number,
  z: number,
) {
  await prisma.theme.update({
    where: { id: themeId },
    data: { boardX: x, boardY: y, boardZ: z },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteTheme(storyId: string, themeId: string) {
  await prisma.theme.update({ where: { id: themeId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateTheme(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const color = String(formData.get("color") || "#6366f1");
  const description = String(formData.get("description") ?? "").trim();
  const resolution = String(formData.get("resolution") ?? "").trim();
  if (!id || !name) return;

  const duplicate = await prisma.theme.findFirst({
    where: { storyId, name, deletedAt: null, NOT: { id } },
  });
  if (duplicate) return;

  await prisma.theme.update({
    where: { id },
    data: {
      name,
      color,
      description: description || null,
      resolution: resolution || null,
    },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function createAphorism(storyId: string, themeId: string, content: string) {
  const trimmed = content.trim();
  if (!trimmed) return;
  await prisma.themeAphorism.create({ data: { themeId, content: trimmed } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteAphorism(storyId: string, aphorismId: string) {
  await prisma.themeAphorism.delete({ where: { id: aphorismId } });
  revalidatePath(`/stories/${storyId}`);
}

export async function createThemeRelationship(
  storyId: string,
  themeAId: string,
  themeBId: string,
  label: string,
) {
  const trimmedLabel = label.trim();
  if (!themeAId || !themeBId || !trimmedLabel || themeAId === themeBId) return;

  const existing = await prisma.themeRelationship.findFirst({
    where: {
      OR: [
        { themeAId, themeBId },
        { themeAId: themeBId, themeBId: themeAId },
      ],
    },
  });
  if (existing) return;

  await prisma.themeRelationship.create({
    data: { storyId, themeAId, themeBId, label: trimmedLabel },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteThemeRelationship(storyId: string, relationshipId: string) {
  await prisma.themeRelationship.delete({ where: { id: relationshipId } });
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleSceneTheme(
  storyId: string,
  sceneId: string,
  themeId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.sceneTheme.upsert({
      where: { sceneId_themeId: { sceneId, themeId } },
      create: { sceneId, themeId },
      update: {},
    });
  } else {
    await prisma.sceneTheme
      .delete({ where: { sceneId_themeId: { sceneId, themeId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleCharacterTheme(
  storyId: string,
  characterId: string,
  themeId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.characterTheme.upsert({
      where: { characterId_themeId: { characterId, themeId } },
      create: { characterId, themeId },
      update: {},
    });
  } else {
    await prisma.characterTheme
      .delete({ where: { characterId_themeId: { characterId, themeId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleNoteTheme(
  storyId: string,
  noteId: string,
  themeId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.noteTheme.upsert({
      where: { noteId_themeId: { noteId, themeId } },
      create: { noteId, themeId },
      update: {},
    });
  } else {
    await prisma.noteTheme
      .delete({ where: { noteId_themeId: { noteId, themeId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}
