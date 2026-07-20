"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getPositionForNew } from "@/lib/position";
import type { ConvertibleType } from "@/lib/noteConvertTypes";

export async function convertNoteToEntity(
  storyId: string,
  noteId: string,
  targetType: ConvertibleType,
  title: string,
  worldCategory?: string,
) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return;

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note || note.convertedToId) return;

  let newId: string;

  switch (targetType) {
    case "character": {
      const [count, maxZ] = await Promise.all([
        prisma.character.count({ where: { storyId, deletedAt: null } }),
        prisma.character.aggregate({ where: { storyId }, _max: { boardZ: true } }),
      ]);
      const created = await prisma.character.create({
        data: {
          storyId,
          name: trimmedTitle,
          description: note.content,
          boardX: 40 + (count % 5) * 220,
          boardY: 40 + Math.floor(count / 5) * 160,
          boardZ: (maxZ._max.boardZ ?? 0) + 1,
        },
      });
      newId = created.id;
      break;
    }
    case "scene": {
      const last = await prisma.scene.findFirst({
        where: { storyId, actId: null },
        orderBy: { position: "desc" },
        select: { position: true },
      });
      const created = await prisma.scene.create({
        data: {
          storyId,
          title: trimmedTitle,
          content: note.content,
          position: getPositionForNew(last?.position ?? null),
        },
      });
      newId = created.id;
      break;
    }
    case "act": {
      const last = await prisma.act.findFirst({
        where: { storyId },
        orderBy: { position: "desc" },
        select: { position: true },
      });
      const created = await prisma.act.create({
        data: {
          storyId,
          title: trimmedTitle,
          description: note.content,
          position: getPositionForNew(last?.position ?? null),
        },
      });
      newId = created.id;
      break;
    }
    case "era": {
      const last = await prisma.era.findFirst({
        where: { storyId },
        orderBy: { position: "desc" },
        select: { position: true },
      });
      const created = await prisma.era.create({
        data: {
          storyId,
          title: trimmedTitle,
          description: note.content,
          position: getPositionForNew(last?.position ?? null),
        },
      });
      newId = created.id;
      break;
    }
    case "theme": {
      const duplicate = await prisma.theme.findFirst({
        where: { storyId, name: trimmedTitle, deletedAt: null },
      });
      if (duplicate) return;
      const [count, maxZ] = await Promise.all([
        prisma.theme.count({ where: { storyId, deletedAt: null } }),
        prisma.theme.aggregate({ where: { storyId }, _max: { boardZ: true } }),
      ]);
      const created = await prisma.theme.create({
        data: {
          storyId,
          name: trimmedTitle,
          description: note.content,
          boardX: 40 + (count % 5) * 220,
          boardY: 40 + Math.floor(count / 5) * 160,
          boardZ: (maxZ._max.boardZ ?? 0) + 1,
        },
      });
      newId = created.id;
      break;
    }
    case "thread": {
      const created = await prisma.plotThread.create({
        data: { storyId, title: trimmedTitle, description: note.content },
      });
      newId = created.id;
      break;
    }
    case "world": {
      const created = await prisma.worldEntry.create({
        data: {
          storyId,
          title: trimmedTitle,
          category: worldCategory || "Otro",
          description: note.content,
        },
      });
      newId = created.id;
      break;
    }
    case "event": {
      const last = await prisma.historyEvent.findFirst({
        where: { storyId, eraId: null },
        orderBy: { position: "desc" },
        select: { position: true },
      });
      const created = await prisma.historyEvent.create({
        data: {
          storyId,
          title: trimmedTitle,
          description: note.content,
          position: getPositionForNew(last?.position ?? null),
        },
      });
      newId = created.id;
      break;
    }
    default:
      return;
  }

  await prisma.note.update({
    where: { id: noteId },
    data: {
      convertedToType: targetType,
      convertedToId: newId,
      resolved: true,
      deletedAt: new Date(),
    },
  });

  revalidatePath(`/stories/${storyId}`);
}

export async function unconvertNote(storyId: string, noteId: string) {
  await prisma.note.update({
    where: { id: noteId },
    data: { convertedToType: null, convertedToId: null },
  });
  revalidatePath(`/stories/${storyId}`);
}
