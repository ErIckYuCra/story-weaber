"use client";

import { useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { Linkified } from "@/components/write/EntityLinkedText";
import { useHoverPreview, HoverPreviewPortal } from "@/components/ui/HoverPreview";
import { IconThread } from "@/components/ui/icons";
import type { EventItem } from "./BackstoryZone";

function EventCardBody({
  event,
  isDragging,
  isDropTarget,
  focusCharacterId,
  focusThreadId,
}: {
  event: EventItem;
  isDragging: boolean;
  isDropTarget?: boolean;
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverPreview = useHoverPreview();
  const isPreviewOpen = hoverPreview?.activeId === event.id;

  function handleMouseEnter() {
    if (cardRef.current) hoverPreview?.open(event.id, cardRef.current.getBoundingClientRect());
  }

  const excerpt =
    (event.description ?? "").length > 140
      ? `${event.description!.slice(0, 140)}…`
      : event.description ?? "";

  const focusNote = focusCharacterId
    ? (event.characters.find((c) => c.characterId === focusCharacterId)?.note ?? "")
    : focusThreadId
      ? (event.threads.find((t) => t.plotThreadId === focusThreadId)?.note ?? "")
      : null;
  const isFocusMode = !!focusCharacterId || !!focusThreadId;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      className={`relative h-32 w-fit min-w-44 max-w-72 shrink-0 rounded-lg border border-amber-200 dark:border-amber-900 bg-white dark:bg-stone-900 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 transition-all ${
        isDragging ? "opacity-40" : ""
      } ${isDropTarget ? "ring-2 ring-amber-500" : ""}`}
    >
      <p className="font-serif text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
        {event.title}
      </p>
      {event.timeLabel && (
        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 truncate">
          {event.timeLabel}
        </p>
      )}
      {isFocusMode ? (
        <>
          <p className="mt-1.5 line-clamp-2 border-l-2 border-amber-500 dark:border-amber-700 pl-1.5 text-xs italic text-stone-600 dark:text-stone-300">
            {focusNote ? <Linkified text={focusNote} /> : "Sin nota todavía — haz clic para escribir una."}
          </p>
          <p
            className="mt-1 line-clamp-2 text-[10px] text-stone-400"
            title="Descripción del evento (solo lectura aquí)"
          >
            {excerpt ? <Linkified text={excerpt} /> : "Sin descripción todavía."}
          </p>
        </>
      ) : (
        <p className="text-xs text-stone-400 mt-1 truncate">
          {event.characters.length > 0
            ? event.characters.map((c) => c.character.name).join(", ")
            : "Sin personajes"}
        </p>
      )}
      {event.threads.length > 0 && (
        <p
          className="flex items-center gap-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400 mt-1"
          title={event.threads.map((t) => t.plotThread.title).join(", ")}
        >
          <IconThread className="h-3 w-3" />
          {event.threads.length}
        </p>
      )}

      {isPreviewOpen && !isDragging && hoverPreview?.rect && (
        <HoverPreviewPortal rect={hoverPreview.rect} width={340} onClose={hoverPreview.close}>
          <div className="flex flex-col gap-2.5">
            <p className="whitespace-pre-wrap font-serif leading-relaxed">
              {event.description ? <Linkified text={event.description} /> : "Sin descripción todavía."}
            </p>

            {event.characters.length > 0 && (
              <div className="flex flex-col gap-1.5 border-t border-stone-100 dark:border-stone-700 pt-2">
                <span className="font-medium text-stone-800 dark:text-stone-100">Personajes:</span>
                {event.characters.map((c) => (
                  <div key={c.characterId}>
                    <p className="font-medium text-stone-700 dark:text-stone-200">
                      {c.character.name}
                    </p>
                    <p className="text-stone-500 dark:text-stone-400">
                      {c.note ? <Linkified text={c.note} /> : "Sin nota todavía."}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {event.threads.length > 0 && (
              <div className="flex flex-col gap-1.5 border-t border-stone-100 dark:border-stone-700 pt-2">
                <span className="font-medium text-stone-800 dark:text-stone-100">Hilos:</span>
                {event.threads.map((t) => (
                  <div key={t.plotThreadId}>
                    <p className="font-medium text-stone-700 dark:text-stone-200">
                      {t.plotThread.title}
                    </p>
                    <p className="text-stone-500 dark:text-stone-400">
                      {t.note ? <Linkified text={t.note} /> : "Sin nota todavía."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </HoverPreviewPortal>
      )}
    </div>
  );
}

export function EventCard({
  event,
  onSelect,
  storyId,
  focusCharacterId,
  focusThreadId,
}: {
  event: EventItem;
  onSelect: () => void;
  storyId: string;
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
}) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: event.id,
  });
  const { isDragOver, onDragOver, onDragLeave, onDrop } = useTextDrop((text) =>
    appendTextToEntity(storyId, "event", event.id, text),
  );

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => {
        if (!isDragging) onSelect();
      }}
    >
      <EventCardBody
        event={event}
        isDragging={isDragging}
        isDropTarget={isDragOver}
        focusCharacterId={focusCharacterId}
        focusThreadId={focusThreadId}
      />
    </div>
  );
}

export function EventCardOverlay({ event }: { event: EventItem }) {
  return <EventCardBody event={event} isDragging={false} />;
}
