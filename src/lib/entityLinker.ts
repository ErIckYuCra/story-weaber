export type LinkableEntity = {
  id: string;
  type: "character" | "world";
  name: string;
  description: string;
};

export type TextSegment =
  | { kind: "text"; value: string }
  | { kind: "mention"; value: string; entity: LinkableEntity };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildEntityIndex(
  characters: { id: string; name: string; description: string }[],
  worldEntries: { id: string; title: string; description: string }[],
): LinkableEntity[] {
  const entities: LinkableEntity[] = [
    ...characters
      .filter((c) => c.name.trim().length > 1)
      .map((c) => ({ id: c.id, type: "character" as const, name: c.name, description: c.description })),
    ...worldEntries
      .filter((w) => w.title.trim().length > 1)
      .map((w) => ({ id: w.id, type: "world" as const, name: w.title, description: w.description })),
  ];
  // Longer names first so "Juan Pérez" matches before "Juan" would.
  return entities.sort((a, b) => b.name.length - a.name.length);
}

export function linkifyText(
  text: string,
  entities: LinkableEntity[],
  excludeId?: string,
): TextSegment[] {
  const candidates = entities.filter((e) => e.id !== excludeId);
  if (!text || candidates.length === 0) return [{ kind: "text", value: text }];

  const pattern = new RegExp(
    `\\b(${candidates.map((e) => escapeRegExp(e.name)).join("|")})\\b`,
    "giu",
  );

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: "text", value: text.slice(lastIndex, match.index) });
    }
    const matchedName = match[0];
    const entity = candidates.find((e) => e.name.toLowerCase() === matchedName.toLowerCase());
    if (entity) {
      segments.push({ kind: "mention", value: matchedName, entity });
    } else {
      segments.push({ kind: "text", value: matchedName });
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ kind: "text", value: text.slice(lastIndex) });
  }
  return segments;
}

// Devuelve los ids de las entidades cuyo nombre aparece mencionado en el
// texto — se usa para avisar "¿olvidaste vincular a X?" sin renderizar nada.
export function findMentionedEntityIds(text: string, entities: LinkableEntity[]): Set<string> {
  const ids = new Set<string>();
  if (!text || entities.length === 0) return ids;

  const pattern = new RegExp(
    `\\b(${entities.map((e) => escapeRegExp(e.name)).join("|")})\\b`,
    "giu",
  );
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const matchedName = match[0].toLowerCase();
    const entity = entities.find((e) => e.name.toLowerCase() === matchedName);
    if (entity) ids.add(entity.id);
  }
  return ids;
}
