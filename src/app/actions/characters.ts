"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCharacter(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name || !storyId) return;

  await prisma.character.create({ data: { storyId, name, description } });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateCharacter(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const want = String(formData.get("want") ?? "").trim();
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
