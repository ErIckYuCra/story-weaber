"use client";

import { useState } from "react";
import { updateNote, deleteNote } from "@/app/actions/notes";
import { toggleNoteTheme } from "@/app/actions/themes";
import { ThemeToggleList } from "@/components/themes/ThemeToggleList";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Theme } from "@/lib/types";

export type NoteItem = {
  id: string;
  content: string;
  sceneId: string | null;
  themes: { themeId: string }[];
};

export function NoteDetailPanel({
  storyId,
  note,
  allThemes,
  scenes,
}: {
  storyId: string;
  note: NoteItem;
  allThemes: Theme[];
  scenes: { id: string; title: string }[];
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form action={updateNote} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={note.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <textarea
          name="content"
          defaultValue={note.content}
          rows={8}
          required
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Vincular a una escena (opcional)
          </label>
          <Select
            name="sceneId"
            defaultValue={note.sceneId ?? ""}
            options={[
              { value: "", label: "Ninguna" },
              ...scenes.map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
        >
          Guardar cambios
        </button>
      </form>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Temas
        </h3>
        <ThemeToggleList
          allThemes={allThemes}
          attachedThemeIds={note.themes.map((t) => t.themeId)}
          onToggle={(themeId, attach) =>
            toggleNoteTheme(storyId, note.id, themeId, attach)
          }
        />
      </div>

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar nota
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar nota"
        message="¿Borrar esta nota? Podrás recuperarla desde la papelera."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteNote(storyId, note.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
