"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCharacter(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name || !storyId) return;

  const [count, maxZ] = await Promise.all([
    prisma.character.count({ where: { storyId, deletedAt: null } }),
    prisma.character.aggregate({ where: { storyId }, _max: { boardZ: true } }),
  ]);
  const boardX = 40 + (count % 5) * 220;
  const boardY = 40 + Math.floor(count / 5) * 160;

  await prisma.character.create({
    data: { storyId, name, description, boardX, boardY, boardZ: (maxZ._max.boardZ ?? 0) + 1 },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateCharacterBoardPosition(
  storyId: string,
  characterId: string,
  x: number,
  y: number,
  z: number,
) {
  await prisma.character.update({
    where: { id: characterId },
    data: { boardX: x, boardY: y, boardZ: z },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateCharacter(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const want = String(formData.get("want") ?? "").trim();
  const secretDesire = String(formData.get("secretDesire") ?? "").trim();
  const need = String(formData.get("need") ?? "").trim();
  const wound = String(formData.get("wound") ?? "").trim();
  const arcChange = String(formData.get("arcChange") ?? "").trim();
  if (!id || !name) return;

  await prisma.character.update({
    where: { id },
    data: {
      name,
      description,
      want: want || null,
      secretDesire: secretDesire || null,
      need: need || null,
      wound: wound || null,
      arcChange: arcChange || null,
    },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteCharacter(storyId: string, characterId: string) {
  await prisma.character.update({ where: { id: characterId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}
