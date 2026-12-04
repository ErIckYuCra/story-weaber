"use client";

import { useMemo } from "react";
import { findMentionedEntityIds, type LinkableEntity } from "@/lib/entityLinker";
import { IconBell } from "@/components/ui/icons";

export function UnlinkedMentionsWarning({
  content,
  allCharacters,
  linkedIds,
  onLink,
}: {
  content: string;
  allCharacters: { id: string; name: string }[];
  linkedIds: Set<string>;
  onLink: (characterId: string) => void;
}) {
  const unlinked = useMemo(() => {
    const entities: LinkableEntity[] = allCharacters.map((c) => ({
      id: c.id,
      type: "character",
      name: c.name,
      description: "",
      aliases: [],
    }));
    const mentionedIds = findMentionedEntityIds(content, entities);
    return allCharacters.filter((c) => mentionedIds.has(c.id) && !linkedIds.has(c.id));
  }, [content, allCharacters, linkedIds]);

  if (unlinked.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs">
      <IconBell className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
      <span className="text-amber-800 dark:text-amber-300">
        Mencionas en el texto a alguien que no está vinculado aquí:
      </span>
      {unlinked.map((c) => (
        <button
          key={c.id}
          onClick={() => onLink(c.id)}
          className="rounded-full bg-amber-600 px-2.5 py-1 font-medium text-white hover:bg-amber-500 transition-colors"
        >
          + Vincular a {c.name}
        </button>
      ))}
    </div>
  );
}
