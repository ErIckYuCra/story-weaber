"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTheme(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const color = String(formData.get("color") || "#6366f1");
  if (!name || !storyId) return;

  await prisma.theme.create({ data: { storyId, name, color } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteTheme(storyId: string, themeId: string) {
  await prisma.theme.delete({ where: { id: themeId } });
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
