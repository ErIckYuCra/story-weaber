"use client";

import { useState, useTransition } from "react";
import {
  updatePlotThread,
  deletePlotThread,
  toggleScenePlotThread,
  toggleThreadCharacter,
} from "@/app/actions/plot-threads";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { ThreadNoteRow } from "./ThreadNoteRow";
import { EventThreadNoteRow } from "./EventThreadNoteRow";
import { LinkedNotesSection } from "@/components/notes/LinkedNotesSection";
import type { EventItem } from "@/components/backstory/BackstoryZone";
import type { ActItem } from "@/components/acts-scenes/ActTimeline";

export type PlotThreadItem = {
  id: string;
  title: string;
  status: string;
  description: string | null;
  scenes: {
    sceneId: string | null;
    progressNote: string | null;
    scene: { id: string; title: string; actId: string | null; position: number; content: string } | null;
  }[];
  characters: { characterId: string }[];
  noteLinks: { note: { id: string; content: string } }[];
};

const STATUS_OPTIONS = [
  { value: "abierto", label: "Abierto" },
  { value: "resuelto", label: "Resuelto" },
];

export function PlotThreadDetailPanel({
  storyId,
  thread,
  allScenes,
  allCharacters,
  acts,
  historyEvents,
  onSelectNote,
}: {
  storyId: string;
  thread: PlotThreadItem;
  allScenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
  acts: ActItem[];
  historyEvents: EventItem[];
  onSelectNote: (id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [addSceneId, setAddSceneId] = useState("");
  const actOrder = new Map(acts.map((a, i) => [a.id, i]));
  function timelinePosition(actId: string | null, position: number): [number, number] {
    const actRank = actId !== null ? (actOrder.get(actId) ?? acts.length) : acts.length;
    return [actRank, position];
  }
  const linkedScenes = thread.scenes
    .filter(
      (s): s is typeof s & { sceneId: string; scene: NonNullable<typeof s.scene> } =>
        s.sceneId !== null && s.scene !== null,
    )
    .sort((a, b) => {
      const [aRank, aPos] = timelinePosition(a.scene.actId, a.scene.position);
      const [bRank, bPos] = timelinePosition(b.scene.actId, b.scene.position);
      return aRank - bRank || aPos - bPos;
    });
  const linkedSceneIds = new Set(linkedScenes.map((s) => s.sceneId));
  const linkedCharacterIds = new Set(thread.characters.map((c) => c.characterId));
  const unlinkedScenes = allScenes.filter((s) => !linkedSceneIds.has(s.id));
  const linkedEvents = historyEvents.filter((e) =>
    e.threads.some((t) => t.plotThreadId === thread.id),
  );

  return (
    <div className="flex flex-col gap-6">
      <form action={updatePlotThread} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={thread.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Título</label>
          <input
            name="title"
            defaultValue={thread.title}
            required
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Estado</label>
          <Select name="status" defaultValue={thread.status} options={STATUS_OPTIONS} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Descripción
          </label>
          <LinkableTextarea
            name="description"
            defaultValue={thread.description ?? ""}
            rows={7}
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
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
            {linkedScenes.map((s) => (
              <ThreadNoteRow
                key={s.sceneId}
                storyId={storyId}
                sceneId={s.sceneId}
                sceneTitle={s.scene.title}
                plotThreadId={thread.id}
                initialNote={s.progressNote ?? ""}
                sceneContent={s.scene.content}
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
                startTransition(() => toggleScenePlotThread(storyId, addSceneId, thread.id, true));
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
              <EventThreadNoteRow
                key={event.id}
                storyId={storyId}
                eventId={event.id}
                eventTitle={event.title}
                plotThreadId={thread.id}
                initialNote={
                  event.threads.find((t) => t.plotThreadId === thread.id)?.note ?? ""
                }
                eventDescription={event.description ?? ""}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Personajes que llevan este hilo
        </h3>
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
                    toggleThreadCharacter(storyId, thread.id, c.id, !linkedCharacterIds.has(c.id)),
                  )
                }
                label={c.name}
              />
            ))}
          </div>
        )}
      </div>

      <LinkedNotesSection notes={thread.noteLinks.map((n) => n.note)} onSelectNote={onSelectNote} />

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar hilo
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar hilo argumental"
        message={`¿Borrar "${thread.title}"? Podrás recuperarlo desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deletePlotThread(storyId, thread.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
