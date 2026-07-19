"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getPositionForNew } from "@/lib/position";
import { countWords } from "@/lib/wordcount";

const VERSION_SNAPSHOT_INTERVAL_MS = 5 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export async function createChapter(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title || !storyId) return;

  const last = await prisma.chapter.findFirst({
    where: { storyId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.chapter.create({
    data: {
      storyId,
      title,
      content: "",
      position: getPositionForNew(last?.position ?? null),
    },
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function updateChapter(
  storyId: string,
  chapterId: string,
  title: string,
  content: string,
  actId: string | null,
) {
  const trimmedTitle = title.trim();
  if (!chapterId || !trimmedTitle) return;

  const existing = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: { title: true, content: true },
  });
  if (!existing) return;

  const lastVersion = await prisma.chapterVersion.findFirst({
    where: { chapterId },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  const shouldSnapshot =
    existing.content !== content &&
    (!lastVersion || Date.now() - lastVersion.createdAt.getTime() > VERSION_SNAPSHOT_INTERVAL_MS);

  const today = startOfDay(new Date());
  const delta = countWords(content) - countWords(existing.content);

  await prisma.$transaction([
    ...(shouldSnapshot
      ? [
          prisma.chapterVersion.create({
            data: { chapterId, title: existing.title, content: existing.content },
          }),
        ]
      : []),
    prisma.chapter.update({
      where: { id: chapterId },
      data: { title: trimmedTitle, content, actId },
    }),
    prisma.dailyWritingLog.upsert({
      where: { storyId_date: { storyId, date: today } },
      create: { storyId, date: today, wordCount: delta },
      update: { wordCount: { increment: delta } },
    }),
  ]);
  revalidatePath(`/stories/${storyId}`);
}

export async function getChapterVersions(chapterId: string) {
  return prisma.chapterVersion.findMany({
    where: { chapterId },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, content: true, createdAt: true },
  });
}

export async function restoreChapterVersion(
  storyId: string,
  chapterId: string,
  versionId: string,
) {
  const [version, current] = await Promise.all([
    prisma.chapterVersion.findUnique({
      where: { id: versionId },
      select: { title: true, content: true },
    }),
    prisma.chapter.findUnique({ where: { id: chapterId }, select: { title: true, content: true } }),
  ]);
  if (!version || !current) return;

  await prisma.$transaction([
    prisma.chapterVersion.create({
      data: { chapterId, title: current.title, content: current.content },
    }),
    prisma.chapter.update({
      where: { id: chapterId },
      data: { title: version.title, content: version.content },
    }),
  ]);
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteChapter(storyId: string, chapterId: string) {
  await prisma.chapter.update({ where: { id: chapterId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function moveChapter(storyId: string, chapterId: string, direction: "up" | "down") {
  const chapters = await prisma.chapter.findMany({
    where: { storyId },
    orderBy: { position: "asc" },
    select: { id: true, position: true },
  });
  const index = chapters.findIndex((c) => c.id === chapterId);
  if (index === -1) return;

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= chapters.length) return;

  await prisma.$transaction([
    prisma.chapter.update({
      where: { id: chapters[index].id },
      data: { position: chapters[swapWith].position },
    }),
    prisma.chapter.update({
      where: { id: chapters[swapWith].id },
      data: { position: chapters[index].position },
    }),
  ]);

  revalidatePath(`/stories/${storyId}`);
}

export async function toggleChapterScene(
  storyId: string,
  chapterId: string,
  sceneId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.chapterScene.upsert({
      where: { chapterId_sceneId: { chapterId, sceneId } },
      create: { chapterId, sceneId },
      update: {},
    });
  } else {
    await prisma.chapterScene
      .delete({ where: { chapterId_sceneId: { chapterId, sceneId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}
