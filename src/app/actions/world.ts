"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const CATEGORIES = ["Lugar", "Regla", "Historia", "Otro"] as const;

export async function createWorldEntry(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "Otro");
  const category = (CATEGORIES as readonly string[]).includes(categoryRaw)
    ? categoryRaw
    : "Otro";
  if (!title || !storyId) return;

  await prisma.worldEntry.create({ data: { storyId, title, description, category } });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateWorldEntry(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "Otro");
  const category = (CATEGORIES as readonly string[]).includes(categoryRaw)
    ? categoryRaw
    : "Otro";
  if (!id || !title) return;

  await prisma.worldEntry.update({ where: { id }, data: { title, description, category } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteWorldEntry(storyId: string, entryId: string) {
  await prisma.worldEntry.update({ where: { id: entryId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}
