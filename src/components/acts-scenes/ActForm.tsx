"use client";

import { createAct } from "@/app/actions/acts";

export function ActForm({
  storyId,
  onDone,
}: {
  storyId: string;
  onDone?: () => void;
}) {
  return (
    <form
      action={createAct}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Título del acto
        </label>
        <input
          name="title"
          required
          autoFocus
          placeholder="Ej. Acto 1"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Crear acto
      </button>
    </form>
  );
}
