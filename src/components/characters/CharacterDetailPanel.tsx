"use client";

import { useState } from "react";
import { updateCharacter, deleteCharacter } from "@/app/actions/characters";
import { toggleCharacterTheme } from "@/app/actions/themes";
import { CharacterTimeline } from "./CharacterTimeline";
import { RelationshipSection, type RelationshipItem } from "./RelationshipSection";
import { ThemeToggleList } from "@/components/themes/ThemeToggleList";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { Theme } from "@/lib/types";

type Character = {
  id: string;
  name: string;
  description: string;
  want: string | null;
  need: string | null;
  wound: string | null;
  arcChange: string | null;
  themes: { themeId: string }[];
};

export function CharacterDetailPanel({
  storyId,
  character,
  scenes,
  allThemes,
  allCharacters,
  relationships,
}: {
  storyId: string;
  character: Character;
  scenes: SceneItem[];
  allThemes: Theme[];
  allCharacters: { id: string; name: string }[];
  relationships: RelationshipItem[];
}) {
  const arcScenes = scenes
    .filter((s) => s.characters.some((sc) => sc.characterId === character.id))
    .sort((a, b) => a.position - b.position);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form action={updateCharacter} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={character.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Nombre
          </label>
          <input
            name="name"
            defaultValue={character.name}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Descripción
          </label>
          <textarea
            name="description"
            defaultValue={character.description}
            rows={5}
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="rounded-lg border border-stone-200 dark:border-stone-800 p-3 flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Arco general
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Qué quiere (objetivo externo)
            </label>
            <textarea
              name="want"
              defaultValue={character.want ?? ""}
              rows={2}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Qué necesita (lo que realmente le falta)
            </label>
            <textarea
              name="need"
              defaultValue={character.need ?? ""}
              rows={2}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Herida o mentira que cree
            </label>
            <textarea
              name="wound"
              defaultValue={character.wound ?? ""}
              rows={2}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Cómo cambia al final
            </label>
            <textarea
              name="arcChange"
              defaultValue={character.arcChange ?? ""}
              rows={2}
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
          Línea de tiempo del personaje
        </h3>
        {arcScenes.length === 0 ? (
          <p className="text-sm text-stone-400">
            Este personaje aún no aparece en ninguna escena.
          </p>
        ) : (
          <CharacterTimeline
            storyId={storyId}
            characterId={character.id}
            scenes={arcScenes.map((scene) => ({
              id: scene.id,
              title: scene.title,
              arcNote:
                scene.characters.find((sc) => sc.characterId === character.id)?.arcNote ?? "",
            }))}
          />
        )}
      </div>

      <RelationshipSection
        storyId={storyId}
        characterId={character.id}
        characterName={character.name}
        allCharacters={allCharacters}
        relationships={relationships}
      />

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Temas
        </h3>
        <ThemeToggleList
          allThemes={allThemes}
          attachedThemeIds={character.themes.map((t) => t.themeId)}
          onToggle={(themeId, attach) =>
            toggleCharacterTheme(storyId, character.id, themeId, attach)
          }
        />
      </div>

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar personaje
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar personaje"
        message={`¿Borrar a "${character.name}"? Podrás recuperarlo desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteCharacter(storyId, character.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
