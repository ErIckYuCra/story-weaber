"use server";

import { prisma } from "@/lib/prisma";
import { noteCategoryLabel } from "@/lib/noteCategory";

const CATEGORY_ORDER = ["Lugar", "Facción", "Símbolo", "Regla", "Historia", "Otro"] as const;
const SEP = "=".repeat(60);
const SUBSEP = "-".repeat(60);

function section(title: string): string {
  return `${SEP}\n${title.toUpperCase()}\n${SEP}\n`;
}

export async function exportStoryOutline(storyId: string): Promise<string> {
  const notDeleted = { deletedAt: null } as const;

  const [
    story,
    themes,
    characters,
    relationships,
    worldEntries,
    notes,
    eras,
    historyEvents,
    plotThreads,
    acts,
    scenes,
  ] = await Promise.all([
      prisma.story.findUnique({
        where: { id: storyId },
        select: { title: true, description: true },
      }),
      prisma.theme.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          resolution: true,
          aphorisms: { orderBy: { createdAt: "asc" }, select: { content: true } },
          relationshipsA: {
            where: { themeB: { deletedAt: null } },
            select: { label: true, themeB: { select: { name: true } } },
          },
          relationshipsB: {
            where: { themeA: { deletedAt: null } },
            select: { label: true, themeA: { select: { name: true } } },
          },
        },
      }),
      prisma.character.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          aliases: true,
          description: true,
          want: true,
          secretDesire: true,
          need: true,
          wound: true,
          arcChange: true,
        },
      }),
      prisma.characterRelationship.findMany({
        where: { storyId, characterA: { deletedAt: null }, characterB: { deletedAt: null } },
        select: {
          label: true,
          characterA: { select: { name: true } },
          characterB: { select: { name: true } },
        },
      }),
      prisma.worldEntry.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { createdAt: "asc" },
        select: {
          title: true,
          aliases: true,
          category: true,
          description: true,
          scenes: {
            where: { scene: { deletedAt: null } },
            select: { note: true, scene: { select: { title: true } } },
          },
          characters: {
            where: { character: { deletedAt: null } },
            select: { character: { select: { name: true } } },
          },
        },
      }),
      prisma.note.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { createdAt: "asc" },
        select: {
          content: true,
          category: true,
          resolved: true,
          scene: { select: { title: true } },
          characters: {
            where: { character: { deletedAt: null } },
            select: { character: { select: { name: true } } },
          },
          plotThreads: {
            where: { plotThread: { deletedAt: null } },
            select: { plotThread: { select: { title: true } } },
          },
          acts: {
            where: { act: { deletedAt: null } },
            select: { act: { select: { title: true } } },
          },
          historyEvents: {
            where: { event: { deletedAt: null } },
            select: { event: { select: { title: true } } },
          },
        },
      }),
      prisma.era.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { position: "asc" },
        select: { id: true, title: true, description: true },
      }),
      prisma.historyEvent.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { position: "asc" },
        select: {
          eraId: true,
          title: true,
          timeLabel: true,
          description: true,
          characters: { select: { note: true, character: { select: { name: true } } } },
          threads: { select: { note: true, plotThread: { select: { title: true } } } },
        },
      }),
      prisma.plotThread.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { createdAt: "asc" },
        select: { title: true, status: true, description: true },
      }),
      prisma.act.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { position: "asc" },
        select: { id: true, title: true, description: true },
      }),
      prisma.scene.findMany({
        where: { storyId, ...notDeleted },
        orderBy: { position: "asc" },
        select: {
          actId: true,
          title: true,
          content: true,
          status: true,
          inWorldTime: true,
          characters: {
            where: { character: { deletedAt: null } },
            select: { arcNote: true, character: { select: { name: true } } },
          },
          themes: { where: { theme: { deletedAt: null } }, select: { theme: { select: { name: true } } } },
          plotThreads: {
            where: { plotThread: { deletedAt: null } },
            select: { progressNote: true, plotThread: { select: { title: true } } },
          },
          notes: { where: notDeleted, select: { content: true } },
        },
      }),
    ]);

  if (!story) throw new Error("Historia no encontrada");

  const lines: string[] = [];
  lines.push(story.title.toUpperCase());
  if (story.description) lines.push(story.description);
  lines.push("");

  // Temas
  lines.push(section("Temas"));
  if (themes.length === 0) {
    lines.push("(sin temas)\n");
  } else {
    for (const t of themes) {
      lines.push(t.name);
      if (t.description) lines.push(`  Pregunta central: ${t.description}`);
      if (t.resolution) lines.push(`  Resolución: ${t.resolution}`);
      for (const a of t.aphorisms) {
        lines.push(`  Aforismo: ${a.content}`);
      }
      for (const r of t.relationshipsA) {
        lines.push(`  ${r.label} ${r.themeB.name}`);
      }
      for (const r of t.relationshipsB) {
        lines.push(`  ${r.label} ${r.themeA.name}`);
      }
      lines.push("");
    }
  }

  // Personajes
  lines.push(section("Personajes"));
  if (characters.length === 0) {
    lines.push("(sin personajes)\n");
  } else {
    for (const c of characters) {
      lines.push(c.name);
      if (c.aliases.length > 0) lines.push(`  También conocido como: ${c.aliases.join(", ")}`);
      if (c.want) lines.push(`  Quiere: ${c.want}`);
      if (c.secretDesire) lines.push(`  Deseo secreto: ${c.secretDesire}`);
      if (c.need) lines.push(`  Necesita: ${c.need}`);
      if (c.wound) lines.push(`  Herida: ${c.wound}`);
      if (c.arcChange) lines.push(`  Cambio de arco: ${c.arcChange}`);
      if (c.description) lines.push(`  Descripción: ${c.description}`);
      const rels = relationships.filter(
        (r) => r.characterA.name === c.name || r.characterB.name === c.name,
      );
      for (const r of rels) {
        const other = r.characterA.name === c.name ? r.characterB.name : r.characterA.name;
        lines.push(`  Relación con ${other}: ${r.label}`);
      }
      lines.push("");
    }
  }

  // Ubicaciones y mundo
  lines.push(section("Ubicaciones y mundo"));
  if (worldEntries.length === 0) {
    lines.push("(sin entradas de mundo)\n");
  } else {
    for (const cat of CATEGORY_ORDER) {
      const entries = worldEntries.filter((w) => w.category === cat);
      if (entries.length === 0) continue;
      lines.push(`[${cat}]`);
      for (const w of entries) {
        lines.push(`  ${w.title}: ${w.description}`);
        if (w.aliases.length > 0) {
          lines.push(`    También conocido como: ${w.aliases.join(", ")}`);
        }
        if (w.characters.length > 0) {
          lines.push(`    Personajes: ${w.characters.map((c) => c.character.name).join(", ")}`);
        }
        if (w.scenes.length > 0) {
          lines.push(
            `    Escenas: ${w.scenes
              .map((s) => (s.note ? `${s.scene.title} (${s.note})` : s.scene.title))
              .join(", ")}`,
          );
        }
      }
      lines.push("");
    }
  }

  // Notas
  lines.push(section("Notas"));
  if (notes.length === 0) {
    lines.push("(sin notas)\n");
  } else {
    for (const n of notes) {
      const status = n.resolved ? " [resuelta]" : "";
      lines.push(`[${noteCategoryLabel(n.category)}]${status} ${n.content}`);
      const links: string[] = [];
      if (n.scene) links.push(`Escena: ${n.scene.title}`);
      if (n.acts.length > 0) links.push(`Acto: ${n.acts.map((a) => a.act.title).join(", ")}`);
      if (n.characters.length > 0) {
        links.push(`Personajes: ${n.characters.map((c) => c.character.name).join(", ")}`);
      }
      if (n.plotThreads.length > 0) {
        links.push(`Hilos: ${n.plotThreads.map((p) => p.plotThread.title).join(", ")}`);
      }
      if (n.historyEvents.length > 0) {
        links.push(`Eventos: ${n.historyEvents.map((e) => e.event.title).join(", ")}`);
      }
      if (links.length > 0) lines.push(`  ${links.join(" · ")}`);
      lines.push("");
    }
  }

  // Backstory
  lines.push(section("Backstory"));
  if (eras.length === 0 && historyEvents.length === 0) {
    lines.push("(sin backstory)\n");
  } else {
    const eventsByEra = (eraId: string | null) => historyEvents.filter((e) => e.eraId === eraId);
    function printEvent(e: (typeof historyEvents)[number]) {
      const label = e.timeLabel ? ` (${e.timeLabel})` : "";
      lines.push(`  - ${e.title}${label}`);
      if (e.description) lines.push(`    ${e.description}`);
      for (const c of e.characters) {
        lines.push(`    Personaje: ${c.character.name}${c.note ? ` — ${c.note}` : ""}`);
      }
      for (const t of e.threads) {
        lines.push(`    Hilo: ${t.plotThread.title}${t.note ? ` — ${t.note}` : ""}`);
      }
    }
    for (const era of eras) {
      lines.push(`Era: ${era.title}`);
      if (era.description) lines.push(`  ${era.description}`);
      eventsByEra(era.id).forEach(printEvent);
      lines.push("");
    }
    const noEraEvents = eventsByEra(null);
    if (noEraEvents.length > 0) {
      lines.push("Sin era asignada:");
      noEraEvents.forEach(printEvent);
      lines.push("");
    }
  }

  // Hilos argumentales
  lines.push(section("Hilos argumentales"));
  if (plotThreads.length === 0) {
    lines.push("(sin hilos argumentales)\n");
  } else {
    for (const t of plotThreads) {
      lines.push(`${t.title} [${t.status}]`);
      if (t.description) lines.push(`  ${t.description}`);
      lines.push("");
    }
  }

  // Trama por actos
  lines.push(section("Trama"));
  function printScene(s: (typeof scenes)[number]) {
    const timeLabel = s.inWorldTime ? ` — ${s.inWorldTime}` : "";
    lines.push(`  Escena: ${s.title} [${s.status}]${timeLabel}`);
    if (s.content) lines.push(`    ${s.content}`);
    for (const c of s.characters) {
      lines.push(`    Personaje: ${c.character.name}${c.arcNote ? ` — ${c.arcNote}` : ""}`);
    }
    if (s.themes.length > 0) {
      lines.push(`    Temas: ${s.themes.map((t) => t.theme.name).join(", ")}`);
    }
    for (const p of s.plotThreads) {
      lines.push(`    Hilo: ${p.plotThread.title}${p.progressNote ? ` — ${p.progressNote}` : ""}`);
    }
    for (const n of s.notes) {
      lines.push(`    Nota: ${n.content}`);
    }
    lines.push("");
  }

  for (const act of acts) {
    lines.push(`ACTO: ${act.title}`);
    if (act.description) lines.push(`  ${act.description}`);
    lines.push("");
    scenes.filter((s) => s.actId === act.id).forEach(printScene);
    lines.push(SUBSEP);
    lines.push("");
  }
  const noActScenes = scenes.filter((s) => s.actId === null);
  if (noActScenes.length > 0) {
    lines.push("SIN ACTO ASIGNADO");
    lines.push("");
    noActScenes.forEach(printScene);
  }

  return lines.join("\n");
}
