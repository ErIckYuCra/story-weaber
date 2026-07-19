"use client";

import { createEra } from "@/app/actions/eras";

export function EraForm({ storyId, onDone }: { storyId: string; onDone?: () => void }) {
  return (
    <form
      action={createEra}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Título de la era
        </label>
        <input
          name="title"
          required
          autoFocus
          placeholder="Ej. Infancia de Ana"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 active:scale-[0.98] transition-all"
      >
        Crear era
      </button>
    </form>
  );
}
