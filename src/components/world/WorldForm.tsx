"use client";

import { createWorldEntry } from "@/app/actions/world";
import { Select } from "@/components/ui/Select";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

const CATEGORIES = ["Lugar", "Facción", "Símbolo", "Regla", "Historia", "Otro"];
const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

export function WorldForm({ storyId, onDone }: { storyId: string; onDone?: () => void }) {
  return (
    <form
      action={createWorldEntry}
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
          placeholder="Ej. El Faro de Punta Negra"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Categoría</label>
        <Select name="category" defaultValue="Lugar" options={CATEGORY_OPTIONS} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Descripción
        </label>
        <LinkableTextarea
          name="description"
          defaultValue=""
          rows={6}
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Crear entrada
      </button>
    </form>
  );
}
