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
import { updateNoteBoardPosition } from "@/app/actions/notes";
import { NOTE_CATEGORY_COLORS, noteCategoryLabel } from "@/lib/noteCategory";
import { CONVERT_TYPE_LABEL } from "@/lib/noteConvertTypes";
import type { NoteItem } from "./NoteDetailPanel";

type Position = { x: number; y: number; z: number };

function safePos(p?: Partial<Position> | null): Position {
  return { x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 };
}

function NoteCard({
  note,
  position,
  onSelect,
}: {
  note: NoteItem;
  position: Position;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: note.id,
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
      className={`w-52 shrink-0 cursor-grab touch-none select-none rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-3 shadow-md active:cursor-grabbing hover:shadow-lg transition-shadow ${
        isDragging ? "opacity-90" : ""
      } ${note.resolved ? "opacity-60" : ""}`}
    >
      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
          style={{ backgroundColor: NOTE_CATEGORY_COLORS[note.category] ?? "#a1a1aa" }}
        >
          {noteCategoryLabel(note.category)}
        </span>
        {note.flaggedNew && (
          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-medium text-white animate-pulse">
            Nuevo
          </span>
        )}
        {note.convertedToType && (
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-medium text-white">
            → {CONVERT_TYPE_LABEL[note.convertedToType] ?? note.convertedToType}
          </span>
        )}
        {note.resolved && (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            ✓
          </span>
        )}
      </div>
      <p className="line-clamp-4 font-serif text-xs leading-relaxed text-stone-700 dark:text-stone-200">
        {note.content}
      </p>
    </div>
  );
}

export function NotesBoard({
  storyId,
  notes,
  onSelect,
}: {
  storyId: string;
  notes: NoteItem[];
  onSelect: (id: string) => void;
}) {
  const [positions, setPositions] = useState<Record<string, Position>>(() =>
    Object.fromEntries(notes.map((n) => [n.id, safePos({ x: n.boardX, y: n.boardY, z: n.boardZ })])),
  );
  const [knownNoteIds, setKnownNoteIds] = useState(() => notes.map((n) => n.id).join(","));
  const currentNoteIds = notes.map((n) => n.id).join(",");
  if (currentNoteIds !== knownNoteIds) {
    setKnownNoteIds(currentNoteIds);
    setPositions((prev) => {
      const next = { ...prev };
      for (const n of notes) {
        if (!next[n.id]) next[n.id] = safePos({ x: n.boardX, y: n.boardY, z: n.boardZ });
      }
      return next;
    });
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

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
    updateNoteBoardPosition(storyId, id, next.x, next.y, next.z);
  }

  const boardHeight = Math.max(500, ...notes.map((n) => (positions[n.id]?.y ?? 0) + 220));

  return (
    <div className="relative overflow-auto rounded-lg border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/40 h-[65vh] min-h-[420px]">
      <DndContext id="notes-board-dnd" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="relative w-full" style={{ height: boardHeight }}>
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              position={safePos(positions[note.id])}
              onSelect={() => onSelect(note.id)}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
