"use client";

import { Fragment, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SceneCard } from "./SceneCard";
import { SceneForm } from "./SceneForm";
import { deleteAct, createActFromUnassigned } from "@/app/actions/acts";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { useTextDrop } from "@/lib/useTextDrop";
import { IconChevronLeft, IconTrash } from "@/components/ui/icons";
import type { ActItem, SceneItem } from "./ActTimeline";

export type Lane = { id: string; label: string; color: string };

function LaneBars({
  scene,
  threadLanes,
  characterLanes,
}: {
  scene: SceneItem;
  threadLanes: Lane[];
  characterLanes: Lane[];
}) {
  if (threadLanes.length === 0 && characterLanes.length === 0) return null;

  return (
    <div className="flex w-44 flex-col gap-0.5 mb-1.5">
      {threadLanes.map((lane) => {
        const included = scene.plotThreads.some((pt) => pt.plotThreadId === lane.id);
        return (
          <span
            key={`thread-${lane.id}`}
            title={included ? lane.label : undefined}
            className="h-1.5 w-full rounded-sm"
            style={included ? { backgroundColor: lane.color } : undefined}
          />
        );
      })}
      {characterLanes.map((lane) => {
        const included = scene.characters.some((c) => c.characterId === lane.id);
        return (
          <span
            key={`char-${lane.id}`}
            title={included ? lane.label : undefined}
            className="h-1.5 w-full rounded-sm"
            style={included ? { backgroundColor: lane.color } : undefined}
          />
        );
      })}
    </div>
  );
}

function RenameUnassignedForm({ onSubmit }: { onSubmit: (title: string) => void | Promise<void> }) {
  const [title, setTitle] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setIsPending(true);
    try {
      await onSubmit(title.trim());
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Dale un nombre a este grupo para convertirlo en un acto real. Las escenas que ya tiene se
        quedan dentro.
      </p>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus
        placeholder="Título del acto"
        className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
      <button
        type="submit"
        disabled={isPending || !title.trim()}
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        {isPending ? "Creando…" : "Crear acto"}
      </button>
    </form>
  );
}

export function ActGroup({
  containerId,
  act,
  storyId,
  scenes,
  onSelectScene,
  onSelectAct,
  canMoveLeft,
  canMoveRight,
  onMoveLeft,
  onMoveRight,
  threadLanes,
  characterLanes,
  focusCharacterId,
  focusThreadId,
  showDivider,
}: {
  containerId: string;
  act: ActItem | null;
  storyId: string;
  scenes: SceneItem[];
  onSelectScene: (id: string) => void;
  onSelectAct: (id: string) => void;
  canMoveLeft?: boolean;
  canMoveRight?: boolean;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  threadLanes: Lane[];
  characterLanes: Lane[];
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
  showDivider?: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: containerId });
  const [isNewSceneOpen, setIsNewSceneOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const {
    isDragOver: isHeaderDragOver,
    onDragOver: onHeaderDragOver,
    onDragLeave: onHeaderDragLeave,
    onDrop: onHeaderDrop,
  } = useTextDrop((text) => {
    if (act) appendTextToEntity(storyId, "act", act.id, text);
  });

  return (
    <div className="flex h-full shrink-0 flex-col justify-center">
      <div
        className={`flex flex-col ${
          showDivider ? "border-l border-stone-200 dark:border-stone-800 pl-4" : ""
        }`}
      >
      <div
        onDragOver={act ? onHeaderDragOver : undefined}
        onDragLeave={act ? onHeaderDragLeave : undefined}
        onDrop={act ? onHeaderDrop : undefined}
        className={`mb-4 flex h-6 items-center justify-center rounded border-b transition-colors ${
          isHeaderDragOver
            ? "bg-amber-100 dark:bg-amber-950/40 border-orange-300 dark:border-orange-800"
            : "border-stone-200 dark:border-stone-800"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-600" />
          {act ? (
            <button
              onClick={() => onSelectAct(act.id)}
              className="rounded text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-orange-700 dark:text-stone-400 dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-colors"
              title="Ver detalles del acto"
            >
              {act.title}
            </button>
          ) : (
            <button
              onClick={() => setIsRenameOpen(true)}
              className="rounded text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-orange-700 dark:text-stone-400 dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-colors"
              title="Dale un nombre a este grupo"
            >
              Sin acto
            </button>
          )}
          {act && (
            <div className="flex items-center">
              <button
                onClick={onMoveLeft}
                disabled={!canMoveLeft}
                className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
                aria-label="Mover acto a la izquierda"
              >
                <IconChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={onMoveRight}
                disabled={!canMoveRight}
                className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
                aria-label="Mover acto a la derecha"
              >
                <IconChevronLeft className="h-4 w-4 rotate-180" />
              </button>
              <button
                onClick={() => setIsDeleteOpen(true)}
                className="rounded p-0.5 text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40 transition-colors"
                aria-label="Borrar acto"
              >
                <IconTrash className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <SortableContext items={scenes.map((s) => s.id)} strategy={horizontalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-w-[7rem] items-end gap-0">
          {scenes.map((scene, index) => (
            <Fragment key={scene.id}>
              <div className="flex shrink-0 flex-col items-center gap-0 px-1.5">
                <SceneCard
                  scene={scene}
                  onSelect={() => onSelectScene(scene.id)}
                  storyId={storyId}
                  focusCharacterId={focusCharacterId}
                  focusThreadId={focusThreadId}
                />
                <LaneBars scene={scene} threadLanes={threadLanes} characterLanes={characterLanes} />
                <div className="h-4 w-px bg-stone-300 dark:bg-stone-700" />
                <div className="h-3 w-3 shrink-0 rounded-full border-2 border-orange-600 bg-stone-50 dark:bg-stone-950" />
              </div>
              {index < scenes.length - 1 && (
                <div className="mb-[7px] h-0.5 w-8 shrink-0 bg-stone-300 dark:bg-stone-700" />
              )}
            </Fragment>
          ))}
          <div className="flex shrink-0 flex-col items-center gap-0 px-1.5">
            <div className="h-32 w-44 shrink-0">
              <button
                onClick={() => setIsNewSceneOpen(true)}
                className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-400 hover:border-orange-500 hover:text-orange-700 dark:hover:border-orange-600 dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-colors"
              >
                + Escena
              </button>
            </div>
            <div className="h-7" />
          </div>
        </div>
      </SortableContext>
      </div>

      <SidePanel
        isOpen={isNewSceneOpen}
        onClose={() => setIsNewSceneOpen(false)}
        title="Nueva escena"
      >
        <SceneForm
          storyId={storyId}
          actId={act?.id ?? null}
          onDone={() => setIsNewSceneOpen(false)}
        />
      </SidePanel>

      {!act && (
        <SidePanel
          isOpen={isRenameOpen}
          onClose={() => setIsRenameOpen(false)}
          title="Nombrar grupo sin acto"
        >
          <RenameUnassignedForm
            onSubmit={async (title) => {
              await createActFromUnassigned(storyId, title);
              setIsRenameOpen(false);
            }}
          />
        </SidePanel>
      )}

      {act && (
        <ConfirmDialog
          isOpen={isDeleteOpen}
          title="Borrar acto"
          message={`¿Borrar el acto "${act.title}"? Las escenas quedarán sin acto, no se borrarán.`}
          onCancel={() => setIsDeleteOpen(false)}
          onConfirm={() => {
            deleteAct(storyId, act.id);
            setIsDeleteOpen(false);
          }}
        />
      )}
    </div>
  );
}
