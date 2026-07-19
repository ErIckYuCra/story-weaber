"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const THREAD_STATUSES = ["abierto", "resuelto"] as const;

export async function createPlotThread(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!title || !storyId) return;

  await prisma.plotThread.create({
    data: { storyId, title, description: description || null },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function updatePlotThread(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "abierto");
  const status = (THREAD_STATUSES as readonly string[]).includes(statusRaw)
    ? statusRaw
    : "abierto";
  if (!id || !title) return;

  await prisma.plotThread.update({
    where: { id },
    data: { title, description: description || null, status },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deletePlotThread(storyId: string, threadId: string) {
  await prisma.plotThread.update({ where: { id: threadId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleThreadCharacter(
  storyId: string,
  plotThreadId: string,
  characterId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.plotThreadCharacter.upsert({
      where: { plotThreadId_characterId: { plotThreadId, characterId } },
      create: { plotThreadId, characterId },
      update: {},
    });
  } else {
    await prisma.plotThreadCharacter
      .delete({ where: { plotThreadId_characterId: { plotThreadId, characterId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleScenePlotThread(
  storyId: string,
  sceneId: string,
  plotThreadId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.scenePlotThread.upsert({
      where: { sceneId_plotThreadId: { sceneId, plotThreadId } },
      create: { sceneId, plotThreadId },
      update: {},
    });
  } else {
    await prisma.scenePlotThread
      .delete({ where: { sceneId_plotThreadId: { sceneId, plotThreadId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function updateThreadProgressNote(
  storyId: string,
  sceneId: string,
  plotThreadId: string,
  progressNote: string,
) {
  await prisma.scenePlotThread.update({
    where: { sceneId_plotThreadId: { sceneId, plotThreadId } },
    data: { progressNote: progressNote || null },
  });
  revalidatePath(`/stories/${storyId}`);
}
