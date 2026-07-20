"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  getPositionForNew,
  getPositionBetween,
  needsRebalance,
  rebalancedPositions,
} from "@/lib/position";

export async function createEra(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title || !storyId) return;

  const last = await prisma.era.findFirst({
    where: { storyId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.era.create({
    data: { storyId, title, position: getPositionForNew(last?.position ?? null) },
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function updateEra(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id || !title) return;

  await prisma.era.update({ where: { id }, data: { title, description: description || null } });
  revalidatePath(`/stories/${storyId}`);
}

export async function createEraFromUnassigned(storyId: string, title: string) {
  const trimmed = title.trim();
  if (!trimmed || !storyId) return;

  await prisma.$transaction(async (tx) => {
    const last = await tx.era.findFirst({
      where: { storyId },
      orderBy: { position: "desc" },
      select: { position: true },
    });
    const era = await tx.era.create({
      data: { storyId, title: trimmed, position: getPositionForNew(last?.position ?? null) },
    });
    await tx.historyEvent.updateMany({
      where: { storyId, eraId: null, deletedAt: null },
      data: { eraId: era.id },
    });
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function deleteEra(storyId: string, eraId: string) {
  await prisma.$transaction([
    prisma.historyEvent.updateMany({ where: { eraId }, data: { eraId: null } }),
    prisma.era.update({ where: { id: eraId }, data: { deletedAt: new Date() } }),
  ]);
  revalidatePath(`/stories/${storyId}`);
}

export async function reorderEra(
  storyId: string,
  eraId: string,
  prevEraId: string | null,
  nextEraId: string | null,
) {
  const [prev, next] = await Promise.all([
    prevEraId
      ? prisma.era.findUnique({ where: { id: prevEraId }, select: { position: true } })
      : null,
    nextEraId
      ? prisma.era.findUnique({ where: { id: nextEraId }, select: { position: true } })
      : null,
  ]);
  const prevPos = prev?.position ?? null;
  const nextPos = next?.position ?? null;

  await prisma.era.update({
    where: { id: eraId },
    data: { position: getPositionBetween(prevPos, nextPos) },
  });

  if (needsRebalance(prevPos, nextPos)) {
    const siblings = await prisma.era.findMany({
      where: { storyId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const updates = rebalancedPositions(siblings);
    await prisma.$transaction(
      updates.map((u) => prisma.era.update({ where: { id: u.id }, data: { position: u.position } })),
    );
  }

  revalidatePath(`/stories/${storyId}`);
}
