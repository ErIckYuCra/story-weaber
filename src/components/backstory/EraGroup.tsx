"use client";

import { Fragment, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EventCard } from "./EventCard";
import { EventForm } from "./EventForm";
import { deleteEra } from "@/app/actions/eras";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { useTextDrop } from "@/lib/useTextDrop";
import type { EraItem, EventItem } from "./BackstoryZone";

export function EraGroup({
  containerId,
  era,
  storyId,
  events,
  scenes,
  onSelectEvent,
  onSelectEra,
  canMoveLeft,
  canMoveRight,
  onMoveLeft,
  onMoveRight,
}: {
  containerId: string;
  era: EraItem | null;
  storyId: string;
  events: EventItem[];
  scenes: { id: string; title: string }[];
  onSelectEvent: (id: string) => void;
  onSelectEra: (id: string) => void;
  canMoveLeft?: boolean;
  canMoveRight?: boolean;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
}) {
  const { setNodeRef } = useDroppable({ id: containerId });
  const [isNewEventOpen, setIsNewEventOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const {
    isDragOver: isHeaderDragOver,
    onDragOver: onHeaderDragOver,
    onDragLeave: onHeaderDragLeave,
    onDrop: onHeaderDrop,
  } = useTextDrop((text) => {
    if (era) appendTextToEntity(storyId, "era", era.id, text);
  });

  return (
    <div className="flex h-full shrink-0 flex-col justify-center">
      <div
        onDragOver={era ? onHeaderDragOver : undefined}
        onDragLeave={era ? onHeaderDragLeave : undefined}
        onDrop={era ? onHeaderDrop : undefined}
        className={`mb-4 flex items-center gap-1 rounded pr-1 transition-colors ${
          isHeaderDragOver ? "bg-amber-100 dark:bg-amber-950/40" : ""
        }`}
        title={era ? "Suelta aquí texto del bloc de notas para agregarlo a las notas de la era" : undefined}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
        {era ? (
          <button
            onClick={() => onSelectEra(era.id)}
            className="rounded text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-amber-600 dark:text-stone-400 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
            title="Ver detalles de la era"
          >
            {era.title}
          </button>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Sin era
          </span>
        )}
        {era && (
          <div className="flex items-center">
            <button
              onClick={onMoveLeft}
              disabled={!canMoveLeft}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
              aria-label="Mover era a la izquierda"
            >
              ←
            </button>
            <button
              onClick={onMoveRight}
              disabled={!canMoveRight}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
              aria-label="Mover era a la derecha"
            >
              →
            </button>
            <button
              onClick={() => setIsDeleteOpen(true)}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40 transition-colors"
              aria-label="Borrar era"
            >
              ×
            </button>
          </div>
        )}
      </div>

      <SortableContext items={events.map((e) => e.id)} strategy={horizontalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-w-[7rem] items-end gap-0">
          {events.map((event, index) => (
            <Fragment key={event.id}>
              <div className="flex flex-col items-center gap-0 px-1.5">
                <EventCard event={event} onSelect={() => onSelectEvent(event.id)} storyId={storyId} />
                <div className="h-4 w-px bg-amber-300 dark:bg-amber-800" />
                <div className="h-3 w-3 shrink-0 rounded-full border-2 border-amber-500 bg-white dark:bg-stone-950" />
              </div>
              {index < events.length - 1 && (
                <div className="mb-[7px] h-0.5 w-8 shrink-0 bg-amber-300 dark:bg-amber-800" />
              )}
            </Fragment>
          ))}
          <button
            onClick={() => setIsNewEventOpen(true)}
            className="ml-1.5 flex h-28 w-44 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-amber-300 dark:border-amber-800 text-xs font-medium text-stone-400 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
          >
            + Evento
          </button>
        </div>
      </SortableContext>

      <SidePanel
        isOpen={isNewEventOpen}
        onClose={() => setIsNewEventOpen(false)}
        title="Nuevo evento"
      >
        <EventForm
          storyId={storyId}
          eraId={era?.id ?? null}
          scenes={scenes}
          onDone={() => setIsNewEventOpen(false)}
        />
      </SidePanel>

      {era && (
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
      )}
    </div>
  );
}
