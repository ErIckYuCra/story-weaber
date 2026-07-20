"use client";

import { useState, useTransition } from "react";
import { updateArcNote } from "@/app/actions/scene-characters";
import { Linkified } from "@/components/write/EntityLinkedText";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

export function ArcNoteRow({
  storyId,
  sceneId,
  sceneTitle,
  characterId,
  initialNote,
  sceneContent,
}: {
  storyId: string;
  sceneId: string;
  sceneTitle: string;
  characterId: string;
  initialNote: string;
  sceneContent?: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-stone-200 dark:border-stone-800 p-3">
      <p className="text-sm font-medium text-stone-800 dark:text-stone-100 mb-1.5">
        {sceneTitle}
      </p>
      {sceneContent !== undefined && (
        <p
          className="mb-2 line-clamp-3 rounded-md bg-stone-50 dark:bg-stone-800/60 px-2 py-1.5 font-serif text-xs leading-relaxed text-stone-500 dark:text-stone-400"
          title="Contenido de la escena (solo lectura aquí)"
        >
          {sceneContent ? <Linkified text={sceneContent} /> : "Sin contenido todavía."}
        </p>
      )}
      <LinkableTextarea
        value={note}
        onChange={setNote}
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
