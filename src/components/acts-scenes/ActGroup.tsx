"use client";

import { Fragment, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SceneCard } from "./SceneCard";
import { SceneForm } from "./SceneForm";
import { deleteAct } from "@/app/actions/acts";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { useTextDrop } from "@/lib/useTextDrop";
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
            title={lane.label}
            className={`h-1.5 w-full rounded-sm ${included ? "" : "bg-stone-100 dark:bg-stone-800"}`}
            style={included ? { backgroundColor: lane.color } : undefined}
          />
        );
      })}
      {characterLanes.map((lane) => {
        const included = scene.characters.some((c) => c.characterId === lane.id);
        return (
          <span
            key={`char-${lane.id}`}
            title={lane.label}
            className={`h-1.5 w-full rounded-sm ${included ? "" : "bg-stone-100 dark:bg-stone-800"}`}
            style={included ? { backgroundColor: lane.color } : undefined}
          />
        );
      })}
    </div>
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
  isSceneDimmed,
  isActDimmed,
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
  isSceneDimmed: (scene: SceneItem) => boolean;
  isActDimmed?: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: containerId });
  const [isNewSceneOpen, setIsNewSceneOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const {
    isDragOver: isHeaderDragOver,
    onDragOver: onHeaderDragOver,
    onDragLeave: onHeaderDragLeave,
    onDrop: onHeaderDrop,
  } = useTextDrop((text) => {
    if (act) appendTextToEntity(storyId, "act", act.id, text);
  });

  return (
    <div
      className={`flex h-full shrink-0 flex-col justify-center transition-opacity ${
        isActDimmed ? "opacity-30" : ""
      }`}
    >
      <div
        onDragOver={act ? onHeaderDragOver : undefined}
        onDragLeave={act ? onHeaderDragLeave : undefined}
        onDrop={act ? onHeaderDrop : undefined}
        className={`mb-4 flex items-center gap-1 rounded pr-1 transition-colors ${
          isHeaderDragOver ? "bg-amber-100 dark:bg-amber-950/40" : ""
        }`}
        title={act ? "Suelta aquí texto del bloc de notas para agregarlo a las notas del acto" : undefined}
      >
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
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Sin acto
          </span>
        )}
        {act && (
          <div className="flex items-center">
            <button
              onClick={onMoveLeft}
              disabled={!canMoveLeft}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
              aria-label="Mover acto a la izquierda"
            >
              ←
            </button>
            <button
              onClick={onMoveRight}
              disabled={!canMoveRight}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 disabled:opacity-25 disabled:hover:bg-transparent transition-colors"
              aria-label="Mover acto a la derecha"
            >
              →
            </button>
            <button
              onClick={() => setIsDeleteOpen(true)}
              className="rounded p-0.5 text-xs text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40 transition-colors"
              aria-label="Borrar acto"
            >
              ×
            </button>
          </div>
        )}
      </div>

      <SortableContext items={scenes.map((s) => s.id)} strategy={horizontalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-w-[7rem] items-end gap-0">
          {scenes.map((scene, index) => (
            <Fragment key={scene.id}>
              <div
                className={`flex flex-col items-center gap-0 px-1.5 transition-opacity ${
                  isSceneDimmed(scene) ? "opacity-25" : ""
                }`}
              >
                <SceneCard scene={scene} onSelect={() => onSelectScene(scene.id)} storyId={storyId} />
                <LaneBars scene={scene} threadLanes={threadLanes} characterLanes={characterLanes} />
                <div className="h-4 w-px bg-stone-300 dark:bg-stone-700" />
                <div className="h-3 w-3 shrink-0 rounded-full border-2 border-orange-600 bg-white dark:bg-stone-950" />
              </div>
              {index < scenes.length - 1 && (
                <div className="mb-[7px] h-0.5 w-8 shrink-0 bg-stone-300 dark:bg-stone-700" />
              )}
            </Fragment>
          ))}
          <button
            onClick={() => setIsNewSceneOpen(true)}
            className="ml-1.5 flex h-28 w-44 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-400 hover:border-orange-500 hover:text-orange-700 dark:hover:border-orange-600 dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-colors"
          >
            + Escena
          </button>
        </div>
      </SortableContext>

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
