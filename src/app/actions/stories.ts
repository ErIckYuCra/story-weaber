"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createStory(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!title) return;

  const story = await prisma.story.create({
    data: { title, description: description || null },
  });

  revalidatePath("/");
  redirect(`/stories/${story.id}`);
}

export async function updateStory(storyId: string, title: string, description: string) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return;

  await prisma.story.update({
    where: { id: storyId },
    data: { title: trimmedTitle, description: description.trim() || null },
  });

  revalidatePath("/");
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteStory(storyId: string) {
  await prisma.story.delete({ where: { id: storyId } });
  revalidatePath("/");
}

export async function getAllStoriesForPicker(): Promise<{ id: string; title: string }[]> {
  return prisma.story.findMany({
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });
}
