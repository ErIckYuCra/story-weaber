"use client";

import { useState } from "react";
import { createRelationship, deleteRelationship } from "@/app/actions/relationships";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export type RelationshipItem = {
  id: string;
  label: string;
  characterAId: string;
  characterA: { id: string; name: string };
  characterBId: string;
  characterB: { id: string; name: string };
};

export function RelationshipSection({
  storyId,
  characterId,
  characterName,
  allCharacters,
  relationships,
}: {
  storyId: string;
  characterId: string;
  characterName: string;
  allCharacters: { id: string; name: string }[];
  relationships: RelationshipItem[];
}) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const related = relationships.filter(
    (r) => r.characterAId === characterId || r.characterBId === characterId,
  );
  const otherCharacters = allCharacters.filter((c) => c.id !== characterId);

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Relaciones
      </h3>

      {related.length > 0 && (
        <div className="mb-3 flex flex-col gap-2">
          {related.map((r) => {
            const isA = r.characterAId === characterId;
            const subjectName = isA ? characterName : r.characterA.name;
            const otherName = isA ? r.characterB.name : characterName;
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2 text-sm"
              >
                <span className="text-stone-700 dark:text-stone-200">
                  <span className="font-medium">{subjectName}</span> {r.label}{" "}
                  <span className="font-medium">{otherName}</span>
                </span>
                <button
                  onClick={() => setDeletingId(r.id)}
                  className="shrink-0 text-stone-400 hover:text-red-500 transition-colors"
                  aria-label="Borrar relación"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}

      {otherCharacters.length === 0 ? (
        <p className="text-sm text-stone-400">
          Crea otro personaje para poder definir relaciones.
        </p>
      ) : (
        <form
          action={createRelationship}
          className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3"
        >
          <input type="hidden" name="storyId" value={storyId} />
          <input type="hidden" name="characterAId" value={characterId} />
          <div className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
            <span className="shrink-0">{characterName} es</span>
            <input
              name="label"
              required
              placeholder="hermana de"
              className="min-w-0 flex-1 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <Select
            name="characterBId"
            options={otherCharacters.map((c) => ({ value: c.id, label: c.name }))}
          />
          <button
            type="submit"
            className="self-start text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            + Agregar relación
          </button>
        </form>
      )}

      <ConfirmDialog
        isOpen={!!deletingId}
        title="Borrar relación"
        message="¿Borrar esta relación entre personajes?"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteRelationship(storyId, deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}
