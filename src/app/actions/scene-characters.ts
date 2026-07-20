"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function setSceneCharacters(
  storyId: string,
  sceneId: string,
  characterIds: string[],
) {
  const existing = await prisma.sceneCharacter.findMany({
    where: { sceneId },
    select: { characterId: true },
  });
  const existingIds = new Set(existing.map((e) => e.characterId));
  const nextIds = new Set(characterIds);

  const toAdd = characterIds.filter((id) => !existingIds.has(id));
  const toRemove = [...existingIds].filter((id) => !nextIds.has(id));

  await prisma.$transaction([
    ...toAdd.map((characterId) =>
      prisma.sceneCharacter.create({ data: { sceneId, characterId } }),
    ),
    ...toRemove.map((characterId) =>
      prisma.sceneCharacter.delete({
        where: { sceneId_characterId: { sceneId, characterId } },
      }),
    ),
  ]);

  revalidatePath(`/stories/${storyId}`);
}

export async function toggleCharacterScene(
  storyId: string,
  characterId: string,
  sceneId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.sceneCharacter.upsert({
      where: { sceneId_characterId: { sceneId, characterId } },
      create: { sceneId, characterId },
      update: {},
    });
  } else {
    await prisma.sceneCharacter
      .delete({ where: { sceneId_characterId: { sceneId, characterId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function updateArcNote(
  storyId: string,
  sceneId: string,
  characterId: string,
  arcNote: string,
) {
  await prisma.sceneCharacter.update({
    where: { sceneId_characterId: { sceneId, characterId } },
    data: { arcNote: arcNote || null },
  });
  revalidatePath(`/stories/${storyId}`);
}
