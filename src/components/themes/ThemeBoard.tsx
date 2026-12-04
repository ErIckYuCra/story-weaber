"use client";

import { useState } from "react";
import {
  DndContext,
  useDraggable,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select } from "@/components/ui/Select";
import { ThemeDetail } from "./ThemeDetail";
import {
  updateThemeBoardPosition,
  deleteTheme,
  createThemeRelationship,
  deleteThemeRelationship,
} from "@/app/actions/themes";
import { IconX } from "@/components/ui/icons";
import { THEME_RELATION_LABELS, themeRelationHint } from "@/lib/themeRelationLabels";
import type { Theme } from "@/lib/types";

type Position = { x: number; y: number; z: number };

function safePos(p?: Partial<Position> | null): Position {
  return { x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 };
}

const CARD_W = 208;
const CARD_H = 90;

function ThemeCard({
  theme,
  position,
  linkMode,
  isLinkSource,
  onSelect,
  onDelete,
}: {
  theme: Theme;
  position: Position;
  linkMode: boolean;
  isLinkSource: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: theme.id,
    disabled: linkMode,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => {
        if (!isDragging) onSelect();
      }}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        zIndex: isDragging ? 9999 : position.z,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        borderColor: theme.color,
      }}
      className={`w-52 shrink-0 select-none rounded-lg border-2 bg-stone-50 dark:bg-stone-900 p-3 shadow-md transition-shadow ${
        linkMode ? "cursor-pointer" : "cursor-grab touch-none active:cursor-grabbing hover:shadow-lg"
      } ${isDragging ? "opacity-90" : ""} ${
        isLinkSource ? "ring-2 ring-orange-600 ring-offset-2 dark:ring-offset-stone-950" : ""
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: theme.color }}
        />
        <p className="flex-1 truncate text-sm font-medium text-stone-900 dark:text-stone-50">
          {theme.name}
        </p>
        {!linkMode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="shrink-0 text-stone-400 hover:text-red-500 transition-colors"
            aria-label={`Borrar tema ${theme.name}`}
          >
            <IconX className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {theme.description ? (
        <p className="line-clamp-3 font-serif text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          {theme.description}
        </p>
      ) : (
        <p className="text-xs text-stone-400">Sin pregunta central todavía.</p>
      )}
    </div>
  );
}

type Edge = { id: string; themeAId: string; themeBId: string; label: string };

function RelationshipLines({
  edges,
  themes,
  positions,
  onDeleteEdge,
}: {
  edges: Edge[];
  themes: Theme[];
  positions: Record<string, Position>;
  onDeleteEdge: (edge: Edge) => void;
}) {
  const byId = new Map(themes.map((t) => [t.id, t]));

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" style={{ zIndex: 1 }}>
      {edges.map((edge) => {
        const a = positions[edge.themeAId];
        const b = positions[edge.themeBId];
        if (!a || !b || !byId.has(edge.themeAId) || !byId.has(edge.themeBId)) return null;
        const x1 = a.x + CARD_W / 2;
        const y1 = a.y + CARD_H / 2;
        const x2 = b.x + CARD_W / 2;
        const y2 = b.y + CARD_H / 2;
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        return (
          <g key={edge.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              className="text-stone-400 dark:text-stone-600"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="transparent"
              strokeWidth={14}
              className="pointer-events-auto cursor-pointer"
              onClick={() => onDeleteEdge(edge)}
            />
            <rect
              x={midX - 46}
              y={midY - 10}
              width={92}
              height={20}
              rx={10}
              className="fill-white dark:fill-stone-900 pointer-events-auto cursor-pointer"
              stroke="currentColor"
              strokeWidth={1}
              onClick={() => onDeleteEdge(edge)}
            />
            <text
              x={midX}
              y={midY + 4}
              textAnchor="middle"
              className="pointer-events-none fill-stone-600 dark:fill-stone-300 text-[10px] font-medium"
            >
              {edge.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ThemeBoard({
  storyId,
  themes,
  onSelectNote,
}: {
  storyId: string;
  themes: Theme[];
  onSelectNote: (id: string) => void;
}) {
  const [positions, setPositions] = useState<Record<string, Position>>(() =>
    Object.fromEntries(themes.map((t) => [t.id, safePos({ x: t.boardX, y: t.boardY, z: t.boardZ })])),
  );
  const [knownThemeIds, setKnownThemeIds] = useState(() => themes.map((t) => t.id).join(","));
  const currentThemeIds = themes.map((t) => t.id).join(",");
  if (currentThemeIds !== knownThemeIds) {
    setKnownThemeIds(currentThemeIds);
    setPositions((prev) => {
      const next = { ...prev };
      for (const t of themes) {
        if (!next[t.id]) next[t.id] = safePos({ x: t.boardX, y: t.boardY, z: t.boardZ });
      }
      return next;
    });
  }
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deletingTheme, setDeletingTheme] = useState<Theme | null>(null);
  const [linkMode, setLinkMode] = useState(false);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState<string>(THEME_RELATION_LABELS[0].value);
  const [deletingEdge, setDeletingEdge] = useState<Edge | null>(null);

  const edges: Edge[] = themes.flatMap((t) =>
    t.relationshipsA.map((r) => ({
      id: r.id,
      themeAId: t.id,
      themeBId: r.themeB.id,
      label: r.label,
    })),
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function handleCardClick(themeId: string) {
    if (!linkMode) {
      setSelectedId(themeId);
      return;
    }
    if (!linkSourceId) {
      setLinkSourceId(themeId);
      return;
    }
    if (linkSourceId === themeId) {
      setLinkSourceId(null);
      return;
    }
    setPendingTarget(themeId);
    setPendingLabel(THEME_RELATION_LABELS[0].value);
  }

  function confirmRelationship() {
    if (linkSourceId && pendingTarget) {
      createThemeRelationship(storyId, linkSourceId, pendingTarget, pendingLabel);
    }
    setLinkSourceId(null);
    setPendingTarget(null);
  }

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    setPositions((prev) => {
      const maxZ = Math.max(0, ...Object.values(prev).map((p) => p.z ?? 0));
      return { ...prev, [id]: { ...safePos(prev[id]), z: maxZ + 1 } };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const id = String(event.active.id);
    const { x: dx, y: dy } = event.delta;
    const current = safePos(positions[id]);
    const next = { x: current.x + dx, y: current.y + dy, z: current.z };
    setPositions((prev) => ({ ...prev, [id]: next }));
    updateThemeBoardPosition(storyId, id, next.x, next.y, next.z);
  }

  const selectedTheme = themes.find((t) => t.id === selectedId) ?? null;
  const boardHeight = Math.max(500, ...themes.map((t) => (positions[t.id]?.y ?? 0) + 220));
  const sourceTheme = linkSourceId ? themes.find((t) => t.id === linkSourceId) ?? null : null;
  const targetTheme = pendingTarget ? themes.find((t) => t.id === pendingTarget) ?? null : null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => {
            setLinkMode((v) => !v);
            setLinkSourceId(null);
            setPendingTarget(null);
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            linkMode
              ? "border-orange-600 bg-orange-700 text-white"
              : "border-stone-300 dark:border-stone-700 text-stone-500 hover:text-orange-700 dark:hover:text-orange-500"
          }`}
        >
          {linkMode ? "Terminar de conectar" : "Conectar temas"}
        </button>
        {linkMode && (
          <span className="text-xs text-stone-400">
            {linkSourceId ? "Ahora haz clic en el tema con el que se relaciona" : "Haz clic en un tema para empezar"}
          </span>
        )}
      </div>

      <div className="relative overflow-auto rounded-lg border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/40 h-[65vh] min-h-[420px]">
        <RelationshipLines
          edges={edges}
          themes={themes}
          positions={positions}
          onDeleteEdge={(edge) => setDeletingEdge(edge)}
        />
        <DndContext id="themes-board-dnd" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="relative w-full" style={{ height: boardHeight, zIndex: 2 }}>
            {themes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                position={safePos(positions[theme.id])}
                linkMode={linkMode}
                isLinkSource={linkSourceId === theme.id}
                onSelect={() => handleCardClick(theme.id)}
                onDelete={() => setDeletingTheme(theme)}
              />
            ))}
          </div>
        </DndContext>

        {sourceTheme && targetTheme && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 dark:bg-black/40">
            <div className="flex w-80 flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-4 shadow-2xl">
              <div className="text-sm text-stone-700 dark:text-stone-200">
                <b>{sourceTheme.name}</b>
              </div>
              <Select
                value={pendingLabel}
                onChange={setPendingLabel}
                options={THEME_RELATION_LABELS.map((l) => ({ value: l.value, label: l.value }))}
              />
              <div className="text-sm text-stone-700 dark:text-stone-200">
                <b>{targetTheme.name}</b>
              </div>
              {themeRelationHint(pendingLabel) && (
                <p className="text-xs text-stone-400">{themeRelationHint(pendingLabel)}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setPendingTarget(null)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmRelationship}
                  className="rounded-lg bg-orange-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600"
                >
                  Vincular
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <SidePanel
        isOpen={!!selectedTheme}
        onClose={() => setSelectedId(null)}
        title={selectedTheme?.name ?? ""}
      >
        {selectedTheme && (
          <ThemeDetail
            storyId={storyId}
            theme={selectedTheme}
            otherThemes={themes.filter((t) => t.id !== selectedTheme.id)}
            onSelectNote={onSelectNote}
          />
        )}
      </SidePanel>

      <ConfirmDialog
        isOpen={!!deletingTheme}
        title="Borrar tema"
        message={`¿Borrar el tema "${deletingTheme?.name}"? Se quitará de todos los personajes, escenas y notas donde esté etiquetado, junto con sus aforismos y relaciones.`}
        onCancel={() => setDeletingTheme(null)}
        onConfirm={() => {
          if (deletingTheme) {
            deleteTheme(storyId, deletingTheme.id);
            if (selectedId === deletingTheme.id) setSelectedId(null);
          }
          setDeletingTheme(null);
        }}
      />

      <ConfirmDialog
        isOpen={!!deletingEdge}
        title="Quitar relación"
        message={`¿Quitar la relación "${deletingEdge?.label}"?`}
        onCancel={() => setDeletingEdge(null)}
        onConfirm={() => {
          if (deletingEdge) deleteThemeRelationship(storyId, deletingEdge.id);
          setDeletingEdge(null);
        }}
      />
    </div>
  );
}
