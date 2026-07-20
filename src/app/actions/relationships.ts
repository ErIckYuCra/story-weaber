"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function createIfNew(
  storyId: string,
  characterAId: string,
  characterBId: string,
  label: string,
  mutual: boolean,
) {
  const trimmedLabel = label.trim();
  if (!storyId || !characterAId || !characterBId || !trimmedLabel) return;
  if (characterAId === characterBId) return;

  const existing = await prisma.characterRelationship.findFirst({
    where: {
      OR: [
        { characterAId, characterBId },
        { characterAId: characterBId, characterBId: characterAId },
      ],
      label: { equals: trimmedLabel, mode: "insensitive" },
    },
  });
  if (existing) return;

  await prisma.characterRelationship.create({
    data: { storyId, characterAId, characterBId, label: trimmedLabel, mutual },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function createRelationship(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const characterAId = String(formData.get("characterAId") ?? "");
  const characterBId = String(formData.get("characterBId") ?? "");
  const label = String(formData.get("label") ?? "");
  const mutual = formData.get("mutual") === "on";
  await createIfNew(storyId, characterAId, characterBId, label, mutual);
}

export async function createCharacterRelationship(
  storyId: string,
  characterAId: string,
  characterBId: string,
  label: string,
  mutual: boolean,
) {
  await createIfNew(storyId, characterAId, characterBId, label, mutual);
}

export async function deleteRelationship(storyId: string, relationshipId: string) {
  await prisma.characterRelationship.delete({ where: { id: relationshipId } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteRelationships(storyId: string, relationshipIds: string[]) {
  await prisma.characterRelationship.deleteMany({ where: { id: { in: relationshipIds } } });
  revalidatePath(`/stories/${storyId}`);
}
