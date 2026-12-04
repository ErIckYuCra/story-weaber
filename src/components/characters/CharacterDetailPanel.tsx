"use client";

import { useState, useTransition } from "react";
import { updateCharacter, deleteCharacter } from "@/app/actions/characters";
import { toggleCharacterTheme } from "@/app/actions/themes";
import { toggleCharacterScene } from "@/app/actions/scene-characters";
import { RelationshipSection, type RelationshipItem } from "./RelationshipSection";
import { ThemeToggleList } from "@/components/themes/ThemeToggleList";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select } from "@/components/ui/Select";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { AliasManager } from "@/components/ui/AliasManager";
import { ArcNoteRow } from "./ArcNoteRow";
import { EventArcNoteRow } from "./EventArcNoteRow";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import type { ActItem, SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { EventItem } from "@/components/backstory/BackstoryZone";
import type { Theme } from "@/lib/types";

type Character = {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  want: string | null;
  secretDesire: string | null;
  need: string | null;
  wound: string | null;
  arcChange: string | null;
  themes: { themeId: string }[];
  noteLinks: { note: { id: string; content: string } }[];
};

export function CharacterDetailPanel({
  storyId,
  character,
  allThemes,
  allCharacters,
  relationships,
  scenes,
  acts,
  historyEvents,
  onSelectNote,
}: {
  storyId: string;
  character: Character;
  allThemes: Theme[];
  allCharacters: { id: string; name: string }[];
  relationships: RelationshipItem[];
  scenes: SceneItem[];
  acts: ActItem[];
  historyEvents: EventItem[];
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [addSceneId, setAddSceneId] = useState("");
  const actOrder = new Map(acts.map((a, i) => [a.id, i]));
  function timelinePosition(s: SceneItem): [number, number] {
    const actRank = s.actId !== null ? (actOrder.get(s.actId) ?? acts.length) : acts.length;
    return [actRank, s.position];
  }
  const linkedScenes = scenes
    .filter((s) => s.characters.some((c) => c.characterId === character.id))
    .sort((a, b) => {
      const [aRank, aPos] = timelinePosition(a);
      const [bRank, bPos] = timelinePosition(b);
      return aRank - bRank || aPos - bPos;
    });
  const linkedEvents = historyEvents.filter((e) =>
    e.characters.some((c) => c.characterId === character.id),
  );
  const unlinkedScenes = scenes.filter(
    (s) => !s.characters.some((c) => c.characterId === character.id),
  );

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
        <AliasManager
          storyId={storyId}
          entityType="character"
          entityId={character.id}
          aliases={character.aliases}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Descripción
          </label>
          <LinkableTextarea
            name="description"
            defaultValue={character.description}
            rows={7}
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
            <LinkableTextarea
              name="want"
              defaultValue={character.want ?? ""}
              rows={2}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Deseo secreto (lo que en el fondo quiere, sin admitirlo)
            </label>
            <LinkableTextarea
              name="secretDesire"
              defaultValue={character.secretDesire ?? ""}
              rows={2}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Qué necesita (lo que realmente le falta)
            </label>
            <LinkableTextarea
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
            <LinkableTextarea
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
            <LinkableTextarea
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
          Escenas vinculadas
        </h3>
        {linkedScenes.length > 0 && (
          <div className="flex flex-col gap-2 mb-3">
            {linkedScenes.map((scene) => (
              <ArcNoteRow
                key={scene.id}
                storyId={storyId}
                sceneId={scene.id}
                sceneTitle={scene.title}
                characterId={character.id}
                initialNote={
                  scene.characters.find((c) => c.characterId === character.id)?.arcNote ?? ""
                }
                sceneContent={scene.content}
              />
            ))}
          </div>
        )}
        {unlinkedScenes.length > 0 && (
          <div className="mt-3 flex items-center gap-2">
            <Select
              value={addSceneId}
              onChange={setAddSceneId}
              options={[
                { value: "", label: "Elegir escena..." },
                ...unlinkedScenes.map((s) => ({ value: s.id, label: s.title })),
              ]}
            />
            <button
              onClick={() => {
                if (!addSceneId) return;
                startTransition(() =>
                  toggleCharacterScene(storyId, character.id, addSceneId, true),
                );
                setAddSceneId("");
              }}
              disabled={isPending}
              className="shrink-0 rounded-lg bg-orange-700 px-3 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors disabled:opacity-50"
            >
              + Agregar
            </button>
          </div>
        )}
      </div>

      {linkedEvents.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Eventos de backstory vinculados
          </h3>
          <div className="flex flex-col gap-2">
            {linkedEvents.map((event) => (
              <EventArcNoteRow
                key={event.id}
                storyId={storyId}
                eventId={event.id}
                eventTitle={event.title}
                characterId={character.id}
                initialNote={
                  event.characters.find((c) => c.characterId === character.id)?.note ?? ""
                }
                eventDescription={event.description ?? ""}
              />
            ))}
          </div>
        </div>
      )}

      <RelationshipSection
        storyId={storyId}
        characterId={character.id}
        characterName={character.name}
        allCharacters={allCharacters}
        relationships={relationships}
      />

      <LinkedNotesSection
        notes={character.noteLinks.map((n) => n.note)}
        onSelectNote={onSelectNote}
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
