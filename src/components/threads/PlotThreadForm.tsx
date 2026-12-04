"use client";

import { createPlotThread } from "@/app/actions/plot-threads";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

export function PlotThreadForm({ storyId, onDone }: { storyId: string; onDone?: () => void }) {
  return (
    <form
      action={createPlotThread}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Título</label>
        <input
          name="title"
          required
          autoFocus
          placeholder="Ej. ¿Quién traicionó a Ana?"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Descripción
        </label>
        <LinkableTextarea
          name="description"
          defaultValue=""
          rows={7}
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Crear hilo
      </button>
    </form>
  );
}
