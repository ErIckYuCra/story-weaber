"use client";

import { useState } from "react";
import { updateEra, deleteEra } from "@/app/actions/eras";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import type { EraItem } from "./BackstoryZone";

export function EraDetailPanel({
  storyId,
  era,
  onSelectNote,
}: {
  storyId: string;
  era: EraItem;
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form action={updateEra} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={era.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Título de la era
          </label>
          <input
            name="title"
            defaultValue={era.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Notas de esta era
          </label>
          <LinkableTextarea
            name="description"
            defaultValue={era.description ?? ""}
            rows={8}
            placeholder="¿Qué define este periodo del pasado? Ideas sueltas también pueden llegar aquí arrastradas desde el bloc de notas."
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 active:scale-[0.98] transition-all"
        >
          Guardar cambios
        </button>
      </form>

      <LinkedNotesSection notes={era.noteLinks.map((n) => n.note)} onSelectNote={onSelectNote} />

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar era
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar era"
        message={`¿Borrar la era "${era.title}"? Los eventos quedarán sin era, no se borrarán.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteEra(storyId, era.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
