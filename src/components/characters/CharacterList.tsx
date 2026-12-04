"use client";

import { useRef, useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { CharacterForm } from "./CharacterForm";
import { ArcNoteRow } from "./ArcNoteRow";
import { EventArcNoteRow } from "./EventArcNoteRow";
import { CharacterOrphanedNotes } from "./CharacterOrphanedNotes";
import { ActTimeline, type ActItem, type SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { EraItem, EventItem } from "@/components/backstory/BackstoryZone";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { Linkified } from "@/components/write/EntityLinkedText";
import { useHoverPreview, HoverPreviewPortal } from "@/components/ui/HoverPreview";
import { CharacterBoard } from "./CharacterBoard";
import type { RelationshipItem } from "./RelationshipSection";
import { IconPencil } from "@/components/ui/icons";

type ViewMode = "board" | "list";

type Character = {
  id: string;
  name: string;
  description: string;
  want?: string | null;
  need?: string | null;
  wound?: string | null;
  arcChange?: string | null;
  boardX?: number;
  boardY?: number;
  boardZ?: number;
};

function CharacterChip({
  character,
  storyId,
  isSelected,
  onSelect,
  onEdit,
}: {
  character: Character;
  storyId: string;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
}) {
  const { isDragOver, onDragOver, onDragLeave, onDrop } = useTextDrop((text) =>
    appendTextToEntity(storyId, "character", character.id, text),
  );
  const chipRef = useRef<HTMLDivElement>(null);
  const hoverPreview = useHoverPreview();
  const isPreviewOpen = hoverPreview?.activeId === character.id;

  function handleMouseEnter() {
    if (chipRef.current) hoverPreview?.open(character.id, chipRef.current.getBoundingClientRect());
  }

  const hasArc = character.want || character.need || character.wound || character.arcChange;

  return (
    <div
      ref={chipRef}
      onMouseEnter={handleMouseEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`relative flex items-center gap-0.5 rounded-full border pl-3 pr-1 py-1 shadow-sm transition-colors ${
        isSelected
          ? "border-orange-700 bg-orange-700 text-white"
          : "border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:border-orange-500"
      } ${isDragOver ? "ring-2 ring-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/40" : ""}`}
    >
      <button onClick={onSelect} className="text-sm focus-visible:outline-none">
        {character.name}
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        className={`rounded-full p-1 transition-colors ${
          isSelected
            ? "text-white/80 hover:text-white"
            : "text-stone-400 hover:text-orange-700 dark:hover:text-orange-500"
        }`}
        aria-label={`Editar ${character.name}`}
        title="Editar personaje"
      >
        <IconPencil className="h-3 w-3" />
      </button>

      {isPreviewOpen && hoverPreview?.rect && (
        <HoverPreviewPortal rect={hoverPreview.rect} width={300} onClose={hoverPreview.close}>
          <div className="flex flex-col gap-2.5">
            <p className="font-serif leading-relaxed">
              {character.description ? (
                <Linkified text={character.description} />
              ) : (
                "Sin descripción todavía."
              )}
            </p>
            {hasArc && (
              <div className="flex flex-col gap-1.5 border-t border-stone-100 dark:border-stone-700 pt-2">
                {character.want && (
                  <p>
                    <span className="font-medium text-stone-800 dark:text-stone-100">
                      Quiere:{" "}
                    </span>
                    <Linkified text={character.want} />
                  </p>
                )}
                {character.need && (
                  <p>
                    <span className="font-medium text-stone-800 dark:text-stone-100">
                      Necesita:{" "}
                    </span>
                    <Linkified text={character.need} />
                  </p>
                )}
                {character.wound && (
                  <p>
                    <span className="font-medium text-stone-800 dark:text-stone-100">
                      Herida:{" "}
                    </span>
                    <Linkified text={character.wound} />
                  </p>
                )}
                {character.arcChange && (
                  <p>
                    <span className="font-medium text-stone-800 dark:text-stone-100">
                      Cambio:{" "}
                    </span>
                    <Linkified text={character.arcChange} />
                  </p>
                )}
              </div>
            )}
          </div>
        </HoverPreviewPortal>
      )}
    </div>
  );
}

export function CharacterList({
  storyId,
  characters,
  relationships,
  scenes,
  acts,
  eras,
  historyEvents,
  onSelect,
}: {
  storyId: string;
  characters: Character[];
  relationships: RelationshipItem[];
  scenes: SceneItem[];
  acts: ActItem[];
  eras: EraItem[];
  historyEvents: EventItem[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [activeId, setActiveId] = useState<string | null>(characters[0]?.id ?? null);
  const [editingScene, setEditingScene] = useState<SceneItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const activeCharacter = characters.find((c) => c.id === activeId) ?? null;
  const arcScenes = activeCharacter
    ? scenes.filter((s) => s.characters.some((sc) => sc.characterId === activeCharacter.id))
    : [];
  const arcEvents = activeCharacter
    ? historyEvents.filter((e) => e.characters.some((c) => c.characterId === activeCharacter.id))
    : [];

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Personajes
        </h2>
        <div className="flex items-center gap-3">
          {characters.length > 0 && (
            <div className="flex rounded-lg border border-stone-300 dark:border-stone-700 p-0.5">
              <button
                onClick={() => setViewMode("board")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "board"
                    ? "bg-orange-700 text-white"
                    : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                }`}
              >
                Mapa de relaciones
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-orange-700 text-white"
                    : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                }`}
              >
                Lista
              </button>
            </div>
          )}
          <button
            onClick={() => setIsNewOpen(true)}
            className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            + Agregar
          </button>
        </div>
      </div>

      {characters.length === 0 ? (
        <p className="text-sm text-stone-400">Aún no hay personajes.</p>
      ) : viewMode === "board" ? (
        <CharacterBoard
          storyId={storyId}
          characters={characters.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            boardX: c.boardX ?? 0,
            boardY: c.boardY ?? 0,
            boardZ: c.boardZ ?? 0,
          }))}
          relationships={relationships}
          onSelect={onSelect}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {characters.map((c) => (
            <CharacterChip
              key={c.id}
              character={c}
              storyId={storyId}
              isSelected={activeId === c.id}
              onSelect={() => setActiveId((prev) => (prev === c.id ? null : c.id))}
              onEdit={() => onSelect(c.id)}
            />
          ))}
        </div>
      )}

      {viewMode === "list" && activeCharacter && (
        <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-3">
            Línea de tiempo: {activeCharacter.name}
          </h3>
          {arcScenes.length === 0 && arcEvents.length === 0 ? (
            <p className="text-sm text-stone-400">
              Este personaje aún no aparece en ninguna escena ni evento.
            </p>
          ) : (
            <div className="h-72 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800">
              <ActTimeline
                storyId={storyId}
                acts={acts}
                scenes={scenes}
                eras={eras}
                historyEvents={historyEvents}
                onSelectScene={(id) => setEditingScene(scenes.find((s) => s.id === id) ?? null)}
                onSelectAct={() => {}}
                onSelectEvent={(id) =>
                  setEditingEvent(historyEvents.find((e) => e.id === id) ?? null)
                }
                onSelectEra={() => {}}
                forcedSceneFilter={{
                  sceneIds: arcScenes.map((s) => s.id),
                  eventIds: arcEvents.map((e) => e.id),
                }}
                forcedFilterLabel="este personaje"
                focusCharacterId={activeCharacter.id}
              />
            </div>
          )}

          <CharacterOrphanedNotes storyId={storyId} characterId={activeCharacter.id} />
        </div>
      )}

      <SidePanel
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="Nuevo personaje"
      >
        <CharacterForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>

      {activeCharacter && (
        <SidePanel
          isOpen={!!editingScene}
          onClose={() => setEditingScene(null)}
          title="Nota de arco"
        >
          {editingScene && (
            <ArcNoteRow
              storyId={storyId}
              sceneId={editingScene.id}
              sceneTitle={editingScene.title}
              characterId={activeCharacter.id}
              initialNote={
                editingScene.characters.find((c) => c.characterId === activeCharacter.id)
                  ?.arcNote ?? ""
              }
              sceneContent={editingScene.content}
            />
          )}
        </SidePanel>
      )}

      {activeCharacter && (
        <SidePanel
          isOpen={!!editingEvent}
          onClose={() => setEditingEvent(null)}
          title="Nota de arco"
        >
          {editingEvent && (
            <EventArcNoteRow
              storyId={storyId}
              eventId={editingEvent.id}
              eventTitle={editingEvent.title}
              characterId={activeCharacter.id}
              initialNote={
                editingEvent.characters.find((c) => c.characterId === activeCharacter.id)?.note ??
                ""
              }
              eventDescription={editingEvent.description ?? ""}
            />
          )}
        </SidePanel>
      )}
    </section>
  );
}
