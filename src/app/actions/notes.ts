"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createNote(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const content = String(formData.get("content") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  if (!content || !storyId) return;

  await prisma.note.create({ data: { storyId, content, sceneId } });
  revalidatePath(`/stories/${storyId}`);
}

export async function updateNote(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const content = String(formData.get("content") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  if (!id || !content) return;

  await prisma.note.update({ where: { id }, data: { content, sceneId } });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteNote(storyId: string, noteId: string) {
  await prisma.note.update({ where: { id: noteId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}
