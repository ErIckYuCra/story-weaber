"use client";

import { useState, useTransition } from "react";
import {
  updateHistoryEvent,
  deleteHistoryEvent,
  toggleEventCharacter,
  toggleEventThread,
} from "@/app/actions/history-events";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { UnlinkedMentionsWarning } from "@/components/characters/UnlinkedMentionsWarning";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import type { EventItem } from "./BackstoryZone";

export function EventDetailPanel({
  storyId,
  event,
  scenes,
  allCharacters,
  allThreads,
  onSelectNote,
}: {
  storyId: string;
  event: EventItem;
  scenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
  allThreads: { id: string; title: string }[];
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const linkedCharacterIds = new Set(event.characters.map((c) => c.characterId));
  const linkedThreadIds = new Set(event.threads.map((t) => t.plotThreadId));

  return (
    <div className="flex flex-col gap-6">
      <form action={updateHistoryEvent} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={event.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Título</label>
          <input
            name="title"
            defaultValue={event.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Cuándo (aproximado)
          </label>
          <input
            name="timeLabel"
            defaultValue={event.timeLabel ?? ""}
            placeholder="Ej. 20 años antes"
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Descripción
          </label>
          <LinkableTextarea
            name="description"
            defaultValue={event.description ?? ""}
            rows={8}
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Se revela en la escena (opcional)
          </label>
          <Select
            name="sceneId"
            defaultValue={event.sceneId ?? ""}
            options={[
              { value: "", label: "Ninguna" },
              ...scenes.map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 active:scale-[0.98] transition-all"
        >
          Guardar cambios
        </button>
      </form>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Personajes que involucra
        </h3>
        <div className="mb-2">
          <UnlinkedMentionsWarning
            content={event.description ?? ""}
            allCharacters={allCharacters}
            linkedIds={linkedCharacterIds}
            onLink={(characterId) =>
              startTransition(() => toggleEventCharacter(storyId, event.id, characterId, true))
            }
          />
        </div>
        {allCharacters.length === 0 ? (
          <p className="text-sm text-stone-400">Aún no has creado personajes.</p>
        ) : (
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allCharacters.map((c) => (
              <Checkbox
                key={c.id}
                checked={linkedCharacterIds.has(c.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleEventCharacter(storyId, event.id, c.id, !linkedCharacterIds.has(c.id)),
                  )
                }
                label={c.name}
              />
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Hilos argumentales que siembra
        </h3>
        {allThreads.length === 0 ? (
          <p className="text-sm text-stone-400">Aún no has creado hilos argumentales.</p>
        ) : (
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allThreads.map((t) => (
              <Checkbox
                key={t.id}
                checked={linkedThreadIds.has(t.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleEventThread(storyId, event.id, t.id, !linkedThreadIds.has(t.id)),
                  )
                }
                label={t.title}
              />
            ))}
          </div>
        )}
      </div>

      <LinkedNotesSection notes={event.noteLinks.map((n) => n.note)} onSelectNote={onSelectNote} />

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar evento
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar evento"
        message={`¿Borrar "${event.title}"? Podrás recuperarlo desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteHistoryEvent(storyId, event.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
