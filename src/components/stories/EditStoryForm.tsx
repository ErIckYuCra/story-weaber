"use client";

import { useState } from "react";
import { updateStory } from "@/app/actions/stories";

export function EditStoryForm({
  storyId,
  title,
  description,
  onSaved,
}: {
  storyId: string;
  title: string;
  description: string | null;
  onSaved: () => void;
}) {
  const [titleValue, setTitleValue] = useState(title);
  const [descriptionValue, setDescriptionValue] = useState(description ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleValue.trim()) return;
    await updateStory(storyId, titleValue, descriptionValue);
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Título</label>
        <input
          value={titleValue}
          onChange={(e) => setTitleValue(e.target.value)}
          required
          autoFocus
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Descripción (opcional)
        </label>
        <textarea
          value={descriptionValue}
          onChange={(e) => setDescriptionValue(e.target.value)}
          rows={6}
          placeholder="De qué trata esta historia..."
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Guardar cambios
      </button>
    </form>
  );
}
