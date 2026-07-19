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
import { ThreadTimeline } from "./ThreadTimeline";

export type PlotThreadItem = {
  id: string;
  title: string;
  status: string;
  description: string | null;
  scenes: {
    sceneId: string;
    progressNote: string | null;
    scene: { id: string; title: string; position: number };
  }[];
  characters: { characterId: string }[];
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
}: {
  storyId: string;
  thread: PlotThreadItem;
  allScenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [addSceneId, setAddSceneId] = useState("");
  const linkedSceneIds = new Set(thread.scenes.map((s) => s.sceneId));
  const linkedCharacterIds = new Set(thread.characters.map((c) => c.characterId));
  const unlinkedScenes = allScenes.filter((s) => !linkedSceneIds.has(s.id));

  const timelineScenes = [...thread.scenes]
    .sort((a, b) => a.scene.position - b.scene.position)
    .map((s) => ({
      id: s.scene.id,
      title: s.scene.title,
      progressNote: s.progressNote ?? "",
    }));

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
          <textarea
            name="description"
            defaultValue={thread.description ?? ""}
            rows={5}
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
          Línea de tiempo del hilo
        </h3>
        <ThreadTimeline storyId={storyId} plotThreadId={thread.id} scenes={timelineScenes} />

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
