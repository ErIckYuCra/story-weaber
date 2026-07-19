"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { CharacterForm } from "./CharacterForm";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";

type Character = { id: string; name: string; description: string };

function CharacterChip({
  character,
  storyId,
  onSelect,
}: {
  character: Character;
  storyId: string;
  onSelect: () => void;
}) {
  const { isDragOver, onDragOver, onDragLeave, onDrop } = useTextDrop((text) =>
    appendTextToEntity(storyId, "character", character.id, text),
  );

  return (
    <button
      onClick={onSelect}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      title="Suelta aquí texto del bloc de notas para agregarlo a la descripción"
      className={`rounded-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-1.5 text-sm text-stone-700 dark:text-stone-200 shadow-sm hover:border-orange-500 hover:text-orange-700 hover:shadow-md dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-shadow transition-colors ${
        isDragOver ? "ring-2 ring-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/40" : ""
      }`}
    >
      {character.name}
    </button>
  );
}

export function CharacterList({
  storyId,
  characters,
  onSelect,
}: {
  storyId: string;
  characters: Character[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Personajes
        </h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {characters.length === 0 ? (
        <p className="text-sm text-stone-400">Aún no hay personajes.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {characters.map((c) => (
            <CharacterChip
              key={c.id}
              character={c}
              storyId={storyId}
              onSelect={() => onSelect(c.id)}
            />
          ))}
        </div>
      )}

      <SidePanel
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="Nuevo personaje"
      >
        <CharacterForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>
    </section>
  );
}
