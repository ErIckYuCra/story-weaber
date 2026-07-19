"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  getPositionForNew,
  getPositionBetween,
  needsRebalance,
  rebalancedPositions,
} from "@/lib/position";

export async function createHistoryEvent(formData: FormData) {
  const storyId = String(formData.get("storyId"));
  const eraId = String(formData.get("eraId") || "") || null;
  const title = String(formData.get("title") ?? "").trim();
  const timeLabel = String(formData.get("timeLabel") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  if (!title || !storyId) return;

  const last = await prisma.historyEvent.findFirst({
    where: { storyId, eraId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.historyEvent.create({
    data: {
      storyId,
      eraId,
      title,
      timeLabel: timeLabel || null,
      description: description || null,
      sceneId,
      position: getPositionForNew(last?.position ?? null),
    },
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function updateHistoryEvent(formData: FormData) {
  const id = String(formData.get("id"));
  const storyId = String(formData.get("storyId"));
  const title = String(formData.get("title") ?? "").trim();
  const timeLabel = String(formData.get("timeLabel") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const sceneId = String(formData.get("sceneId") || "") || null;
  if (!id || !title) return;

  await prisma.historyEvent.update({
    where: { id },
    data: { title, timeLabel: timeLabel || null, description: description || null, sceneId },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function deleteHistoryEvent(storyId: string, eventId: string) {
  await prisma.historyEvent.update({ where: { id: eventId }, data: { deletedAt: new Date() } });
  revalidatePath(`/stories/${storyId}`);
}

export async function reorderHistoryEvent(
  storyId: string,
  eventId: string,
  eraId: string | null,
  prevEventId: string | null,
  nextEventId: string | null,
) {
  const [prev, next] = await Promise.all([
    prevEventId
      ? prisma.historyEvent.findUnique({ where: { id: prevEventId }, select: { position: true } })
      : null,
    nextEventId
      ? prisma.historyEvent.findUnique({ where: { id: nextEventId }, select: { position: true } })
      : null,
  ]);
  const prevPos = prev?.position ?? null;
  const nextPos = next?.position ?? null;

  await prisma.historyEvent.update({
    where: { id: eventId },
    data: { eraId, position: getPositionBetween(prevPos, nextPos) },
  });

  if (needsRebalance(prevPos, nextPos)) {
    const siblings = await prisma.historyEvent.findMany({
      where: { storyId, eraId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const updates = rebalancedPositions(siblings);
    await prisma.$transaction(
      updates.map((u) =>
        prisma.historyEvent.update({ where: { id: u.id }, data: { position: u.position } }),
      ),
    );
  }

  revalidatePath(`/stories/${storyId}`);
}

export async function toggleEventCharacter(
  storyId: string,
  eventId: string,
  characterId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.historyEventCharacter.upsert({
      where: { eventId_characterId: { eventId, characterId } },
      create: { eventId, characterId },
      update: {},
    });
  } else {
    await prisma.historyEventCharacter
      .delete({ where: { eventId_characterId: { eventId, characterId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function updateEventCharacterNote(
  storyId: string,
  eventId: string,
  characterId: string,
  note: string,
) {
  await prisma.historyEventCharacter.update({
    where: { eventId_characterId: { eventId, characterId } },
    data: { note: note || null },
  });
  revalidatePath(`/stories/${storyId}`);
}

export async function toggleEventThread(
  storyId: string,
  eventId: string,
  plotThreadId: string,
  attach: boolean,
) {
  if (attach) {
    await prisma.historyEventThread.upsert({
      where: { eventId_plotThreadId: { eventId, plotThreadId } },
      create: { eventId, plotThreadId },
      update: {},
    });
  } else {
    await prisma.historyEventThread
      .delete({ where: { eventId_plotThreadId: { eventId, plotThreadId } } })
      .catch(() => {});
  }
  revalidatePath(`/stories/${storyId}`);
}

export async function updateEventThreadNote(
  storyId: string,
  eventId: string,
  plotThreadId: string,
  note: string,
) {
  await prisma.historyEventThread.update({
    where: { eventId_plotThreadId: { eventId, plotThreadId } },
    data: { note: note || null },
  });
  revalidatePath(`/stories/${storyId}`);
}
