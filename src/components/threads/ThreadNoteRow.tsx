"use client";

import { useState, useTransition } from "react";
import { updateThreadProgressNote, toggleScenePlotThread } from "@/app/actions/plot-threads";

export function ThreadNoteRow({
  storyId,
  sceneId,
  sceneTitle,
  plotThreadId,
  initialNote,
}: {
  storyId: string;
  sceneId: string;
  sceneTitle: string;
  plotThreadId: string;
  initialNote: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-stone-200 dark:border-stone-800 p-3">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <p className="text-sm font-medium text-stone-800 dark:text-stone-100">{sceneTitle}</p>
        <button
          onClick={() =>
            startTransition(() => toggleScenePlotThread(storyId, sceneId, plotThreadId, false))
          }
          disabled={isPending}
          className="shrink-0 text-xs text-stone-400 hover:text-red-500 transition-colors"
        >
          Quitar
        </button>
      </div>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder="¿Cómo avanza este hilo en esta escena?"
        className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
      <button
        onClick={() =>
          startTransition(() => updateThreadProgressNote(storyId, sceneId, plotThreadId, note))
        }
        disabled={isPending}
        className="mt-1.5 text-xs font-medium text-orange-700 dark:text-orange-500 hover:underline disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar nota"}
      </button>
    </div>
  );
}
