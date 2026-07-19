"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import type { EventItem } from "./BackstoryZone";

function EventCardBody({
  event,
  isDragging,
  isDropTarget,
}: {
  event: EventItem;
  isDragging: boolean;
  isDropTarget?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const excerpt =
    (event.description ?? "").length > 140
      ? `${event.description!.slice(0, 140)}…`
      : event.description ?? "";

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative h-32 w-44 shrink-0 rounded-lg border border-amber-200 dark:border-amber-900 bg-white dark:bg-stone-900 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 transition-all ${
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
      <p className="text-xs text-stone-400 mt-1 truncate">
        {event.characters.length > 0
          ? event.characters.map((c) => c.character.name).join(", ")
          : "Sin personajes"}
      </p>
      {event.threads.length > 0 && (
        <p
          className="text-[10px] font-medium text-amber-600 dark:text-amber-400 mt-1"
          title={event.threads.map((t) => t.plotThread.title).join(", ")}
        >
          🧵{event.threads.length}
        </p>
      )}

      {isHovered && !isDragging && (
        <div className="absolute z-10 top-full left-0 mt-2 w-64 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 shadow-lg text-xs text-stone-600 dark:text-stone-300">
          <div className="flex flex-col gap-2">
            {event.characters.length > 0 ? (
              event.characters.map((c) => (
                <div key={c.characterId}>
                  <p className="font-medium text-stone-800 dark:text-stone-100">
                    {c.character.name}
                  </p>
                  <p className="text-stone-500 dark:text-stone-400">
                    {c.note || "Sin nota todavía."}
                  </p>
                </div>
              ))
            ) : (
              <p className="font-serif leading-relaxed">
                {excerpt || "Sin descripción todavía."}
              </p>
            )}
            {event.threads.length > 0 && (
              <p>
                <span className="font-medium text-stone-800 dark:text-stone-100">Hilos: </span>
                {event.threads.map((t) => t.plotThread.title).join(", ")}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function EventCard({
  event,
  onSelect,
  storyId,
}: {
  event: EventItem;
  onSelect: () => void;
  storyId: string;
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
      <EventCardBody event={event} isDragging={isDragging} isDropTarget={isDragOver} />
    </div>
  );
}

export function EventCardOverlay({ event }: { event: EventItem }) {
  return <EventCardBody event={event} isDragging={false} />;
}
