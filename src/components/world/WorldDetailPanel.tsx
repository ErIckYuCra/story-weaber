"use client";

import { useState } from "react";
import { updateWorldEntry, deleteWorldEntry } from "@/app/actions/world";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const CATEGORIES = ["Lugar", "Regla", "Historia", "Otro"];
const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

export type WorldEntryItem = {
  id: string;
  title: string;
  category: string;
  description: string;
};

export function WorldDetailPanel({
  storyId,
  entry,
}: {
  storyId: string;
  entry: WorldEntryItem;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form action={updateWorldEntry} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={entry.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Título
          </label>
          <input
            name="title"
            defaultValue={entry.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Categoría
          </label>
          <Select name="category" defaultValue={entry.category} options={CATEGORY_OPTIONS} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Descripción
          </label>
          <textarea
            name="description"
            defaultValue={entry.description}
            rows={6}
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
        >
          Guardar cambios
        </button>
      </form>

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar entrada
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar entrada de mundo"
        message={`¿Borrar "${entry.title}"? Podrás recuperarlo desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteWorldEntry(storyId, entry.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
