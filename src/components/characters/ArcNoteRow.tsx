"use client";

import { useState, useTransition } from "react";
import { updateArcNote } from "@/app/actions/scene-characters";

export function ArcNoteRow({
  storyId,
  sceneId,
  sceneTitle,
  characterId,
  initialNote,
}: {
  storyId: string;
  sceneId: string;
  sceneTitle: string;
  characterId: string;
  initialNote: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-stone-200 dark:border-stone-800 p-3">
      <p className="text-sm font-medium text-stone-800 dark:text-stone-100 mb-1.5">
        {sceneTitle}
      </p>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder="¿Qué le pasa a este personaje aquí?"
        className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
      <button
        onClick={() =>
          startTransition(() => updateArcNote(storyId, sceneId, characterId, note))
        }
        disabled={isPending}
        className="mt-1.5 text-xs font-medium text-orange-700 dark:text-orange-500 hover:underline disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar nota"}
      </button>
    </div>
  );
}
