"use client";

import { useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { countWords } from "@/lib/wordcount";
import { SCENE_STATUS_COLORS, sceneStatusLabel } from "@/lib/sceneStatus";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import { Linkified } from "@/components/write/EntityLinkedText";
import { useHoverPreview, HoverPreviewPortal } from "@/components/ui/HoverPreview";
import { IconThread, IconNote, IconClock } from "@/components/ui/icons";
import type { SceneItem } from "./ActTimeline";

function SceneCardBody({
  scene,
  isDragging,
  isDropTarget,
  focusCharacterId,
  focusThreadId,
}: {
  scene: SceneItem;
  isDragging: boolean;
  isDropTarget?: boolean;
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverPreview = useHoverPreview();
  const isPreviewOpen = hoverPreview?.activeId === scene.id;

  function handleMouseEnter() {
    if (cardRef.current) hoverPreview?.open(scene.id, cardRef.current.getBoundingClientRect());
  }

  const excerpt =
    scene.content.length > 140 ? `${scene.content.slice(0, 140)}…` : scene.content;
  const wordCount = countWords(scene.content);
  const hasConnections =
    scene.themes.length > 0 ||
    scene.plotThreads.length > 0 ||
    scene.notes.length > 0 ||
    scene.historyEvents.length > 0;

  const focusNote = focusCharacterId
    ? (scene.characters.find((c) => c.characterId === focusCharacterId)?.arcNote ?? "")
    : focusThreadId
      ? (scene.plotThreads.find((p) => p.plotThreadId === focusThreadId)?.progressNote ?? "")
      : null;
  const isFocusMode = !!focusCharacterId || !!focusThreadId;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      className={`relative h-32 w-fit min-w-44 max-w-72 shrink-0 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 dark:hover:border-orange-600 transition-all ${
        isDragging ? "opacity-40" : ""
      } ${isDropTarget ? "ring-2 ring-amber-500 border-amber-500" : ""}`}
    >
      <div className="flex items-start gap-1.5">
        <span
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: SCENE_STATUS_COLORS[scene.status] ?? "#a1a1aa" }}
          title={sceneStatusLabel(scene.status)}
        />
        <p className="font-serif text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
          {scene.title}
        </p>
      </div>
      {isFocusMode ? (
        <>
          <p className="mt-1.5 line-clamp-2 border-l-2 border-orange-400 dark:border-orange-700 pl-1.5 text-xs italic text-stone-600 dark:text-stone-300">
            {focusNote ? <Linkified text={focusNote} /> : "Sin nota todavía — haz clic para escribir una."}
          </p>
          <p className="mt-1 line-clamp-2 text-[10px] text-stone-400" title="Contenido de la escena (solo lectura aquí)">
            {excerpt ? <Linkified text={excerpt} /> : "Sin contenido todavía."}
          </p>
        </>
      ) : (
        <>
          <p className="text-xs text-stone-400 mt-1 truncate">
            {scene.characters.length > 0
              ? scene.characters.map((c) => c.character.name).join(", ")
              : "Sin personajes"}
          </p>
          <p className="text-[11px] text-stone-400 mt-1 truncate">
            {wordCount} palabras{scene.inWorldTime ? ` · ${scene.inWorldTime}` : ""}
          </p>
        </>
      )}

      {hasConnections && (
        <div className="flex items-center gap-1.5 mt-1.5">
          {scene.themes.length > 0 && (
            <span className="flex items-center gap-0.5">
              {scene.themes.slice(0, 4).map((t) => (
                <span
                  key={t.themeId}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: t.theme.color }}
                  title={t.theme.name}
                />
              ))}
            </span>
          )}
          {scene.plotThreads.length > 0 && (
            <span
              className="flex items-center gap-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400"
              title={scene.plotThreads.map((p) => p.plotThread.title).join(", ")}
            >
              <IconThread className="h-3 w-3" />
              {scene.plotThreads.length}
            </span>
          )}
          {scene.notes.length > 0 && (
            <span
              className="flex items-center gap-0.5 text-[10px] font-medium text-stone-400"
              title={`${scene.notes.length} nota(s) vinculada(s)`}
            >
              <IconNote className="h-3 w-3" />
              {scene.notes.length}
            </span>
          )}
          {scene.historyEvents.length > 0 && (
            <span
              className="flex items-center gap-0.5 text-[10px] font-medium text-stone-400"
              title={scene.historyEvents.map((h) => h.title).join(", ")}
            >
              <IconClock className="h-3 w-3" />
            </span>
          )}
        </div>
      )}

      {isPreviewOpen && !isDragging && hoverPreview?.rect && (
        <HoverPreviewPortal rect={hoverPreview.rect} width={340} onClose={hoverPreview.close}>
          <div className="flex flex-col gap-2.5">
            <p className="whitespace-pre-wrap font-serif leading-relaxed">
              {scene.content ? <Linkified text={scene.content} /> : "Sin contenido todavía."}
            </p>

            {scene.characters.length > 0 && (
              <div className="flex flex-col gap-1.5 border-t border-stone-100 dark:border-stone-700 pt-2">
                <span className="font-medium text-stone-800 dark:text-stone-100">Personajes:</span>
                {scene.characters.map((c) => (
                  <div key={c.characterId}>
                    <p className="font-medium text-stone-700 dark:text-stone-200">
                      {c.character.name}
                    </p>
                    <p className="text-stone-500 dark:text-stone-400">
                      {c.arcNote ? <Linkified text={c.arcNote} /> : "Sin nota de arco todavía."}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {scene.plotThreads.length > 0 && (
              <div className="flex flex-col gap-1.5 border-t border-stone-100 dark:border-stone-700 pt-2">
                <span className="font-medium text-stone-800 dark:text-stone-100">Hilos:</span>
                {scene.plotThreads.map((p) => (
                  <div key={p.plotThreadId}>
                    <p className="font-medium text-stone-700 dark:text-stone-200">
                      {p.plotThread.title}
                    </p>
                    <p className="text-stone-500 dark:text-stone-400">
                      {p.progressNote ? <Linkified text={p.progressNote} /> : "Sin nota todavía."}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {scene.themes.length > 0 && (
              <p className="border-t border-stone-100 dark:border-stone-700 pt-2">
                <span className="font-medium text-stone-800 dark:text-stone-100">Temas: </span>
                {scene.themes.map((t) => t.theme.name).join(", ")}
              </p>
            )}
            {scene.notes.length > 0 && (
              <p>
                <span className="font-medium text-stone-800 dark:text-stone-100">Notas: </span>
                {scene.notes.length}
              </p>
            )}
            {scene.historyEvents.length > 0 && (
              <p>
                <span className="font-medium text-stone-800 dark:text-stone-100">
                  Se revela aquí:{" "}
                </span>
                {scene.historyEvents.map((h) => h.title).join(", ")}
              </p>
            )}
          </div>
        </HoverPreviewPortal>
      )}
    </div>
  );
}

export function SceneCard({
  scene,
  onSelect,
  storyId,
  focusCharacterId,
  focusThreadId,
}: {
  scene: SceneItem;
  onSelect: () => void;
  storyId: string;
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
}) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: scene.id });
  const { isDragOver, onDragOver, onDragLeave, onDrop } = useTextDrop((text) =>
    appendTextToEntity(storyId, "scene", scene.id, text),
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
      <SceneCardBody
        scene={scene}
        isDragging={isDragging}
        isDropTarget={isDragOver}
        focusCharacterId={focusCharacterId}
        focusThreadId={focusThreadId}
      />
    </div>
  );
}

export function SceneCardOverlay({ scene }: { scene: SceneItem }) {
  return <SceneCardBody scene={scene} isDragging={false} />;
}
