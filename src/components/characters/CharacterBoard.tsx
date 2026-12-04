"use client";

import { useState } from "react";
import {
  DndContext,
  useDraggable,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { updateCharacterBoardPosition } from "@/app/actions/characters";
import { createCharacterRelationship, deleteRelationship } from "@/app/actions/relationships";
import { Linkified } from "@/components/write/EntityLinkedText";
import type { RelationshipItem } from "./RelationshipSection";

type Position = { x: number; y: number; z: number };

function safePos(p?: Partial<Position> | null): Position {
  return { x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 };
}

const CARD_W = 176;
const CARD_H = 76;
const DIRECTIONAL_SUGGESTIONS = [
  "hermano/a de",
  "aliado de",
  "rival de",
  "mentor de",
  "pareja de",
  "traicionó a",
];
const MUTUAL_SUGGESTIONS = [
  "amigos", "amigas", "aliados", "rivales", "hermanos", "pareja", "amantes", "enemigos",
];

type CharacterForBoard = {
  id: string;
  name: string;
  description: string;
  boardX: number;
  boardY: number;
  boardZ: number;
};

function CharacterCard({
  character,
  position,
  linkMode,
  isLinkSource,
  onSelect,
}: {
  character: CharacterForBoard;
  position: Position;
  linkMode: boolean;
  isLinkSource: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: character.id,
    disabled: linkMode,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => {
        if (!isDragging) onSelect();
      }}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        zIndex: isDragging ? 9999 : position.z,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
      className={`w-44 shrink-0 select-none rounded-lg border bg-stone-50 dark:bg-stone-900 p-3 shadow-md transition-shadow ${
        linkMode ? "cursor-pointer" : "cursor-grab touch-none active:cursor-grabbing hover:shadow-lg"
      } ${
        isLinkSource
          ? "border-orange-600 ring-2 ring-orange-600 ring-offset-2 dark:ring-offset-stone-950"
          : "border-stone-200 dark:border-stone-800"
      }`}
    >
      <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-50">
        {character.name}
      </p>
      {character.description ? (
        <p className="mt-1 line-clamp-2 font-serif text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          {character.description}
        </p>
      ) : (
        <p className="mt-1 text-xs text-stone-400">Sin descripción todavía.</p>
      )}
    </div>
  );
}

type Edge = { id: string; aId: string; bId: string; label: string; mutual: boolean };

