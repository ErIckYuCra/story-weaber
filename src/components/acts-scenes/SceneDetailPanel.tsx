"use client";

import { useState, useTransition } from "react";
import { updateScene, deleteScene } from "@/app/actions/scenes";
import { setSceneCharacters } from "@/app/actions/scene-characters";
import { toggleSceneTheme } from "@/app/actions/themes";
import { ThemeToggleList } from "@/components/themes/ThemeToggleList";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { UnlinkedMentionsWarning } from "@/components/characters/UnlinkedMentionsWarning";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import { countWords } from "@/lib/wordcount";
import { SCENE_STATUS_OPTIONS } from "@/lib/sceneStatus";
import type { SceneItem } from "./ActTimeline";
import type { Theme } from "@/lib/types";

type Character = { id: string; name: string; description: string };

export function SceneDetailPanel({
  storyId,
  scene,
  allCharacters,
  allThemes,
  onSelectNote,
}: {
  storyId: string;
  scene: SceneItem;
  allCharacters: Character[];
  allThemes: Theme[];
  onSelectNote: (id: string) => void;
}) {
  const linkedIds = new Set(scene.characters.map((c) => c.characterId));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(linkedIds);
  const [isPending, startTransition] = useTransition();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  function toggle(characterId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(characterId)) next.delete(characterId);
      else next.add(characterId);
      return next;
    });
  }

  function saveLinks() {
    startTransition(() => setSceneCharacters(storyId, scene.id, [...selectedIds]));
  }

  return (
    <div className="flex flex-col gap-6">
      <form action={updateScene} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={scene.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Título
          </label>
          <input
            name="title"
            defaultValue={scene.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Contenido
            </label>
            <span className="text-xs text-stone-400">{countWords(scene.content)} palabras</span>
          </div>
          <LinkableTextarea
            name="content"
            defaultValue={scene.content}
            rows={12}
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Estado
            </label>
            <Select name="status" defaultValue={scene.status} options={[...SCENE_STATUS_OPTIONS]} />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Tiempo interno
            </label>
            <input
              name="inWorldTime"
              defaultValue={scene.inWorldTime ?? ""}
              placeholder="Ej. Día 3"
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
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
          Personajes en esta escena
        </h3>
        <div className="mb-2">
          <UnlinkedMentionsWarning
            content={scene.content}
            allCharacters={allCharacters}
            linkedIds={selectedIds}
            onLink={toggle}
          />
        </div>
        {allCharacters.length === 0 ? (
          <p className="text-sm text-stone-400">Aún no has creado personajes.</p>
        ) : (
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allCharacters.map((c) => (
              <Checkbox
                key={c.id}
                checked={selectedIds.has(c.id)}
                onChange={() => toggle(c.id)}
                label={c.name}
              />
            ))}
            <button
              onClick={saveLinks}
              disabled={isPending}
              className="mt-1 self-start text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Guardar personajes vinculados"}
            </button>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Temas
        </h3>
        <ThemeToggleList
          allThemes={allThemes}
          attachedThemeIds={scene.themes.map((t) => t.themeId)}
          onToggle={(themeId, attach) =>
            toggleSceneTheme(storyId, scene.id, themeId, attach)
          }
        />
      </div>

      <LinkedNotesSection notes={scene.notes} onSelectNote={onSelectNote} />

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar escena
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar escena"
        message={`¿Borrar la escena "${scene.title}"? Podrás recuperarla desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteScene(storyId, scene.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
