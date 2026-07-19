"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createRelationship(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const characterAId = String(formData.get("characterAId") ?? "");
  const characterBId = String(formData.get("characterBId") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  if (!storyId || !characterAId || !characterBId || !label) return;
  if (characterAId === characterBId) return;

  await prisma.characterRelationship.create({
    data: { storyId, characterAId, characterBId, label },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteRelationship(storyId: string, relationshipId: string) {
  await prisma.characterRelationship.delete({ where: { id: relationshipId } });
  revalidatePath(`/stories/${storyId}`);
}
