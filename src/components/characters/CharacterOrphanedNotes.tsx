"use client";

import { useEffect, useState } from "react";
import {
  getOrphanedCharacterSceneNotes,
  getOrphanedCharacterEventNotes,
  discardOrphanedNote,
} from "@/app/actions/orphaned-notes";

type OrphanNote = {
  id: string;
  text: string;
  type: "sceneCharacter" | "eventCharacter";
};

export function CharacterOrphanedNotes({
  storyId,
  characterId,
}: {
  storyId: string;
  characterId: string;
}) {
  const [notes, setNotes] = useState<OrphanNote[] | null>(null);

  useEffect(() => {
    Promise.all([
      getOrphanedCharacterSceneNotes(characterId),
      getOrphanedCharacterEventNotes(characterId),
    ]).then(([sceneNotes, eventNotes]) => {
      setNotes([
        ...sceneNotes.map((n) => ({ id: n.id, text: n.arcNote ?? "", type: "sceneCharacter" as const })),
        ...eventNotes.map((n) => ({ id: n.id, text: n.note ?? "", type: "eventCharacter" as const })),
      ]);
    });
  }, [characterId]);

  async function handleDiscard(note: OrphanNote) {
    await discardOrphanedNote(storyId, note.type, note.id);
    setNotes((prev) => prev?.filter((n) => n.id !== note.id) ?? null);
  }

  if (!notes || notes.length === 0) return null;

  return (
    <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Notas sin escena
      </h3>
      <p className="text-xs text-stone-400 mb-2">
        La escena o evento donde escribiste esto ya no existe, pero tu nota se conservó.
      </p>
      <div className="flex flex-col gap-2">
        {notes.map((n) => (
          <div
            key={n.id}
            className="flex items-start justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3"
          >
            <p className="text-sm italic text-stone-600 dark:text-stone-300">
              {n.text || "(nota vacía)"}
            </p>
            <button
              onClick={() => handleDiscard(n)}
              className="shrink-0 text-xs text-stone-400 hover:text-red-500 transition-colors"
            >
              Descartar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
