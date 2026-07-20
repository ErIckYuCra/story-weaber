"use client";

import { useState } from "react";
import { updateAct, deleteAct } from "@/app/actions/acts";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import type { ActItem } from "./ActTimeline";

export function ActDetailPanel({
  storyId,
  act,
  onSelectNote,
}: {
  storyId: string;
  act: ActItem;
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form action={updateAct} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={act.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Título del acto
          </label>
          <input
            name="title"
            defaultValue={act.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Notas de este acto
          </label>
          <LinkableTextarea
            name="description"
            defaultValue={act.description ?? ""}
            rows={10}
            placeholder="¿Qué debe lograr este acto? Tono, objetivo del protagonista, punto de giro, lo que sea que te ayude a mantener el rumbo..."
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

      <LinkedNotesSection notes={act.noteLinks.map((n) => n.note)} onSelectNote={onSelectNote} />

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar acto
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar acto"
        message={`¿Borrar el acto "${act.title}"? Las escenas quedarán sin acto, no se borrarán.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteAct(storyId, act.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
