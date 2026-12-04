"use client";

import { createStory } from "@/app/actions/stories";

export function NewStoryForm() {
  return (
    <form action={createStory} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Título
        </label>
        <input
          id="title"
          name="title"
          required
          autoFocus
          placeholder="Ej. El último faro"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Descripción (opcional)
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          placeholder="De qué trata esta historia..."
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="mt-2 rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Crear historia
      </button>
    </form>
  );
}
