"use client";

import { createNote } from "@/app/actions/notes";
import { Select } from "@/components/ui/Select";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { NOTE_CATEGORY_OPTIONS } from "@/lib/noteCategory";

export function NoteForm({
  storyId,
  scenes,
  onDone,
}: {
  storyId: string;
  scenes: { id: string; title: string }[];
  onDone?: () => void;
}) {
  return (
    <form
      action={createNote}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Idea suelta
        </label>
        <LinkableTextarea
          name="content"
          defaultValue=""
          required
          rows={6}
          placeholder="Una idea, un diálogo, un cabo suelto..."
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Tipo</label>
        <Select name="category" defaultValue="idea" options={[...NOTE_CATEGORY_OPTIONS]} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Vincular a una escena (opcional)
        </label>
        <Select
          name="sceneId"
          defaultValue=""
          options={[{ value: "", label: "Ninguna" }, ...scenes.map((s) => ({ value: s.id, label: s.title }))]}
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Guardar nota
      </button>
    </form>
  );
}
