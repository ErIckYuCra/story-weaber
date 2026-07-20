"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  getPositionForNew,
  getPositionBetween,
  needsRebalance,
  rebalancedPositions,
} from "@/lib/position";

export async function createAct(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title || !storyId) return;

  const last = await prisma.act.findFirst({
    where: { storyId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.act.create({
    data: { storyId, title, position: getPositionForNew(last?.position ?? null) },
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function updateAct(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id || !title) return;

  await prisma.act.update({ where: { id }, data: { title, description: description || null } });
  revalidatePath(`/stories/${storyId}`);
}

export async function createActFromUnassigned(storyId: string, title: string) {
  const trimmed = title.trim();
  if (!trimmed || !storyId) return;

  await prisma.$transaction(async (tx) => {
    const last = await tx.act.findFirst({
      where: { storyId },
      orderBy: { position: "desc" },
      select: { position: true },
    });
    const act = await tx.act.create({
      data: { storyId, title: trimmed, position: getPositionForNew(last?.position ?? null) },
    });
    await tx.scene.updateMany({
      where: { storyId, actId: null, deletedAt: null },
      data: { actId: act.id },
    });
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function deleteAct(storyId: string, actId: string) {
  await prisma.$transaction([
    prisma.scene.updateMany({ where: { actId }, data: { actId: null } }),
    prisma.chapter.updateMany({ where: { actId }, data: { actId: null } }),
    prisma.act.update({ where: { id: actId }, data: { deletedAt: new Date() } }),
  ]);
  revalidatePath(`/stories/${storyId}`);
}

export async function reorderAct(
  storyId: string,
  actId: string,
  prevActId: string | null,
  nextActId: string | null,
) {
  const [prev, next] = await Promise.all([
    prevActId
      ? prisma.act.findUnique({ where: { id: prevActId }, select: { position: true } })
      : null,
    nextActId
      ? prisma.act.findUnique({ where: { id: nextActId }, select: { position: true } })
      : null,
  ]);
  const prevPos = prev?.position ?? null;
  const nextPos = next?.position ?? null;

  await prisma.act.update({
    where: { id: actId },
    data: { position: getPositionBetween(prevPos, nextPos) },
  });

  if (needsRebalance(prevPos, nextPos)) {
    const siblings = await prisma.act.findMany({
      where: { storyId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const updates = rebalancedPositions(siblings);
    await prisma.$transaction(
      updates.map((u) => prisma.act.update({ where: { id: u.id }, data: { position: u.position } })),
    );
  }

  revalidatePath(`/stories/${storyId}`);
}
