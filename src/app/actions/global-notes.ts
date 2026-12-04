"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const CATEGORIES = ["idea", "duda", "investigacion", "recordatorio"] as const;

function normalizeCategory(value: string): string {
  return (CATEGORIES as readonly string[]).includes(value) ? value : "idea";
}

export async function getUnlinkedNotes() {
  return prisma.note.findMany({
    where: { storyId: null, deletedAt: null },
    select: { id: true, content: true, category: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUnlinkedNote(content: string, category: string) {
  const trimmed = content.trim();
  if (!trimmed) return;

  await prisma.note.create({
    data: { storyId: null, content: trimmed, category: normalizeCategory(category) },
  });
  revalidatePath("/");
}

export async function createQuickUnlinkedNote(content: string) {
  const trimmed = content.trim();
  if (!trimmed) return;

  await prisma.note.create({
    data: { storyId: null, content: trimmed, category: "idea", flaggedNew: true },
  });
  revalidatePath("/");
}

export async function deleteUnlinkedNote(noteId: string) {
  await prisma.note.delete({ where: { id: noteId } });
  revalidatePath("/");
}

export async function createStoryFromNote(noteId: string): Promise<{ storyId: string } | null> {
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.storyId) return null;

  const excerpt = note.content.length > 60 ? `${note.content.slice(0, 60).trim()}…` : note.content;

  const story = await prisma.story.create({
    data: { title: `Nueva historia (${excerpt})` },
  });

  await prisma.note.update({ where: { id: noteId }, data: { storyId: story.id } });

  revalidatePath("/");
  revalidatePath(`/stories/${story.id}`);
  return { storyId: story.id };
}
