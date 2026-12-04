"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { escapeRegExp } from "@/lib/entityLinker";
import { addEntityAlias } from "@/app/actions/entity-links";

function replaceWholeWord(text: string, search: string, replacement: string): { next: string; count: number } {
  const pattern = new RegExp(`\\b${escapeRegExp(search)}\\b`, "giu");
  let count = 0;
  const next = text.replace(pattern, () => {
    count++;
    return replacement;
  });
  return { next, count };
}

// Procesa un lote de filas de un mismo modelo: por cada fila, reemplaza en
// los campos indicados y (si no es dryRun) guarda solo las filas que
// cambiaron. Devuelve el total de apariciones reemplazadas.
async function processRows<T extends Record<string, unknown> & { id: string }>(
  rows: T[],
  fields: string[],
  search: string,
  replacement: string,
  dryRun: boolean,
  update: (id: string, data: Record<string, string>) => Promise<unknown>,
): Promise<number> {
  let total = 0;
  for (const row of rows) {
    const data: Record<string, string> = {};
    for (const field of fields) {
      const value = row[field];
      if (typeof value !== "string" || !value) continue;
      const { next, count } = replaceWholeWord(value, search, replacement);
      if (count > 0) {
        data[field] = next;
        total += count;
      }
    }
    if (!dryRun && Object.keys(data).length > 0) {
      await update(row.id, data);
    }
  }
  return total;
}

