"use client";

import { useState, useTransition } from "react";
import { updateEventThreadNote } from "@/app/actions/history-events";
import { Linkified } from "@/components/write/EntityLinkedText";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

export function EventThreadNoteRow({
  storyId,
  eventId,
  eventTitle,
  plotThreadId,
  initialNote,
  eventDescription,
}: {
  storyId: string;
  eventId: string;
  eventTitle: string;
  plotThreadId: string;
  initialNote: string;
  eventDescription?: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-amber-200 dark:border-amber-900 p-3">
      <p className="text-sm font-medium text-stone-800 dark:text-stone-100 mb-1.5">{eventTitle}</p>
      {eventDescription !== undefined && (
        <p
          className="mb-2 line-clamp-3 rounded-md bg-stone-50 dark:bg-stone-800/60 px-2 py-1.5 font-serif text-xs leading-relaxed text-stone-500 dark:text-stone-400"
          title="Descripción del evento (solo lectura aquí)"
        >
          {eventDescription ? <Linkified text={eventDescription} /> : "Sin descripción todavía."}
        </p>
      )}
      <LinkableTextarea
        value={note}
        onChange={setNote}
        rows={2}
        placeholder="¿Cómo avanza este hilo en este evento?"
        className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
      />
      <button
        onClick={() =>
          startTransition(() => updateEventThreadNote(storyId, eventId, plotThreadId, note))
        }
        disabled={isPending}
        className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-500 hover:underline disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar nota"}
      </button>
    </div>
  );
}
