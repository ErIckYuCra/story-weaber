"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  getPositionForNew,
  getPositionBetween,
  needsRebalance,
  rebalancedPositions,
} from "@/lib/position";

export async function createScene(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const actId = String(formData.get("actId") || "") || null;
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  if (!title || !storyId) return;

  const last = await prisma.scene.findFirst({
    where: { storyId, actId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.scene.create({
    data: {
      storyId,
      actId,
      title,
      content,
      position: getPositionForNew(last?.position ?? null),
    },
  });

  revalidatePath(`/stories/${storyId}`);
}

const SCENE_STATUSES = ["idea", "borrador", "revisado", "final"] as const;

export async function updateScene(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const inWorldTime = String(formData.get("inWorldTime") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "idea");
  const status = (SCENE_STATUSES as readonly string[]).includes(statusRaw)
    ? statusRaw
    : "idea";
  if (!id || !title) return;

  await prisma.scene.update({
    where: { id },
    data: { title, content, status, inWorldTime: inWorldTime || null },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteScene(storyId: string, sceneId: string) {
  await prisma.scene.update({ where: { id: sceneId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function reorderScene(
  storyId: string,
  sceneId: string,
  actId: string | null,
  prevSceneId: string | null,
  nextSceneId: string | null,
) {
  const [prev, next] = await Promise.all([
    prevSceneId
      ? prisma.scene.findUnique({ where: { id: prevSceneId }, select: { position: true } })
      : null,
    nextSceneId
      ? prisma.scene.findUnique({ where: { id: nextSceneId }, select: { position: true } })
      : null,
  ]);
  const prevPos = prev?.position ?? null;
  const nextPos = next?.position ?? null;

  await prisma.scene.update({
    where: { id: sceneId },
    data: { actId, position: getPositionBetween(prevPos, nextPos) },
  });

  if (needsRebalance(prevPos, nextPos)) {
    const siblings = await prisma.scene.findMany({
      where: { storyId, actId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const updates = rebalancedPositions(siblings);
    await prisma.$transaction(
      updates.map((u) => prisma.scene.update({ where: { id: u.id }, data: { position: u.position } })),
    );
  }

  revalidatePath(`/stories/${storyId}`);
}