// Recorre todos los campos de texto libre de la historia donde pueden
// aparecer menciones a personajes/entradas de mundo (los mismos que usan
// LinkableTextarea) y reemplaza toda aparición de `search` (palabra
// completa, sin distinguir mayúsculas) por `replacement`. Con dryRun=true
// solo cuenta, no escribe nada.
async function runReplacement(
  storyId: string,
  search: string,
  replacement: string,
  dryRun: boolean,
): Promise<number> {
  if (!search.trim() || !replacement.trim() || search.trim() === replacement.trim()) return 0;

  const notDeleted = { deletedAt: null };

  const [
    characters,
    scenes,
    notes,
    worldEntries,
    acts,
    eras,
    historyEvents,
    plotThreads,
    themes,
    chapters,
    sceneCharacters,
    worldEntryScenes,
    scenePlotThreads,
    historyEventCharacters,
    historyEventThreads,
    themeAphorisms,
    themeRelationships,
  ] = await Promise.all([
    prisma.character.findMany({
      where: { storyId, ...notDeleted },
      select: { id: true, description: true, want: true, secretDesire: true, need: true, wound: true, arcChange: true },
    }),
    prisma.scene.findMany({ where: { storyId, ...notDeleted }, select: { id: true, content: true } }),
    prisma.note.findMany({ where: { storyId, ...notDeleted }, select: { id: true, content: true } }),
    prisma.worldEntry.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true } }),
    prisma.act.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true } }),
    prisma.era.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true } }),
    prisma.historyEvent.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true } }),
    prisma.plotThread.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true } }),
    prisma.theme.findMany({ where: { storyId, ...notDeleted }, select: { id: true, description: true, resolution: true } }),
    prisma.chapter.findMany({ where: { storyId, ...notDeleted }, select: { id: true, content: true } }),
    prisma.sceneCharacter.findMany({ where: { scene: { storyId } }, select: { id: true, arcNote: true } }),
    prisma.worldEntryScene.findMany({
      where: { worldEntry: { storyId } },
      select: { worldEntryId: true, sceneId: true, note: true },
    }),
    prisma.scenePlotThread.findMany({ where: { scene: { storyId } }, select: { id: true, progressNote: true } }),
    prisma.historyEventCharacter.findMany({ where: { event: { storyId } }, select: { id: true, note: true } }),
    prisma.historyEventThread.findMany({ where: { event: { storyId } }, select: { id: true, note: true } }),
    prisma.themeAphorism.findMany({ where: { theme: { storyId } }, select: { id: true, content: true } }),
    prisma.themeRelationship.findMany({ where: { storyId }, select: { id: true, note: true } }),
  ]);

  let total = 0;

  total += await processRows(characters, ["description", "want", "secretDesire", "need", "wound", "arcChange"], search, replacement, dryRun, (id, data) =>
    prisma.character.update({ where: { id }, data }),
  );
  total += await processRows(scenes, ["content"], search, replacement, dryRun, (id, data) =>
    prisma.scene.update({ where: { id }, data }),
  );
  total += await processRows(notes, ["content"], search, replacement, dryRun, (id, data) =>
    prisma.note.update({ where: { id }, data }),
  );
  total += await processRows(worldEntries, ["description"], search, replacement, dryRun, (id, data) =>
    prisma.worldEntry.update({ where: { id }, data }),
  );
  total += await processRows(acts, ["description"], search, replacement, dryRun, (id, data) =>
    prisma.act.update({ where: { id }, data }),
  );
  total += await processRows(eras, ["description"], search, replacement, dryRun, (id, data) =>
    prisma.era.update({ where: { id }, data }),
  );
  total += await processRows(historyEvents, ["description"], search, replacement, dryRun, (id, data) =>
    prisma.historyEvent.update({ where: { id }, data }),
  );
  total += await processRows(plotThreads, ["description"], search, replacement, dryRun, (id, data) =>
    prisma.plotThread.update({ where: { id }, data }),
  );
  total += await processRows(themes, ["description", "resolution"], search, replacement, dryRun, (id, data) =>
    prisma.theme.update({ where: { id }, data }),
  );
  total += await processRows(chapters, ["content"], search, replacement, dryRun, (id, data) =>
    prisma.chapter.update({ where: { id }, data }),
  );
  total += await processRows(sceneCharacters, ["arcNote"], search, replacement, dryRun, (id, data) =>
    prisma.sceneCharacter.update({ where: { id }, data }),
  );
  total += await processRows(scenePlotThreads, ["progressNote"], search, replacement, dryRun, (id, data) =>
    prisma.scenePlotThread.update({ where: { id }, data }),
  );
  total += await processRows(historyEventCharacters, ["note"], search, replacement, dryRun, (id, data) =>
    prisma.historyEventCharacter.update({ where: { id }, data }),
  );
  total += await processRows(historyEventThreads, ["note"], search, replacement, dryRun, (id, data) =>
    prisma.historyEventThread.update({ where: { id }, data }),
  );
  total += await processRows(themeAphorisms, ["content"], search, replacement, dryRun, (id, data) =>
    prisma.themeAphorism.update({ where: { id }, data }),
  );
  total += await processRows(themeRelationships, ["note"], search, replacement, dryRun, (id, data) =>
    prisma.themeRelationship.update({ where: { id }, data }),
  );

  // WorldEntryScene no tiene id propio (llave compuesta) — se procesa aparte.
  for (const row of worldEntryScenes) {
    if (!row.note) continue;
    const { next, count } = replaceWholeWord(row.note, search, replacement);
    if (count > 0) {
      total += count;
      if (!dryRun) {
        await prisma.worldEntryScene.update({
          where: { worldEntryId_sceneId: { worldEntryId: row.worldEntryId, sceneId: row.sceneId } },
          data: { note: next },
        });
      }
    }
  }

  return total;
}

export async function previewReferenceReplacement(
  storyId: string,
  search: string,
  replacement: string,
): Promise<number> {
  return runReplacement(storyId, search, replacement, true);
}

export async function applyReferenceReplacement(
  storyId: string,
  search: string,
  replacement: string,
  aliasTarget?: { entityType: "character" | "world"; entityId: string },
): Promise<number> {
  const count = await runReplacement(storyId, search, replacement, false);
  if (aliasTarget) {
    await addEntityAlias(storyId, aliasTarget.entityType, aliasTarget.entityId, replacement.trim());
  }
  revalidatePath(`/stories/${storyId}`);
  return count;
}
