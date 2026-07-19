"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { countWords } from "@/lib/wordcount";
import { SCENE_STATUS_COLORS, sceneStatusLabel } from "@/lib/sceneStatus";
import { useTextDrop } from "@/lib/useTextDrop";
import { appendTextToEntity } from "@/app/actions/scratchpad";
import type { SceneItem } from "./ActTimeline";

function SceneCardBody({
  scene,
  isDragging,
  isDropTarget,
}: {
  scene: SceneItem;
  isDragging: boolean;
  isDropTarget?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const excerpt =
    scene.content.length > 140 ? `${scene.content.slice(0, 140)}…` : scene.content;
  const wordCount = countWords(scene.content);
  const hasConnections =
    scene.themes.length > 0 ||
    scene.plotThreads.length > 0 ||
    scene.notes.length > 0 ||
    scene.historyEvents.length > 0;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative h-32 w-44 shrink-0 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 dark:hover:border-orange-600 transition-all ${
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
      <p className="text-xs text-stone-400 mt-1 truncate">
        {scene.characters.length > 0
          ? scene.characters.map((c) => c.character.name).join(", ")
          : "Sin personajes"}
      </p>
      <p className="text-[11px] text-stone-400 mt-1 truncate">
        {wordCount} palabras{scene.inWorldTime ? ` · ${scene.inWorldTime}` : ""}
      </p>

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
              className="text-[10px] font-medium text-amber-600 dark:text-amber-400"
              title={scene.plotThreads.map((p) => p.plotThread.title).join(", ")}
            >
              🧵{scene.plotThreads.length}
            </span>
          )}
          {scene.notes.length > 0 && (
            <span
              className="text-[10px] font-medium text-stone-400"
              title={`${scene.notes.length} nota(s) vinculada(s)`}
            >
              📝{scene.notes.length}
            </span>
          )}
          {scene.historyEvents.length > 0 && (
            <span
              className="text-[10px] font-medium text-stone-400"
              title={scene.historyEvents.map((h) => h.title).join(", ")}
            >
              🕰️
            </span>
          )}
        </div>
      )}

      {isHovered && !isDragging && (
        <div className="absolute z-10 top-full left-0 mt-2 w-64 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 shadow-lg text-xs text-stone-600 dark:text-stone-300">
          <div className="flex flex-col gap-2">
            {scene.characters.length > 0 ? (
              scene.characters.map((c) => (
                <div key={c.characterId}>
                  <p className="font-medium text-stone-800 dark:text-stone-100">
                    {c.character.name}
                  </p>
                  <p className="text-stone-500 dark:text-stone-400">
                    {c.arcNote || "Sin nota de arco todavía."}
                  </p>
                </div>
              ))
            ) : (
              <p className="font-serif leading-relaxed">
                {excerpt || "Sin contenido todavía."}
              </p>
            )}

            {scene.themes.length > 0 && (
              <p>
                <span className="font-medium text-stone-800 dark:text-stone-100">Temas: </span>
                {scene.themes.map((t) => t.theme.name).join(", ")}
              </p>
            )}
            {scene.plotThreads.length > 0 && (
              <p>
                <span className="font-medium text-stone-800 dark:text-stone-100">Hilos: </span>
                {scene.plotThreads.map((p) => p.plotThread.title).join(", ")}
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
        </div>
      )}
    </div>
  );
}

export function SceneCard({
  scene,
  onSelect,
  storyId,
}: {
  scene: SceneItem;
  onSelect: () => void;
  storyId: string;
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
      <SceneCardBody scene={scene} isDragging={isDragging} isDropTarget={isDragOver} />
    </div>
  );
}

export function SceneCardOverlay({ scene }: { scene: SceneItem }) {
  return <SceneCardBody scene={scene} isDragging={false} />;
}
