export type LinkableEntity = {
  id: string;
  type: "character" | "world";
  name: string;
  description: string;
  aliases: string[];
};

export type TextSegment =
  | { kind: "text"; value: string }
  | { kind: "mention"; value: string; entity: LinkableEntity };

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildEntityIndex(
  characters: { id: string; name: string; description: string; aliases: string[] }[],
  worldEntries: { id: string; title: string; description: string; aliases: string[] }[],
): LinkableEntity[] {
  const entities: LinkableEntity[] = [
    ...characters
      .filter((c) => c.name.trim().length > 1)
      .map((c) => ({
        id: c.id,
        type: "character" as const,
        name: c.name,
        description: c.description,
        aliases: c.aliases,
      })),
    ...worldEntries
      .filter((w) => w.title.trim().length > 1)
      .map((w) => ({
        id: w.id,
        type: "world" as const,
        name: w.title,
        description: w.description,
        aliases: w.aliases,
      })),
  ];
  // Longer names first so "Juan Pérez" matches before "Juan" would.
  return entities.sort((a, b) => b.name.length - a.name.length);
}

// Cada entidad puede tener varios textos que apuntan a ella (su nombre + sus
// alias). Se aplana en pares texto→entidad, ordenados de más largo a más
// corto, para que un match más específico gane sobre uno más corto.
type AliasPair = { text: string; entity: LinkableEntity };

function buildAliasPairs(entities: LinkableEntity[], excludeId?: string): AliasPair[] {
  const pairs: AliasPair[] = [];
  for (const entity of entities) {
    if (entity.id === excludeId) continue;
    if (entity.name.trim().length > 1) pairs.push({ text: entity.name, entity });
    for (const alias of entity.aliases) {
      if (alias.trim().length > 1) pairs.push({ text: alias, entity });
    }
  }
  return pairs.sort((a, b) => b.text.length - a.text.length);
}

export function linkifyText(
  text: string,
  entities: LinkableEntity[],
  excludeId?: string,
): TextSegment[] {
  const pairs = buildAliasPairs(entities, excludeId);
  if (!text || pairs.length === 0) return [{ kind: "text", value: text }];

  const pattern = new RegExp(
    `\\b(${pairs.map((p) => escapeRegExp(p.text)).join("|")})\\b`,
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
    const pair = pairs.find((p) => p.text.toLowerCase() === matchedName.toLowerCase());
    if (pair) {
      segments.push({ kind: "mention", value: matchedName, entity: pair.entity });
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

// Devuelve los ids de las entidades cuyo nombre o alias aparece mencionado en
// el texto — se usa para avisar "¿olvidaste vincular a X?" sin renderizar nada.
export function findMentionedEntityIds(text: string, entities: LinkableEntity[]): Set<string> {
  const ids = new Set<string>();
  const pairs = buildAliasPairs(entities);
  if (!text || pairs.length === 0) return ids;

  const pattern = new RegExp(
    `\\b(${pairs.map((p) => escapeRegExp(p.text)).join("|")})\\b`,
    "giu",
  );
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const matchedName = match[0].toLowerCase();
    const pair = pairs.find((p) => p.text.toLowerCase() === matchedName);
    if (pair) ids.add(pair.entity.id);
  }
  return ids;
}
