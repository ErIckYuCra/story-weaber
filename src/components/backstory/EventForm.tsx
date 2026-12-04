"use client";

import { createHistoryEvent } from "@/app/actions/history-events";
import { Select } from "@/components/ui/Select";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

export function EventForm({
  storyId,
  eraId,
  scenes,
  onDone,
}: {
  storyId: string;
  eraId: string | null;
  scenes: { id: string; title: string }[];
  onDone?: () => void;
}) {
  return (
    <form
      action={createHistoryEvent}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <input type="hidden" name="eraId" value={eraId ?? ""} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Título</label>
        <input
          name="title"
          required
          autoFocus
          placeholder="Ej. La caída del faro viejo"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Cuándo (aproximado)
        </label>
        <input
          name="timeLabel"
          placeholder="Ej. 20 años antes"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Se revela en la escena (opcional)
        </label>
        <Select
          name="sceneId"
          defaultValue=""
          options={[{ value: "", label: "Ninguna" }, ...scenes.map((s) => ({ value: s.id, label: s.title }))]}
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 active:scale-[0.98] transition-all"
      >
        Agregar evento
      </button>
    </form>
  );
}
