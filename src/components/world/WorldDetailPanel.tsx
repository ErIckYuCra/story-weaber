"use client";

import { useRef, useState, useTransition } from "react";
import {
  updateWorldEntry,
  deleteWorldEntry,
  toggleWorldEntryScene,
  toggleWorldEntryCharacter,
  updateWorldEntrySceneNote,
} from "@/app/actions/world";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { AliasManager } from "@/components/ui/AliasManager";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";

const CATEGORIES = ["Lugar", "Facción", "Símbolo", "Regla", "Historia", "Otro"];
const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

export type WorldEntryItem = {
  id: string;
  title: string;
  aliases: string[];
  category: string;
  description: string;
  scenes: { sceneId: string; note: string | null }[];
  characters: { characterId: string }[];
  noteLinks: { note: { id: string; content: string } }[];
};

function SceneNoteRow({
  storyId,
  worldEntryId,
  sceneId,
  initialNote,
}: {
  storyId: string;
  worldEntryId: string;
  sceneId: string;
  initialNote: string | null;
}) {
  const [note, setNote] = useState(initialNote ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <div className="ml-6">
      <LinkableTextarea
        value={note}
        onChange={(value) => {
          setNote(value);
          if (debounceRef.current) clearTimeout(debounceRef.current);
          debounceRef.current = setTimeout(() => {
            updateWorldEntrySceneNote(storyId, worldEntryId, sceneId, value);
          }, 700);
        }}
        placeholder="¿Qué representa o cómo evoluciona aquí?"
        rows={2}
        className="w-full rounded-md border border-stone-200 dark:border-stone-700 bg-transparent px-2 py-1.5 text-xs font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
    </div>
  );
}

export function WorldDetailPanel({
  storyId,
  entry,
  allScenes,
  allCharacters,
  onSelectNote,
}: {
  storyId: string;
  entry: WorldEntryItem;
  allScenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const linkedSceneIds = new Set(entry.scenes.map((s) => s.sceneId));
  const linkedCharacterIds = new Set(entry.characters.map((c) => c.characterId));
  const sceneNoteById = new Map(entry.scenes.map((s) => [s.sceneId, s.note]));
  const isSymbol = entry.category === "Símbolo";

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
        <AliasManager
          storyId={storyId}
          entityType="world"
          entityId={entry.id}
          aliases={entry.aliases}
        />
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
          <LinkableTextarea
            name="description"
            defaultValue={entry.description}
            rows={8}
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

      {allScenes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            {isSymbol ? "Recorrido por escenas" : "Escenas donde aparece"}
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allScenes.map((s) =>
              isSymbol && linkedSceneIds.has(s.id) ? (
                <div key={s.id} className="flex flex-col gap-1.5">
                  <Checkbox
                    checked
                    disabled={isPending}
                    onChange={() =>
                      startTransition(() => toggleWorldEntryScene(storyId, entry.id, s.id, false))
                    }
                    label={s.title}
                  />
                  <SceneNoteRow
                    storyId={storyId}
                    worldEntryId={entry.id}
                    sceneId={s.id}
                    initialNote={sceneNoteById.get(s.id) ?? null}
                  />
                </div>
              ) : (
                <Checkbox
                  key={s.id}
                  checked={linkedSceneIds.has(s.id)}
                  disabled={isPending}
                  onChange={() =>
                    startTransition(() =>
                      toggleWorldEntryScene(storyId, entry.id, s.id, !linkedSceneIds.has(s.id)),
                    )
                  }
                  label={s.title}
                />
              ),
            )}
          </div>
        </div>
      )}

      {allCharacters.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Personajes relacionados
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allCharacters.map((c) => (
              <Checkbox
                key={c.id}
                checked={linkedCharacterIds.has(c.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleWorldEntryCharacter(
                      storyId,
                      entry.id,
                      c.id,
                      !linkedCharacterIds.has(c.id),
                    ),
                  )
                }
                label={c.name}
              />
            ))}
          </div>
        </div>
      )}

      <LinkedNotesSection notes={entry.noteLinks.map((n) => n.note)} onSelectNote={onSelectNote} />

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