function RelationshipLines({
  edges,
  positions,
  onDeleteEdge,
}: {
  edges: Edge[];
  positions: Record<string, Position>;
  onDeleteEdge: (edge: Edge) => void;
}) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" style={{ zIndex: 1 }}>
      {edges.map((edge) => {
        const a = positions[edge.aId];
        const b = positions[edge.bId];
        if (!a || !b) return null;
        const x1 = a.x + CARD_W / 2;
        const y1 = a.y + CARD_H / 2;
        const x2 = b.x + CARD_W / 2;
        const y2 = b.y + CARD_H / 2;
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        return (
          <g key={edge.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              className="text-stone-400 dark:text-stone-600"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="transparent"
              strokeWidth={14}
              className="pointer-events-auto cursor-pointer"
              onClick={() => onDeleteEdge(edge)}
            />
            <rect
              x={midX - 52}
              y={midY - 10}
              width={104}
              height={20}
              rx={10}
              className="fill-white dark:fill-stone-900 pointer-events-auto cursor-pointer"
              stroke="currentColor"
              strokeWidth={1}
              onClick={() => onDeleteEdge(edge)}
            />
            <text
              x={midX}
              y={midY + 4}
              textAnchor="middle"
              className="pointer-events-none fill-stone-600 dark:fill-stone-300 text-[10px] font-medium"
            >
              {edge.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CharacterBoard({
  storyId,
  characters,
  relationships,
  onSelect,
}: {
  storyId: string;
  characters: CharacterForBoard[];
  relationships: RelationshipItem[];
  onSelect: (id: string) => void;
}) {
  const [positions, setPositions] = useState<Record<string, Position>>(() =>
    Object.fromEntries(characters.map((c) => [c.id, safePos({ x: c.boardX, y: c.boardY, z: c.boardZ })])),
  );
  const [knownIds, setKnownIds] = useState(() => characters.map((c) => c.id).join(","));
  const currentIds = characters.map((c) => c.id).join(",");
  if (currentIds !== knownIds) {
    setKnownIds(currentIds);
    setPositions((prev) => {
      const next = { ...prev };
      for (const c of characters) {
        if (!next[c.id]) next[c.id] = safePos({ x: c.boardX, y: c.boardY, z: c.boardZ });
      }
      return next;
    });
  }

  const [linkMode, setLinkMode] = useState(false);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);
  const [pendingTargetId, setPendingTargetId] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState(DIRECTIONAL_SUGGESTIONS[0]);
  const [pendingMutual, setPendingMutual] = useState(false);
  const [deletingEdge, setDeletingEdge] = useState<Edge | null>(null);

  const edges: Edge[] = relationships.map((r) => ({
    id: r.id,
    aId: r.characterAId,
    bId: r.characterBId,
    label: r.label,
    mutual: r.mutual,
  }));

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleCardClick(characterId: string) {
    if (!linkMode) {
      onSelect(characterId);
      return;
    }
    if (!linkSourceId) {
      setLinkSourceId(characterId);
      return;
    }
    if (linkSourceId === characterId) {
      setLinkSourceId(null);
      return;
    }
    setPendingTargetId(characterId);
    setPendingLabel(DIRECTIONAL_SUGGESTIONS[0]);
    setPendingMutual(false);
  }

  function confirmRelationship() {
    if (linkSourceId && pendingTargetId && pendingLabel.trim()) {
      createCharacterRelationship(storyId, linkSourceId, pendingTargetId, pendingLabel, pendingMutual);
    }
    setLinkSourceId(null);
    setPendingTargetId(null);
  }

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    setPositions((prev) => {
      const maxZ = Math.max(0, ...Object.values(prev).map((p) => p.z ?? 0));
      return { ...prev, [id]: { ...safePos(prev[id]), z: maxZ + 1 } };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const id = String(event.active.id);
    const { x: dx, y: dy } = event.delta;
    const current = safePos(positions[id]);
    const next = { x: current.x + dx, y: current.y + dy, z: current.z };
    setPositions((prev) => ({ ...prev, [id]: next }));
    updateCharacterBoardPosition(storyId, id, next.x, next.y, next.z);
  }

  const boardHeight = Math.max(500, ...characters.map((c) => (positions[c.id]?.y ?? 0) + 200));
  const sourceCharacter = linkSourceId ? characters.find((c) => c.id === linkSourceId) ?? null : null;
  const targetCharacter = pendingTargetId ? characters.find((c) => c.id === pendingTargetId) ?? null : null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => {
            setLinkMode((v) => !v);
            setLinkSourceId(null);
            setPendingTargetId(null);
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            linkMode
              ? "border-orange-600 bg-orange-700 text-white"
              : "border-stone-300 dark:border-stone-700 text-stone-500 hover:text-orange-700 dark:hover:text-orange-500"
          }`}
        >
          {linkMode ? "Terminar de conectar" : "Conectar personajes"}
        </button>
        {linkMode && (
          <span className="text-xs text-stone-400">
            {linkSourceId ? "Ahora haz clic en el personaje con el que se relaciona" : "Haz clic en un personaje para empezar"}
          </span>
        )}
      </div>

      <div className="relative overflow-auto rounded-lg border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/40 h-[65vh] min-h-[420px]">
        <RelationshipLines
          edges={edges}
          positions={positions}
          onDeleteEdge={(edge) => setDeletingEdge(edge)}
        />
        <DndContext id="characters-board-dnd" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="relative w-full" style={{ height: boardHeight, zIndex: 2 }}>
            {characters.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                position={safePos(positions[character.id])}
                linkMode={linkMode}
                isLinkSource={linkSourceId === character.id}
                onSelect={() => handleCardClick(character.id)}
              />
            ))}
          </div>
        </DndContext>

        {sourceCharacter && targetCharacter && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 dark:bg-black/40">
            <div className="flex w-80 flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-4 shadow-2xl">
              <div className="text-sm text-stone-700 dark:text-stone-200">
                <b>{sourceCharacter.name}</b>
              </div>
              <label className="flex items-center gap-2 text-xs text-stone-500">
                <input
                  type="checkbox"
                  checked={pendingMutual}
                  onChange={(e) => {
                    setPendingMutual(e.target.checked);
                    setPendingLabel(e.target.checked ? MUTUAL_SUGGESTIONS[0] : DIRECTIONAL_SUGGESTIONS[0]);
                  }}
                  className="rounded border-stone-300 dark:border-stone-700"
                />
                Relación mutua (ej. &quot;son amigos&quot;)
              </label>
              <input
                value={pendingLabel}
                onChange={(e) => setPendingLabel(e.target.value)}
                placeholder={pendingMutual ? "Ej. amigos" : "Ej. hermana de"}
                autoFocus
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {(pendingMutual ? MUTUAL_SUGGESTIONS : DIRECTIONAL_SUGGESTIONS).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPendingLabel(s)}
                    className="rounded-full border border-stone-300 dark:border-stone-700 px-2.5 py-0.5 text-xs text-stone-600 dark:text-stone-300 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="text-sm text-stone-700 dark:text-stone-200">
                <b>{targetCharacter.name}</b>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setPendingTargetId(null)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmRelationship}
                  className="rounded-lg bg-orange-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600"
                >
                  Vincular
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmEdgeDelete
        edge={deletingEdge}
        storyId={storyId}
        onClose={() => setDeletingEdge(null)}
      />
    </div>
  );
}

function ConfirmEdgeDelete({
  edge,
  storyId,
  onClose,
}: {
  edge: Edge | null;
  storyId: string;
  onClose: () => void;
}) {
  if (!edge) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-4 shadow-2xl">
        <p className="text-sm text-stone-700 dark:text-stone-200">
          ¿Quitar la relación &quot;<Linkified text={edge.label} />&quot;?
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-1.5 text-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-200">
            Cancelar
          </button>
          <button
            onClick={() => {
              deleteRelationship(storyId, edge.id);
              onClose();
            }}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-500"
          >
            Quitar
          </button>
        </div>
      </div>
    </div>
  );
}
