"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { SidePanel } from "@/components/ui/SidePanel";
import { Select } from "@/components/ui/Select";
import { ActGroup, type Lane } from "./ActGroup";
import { SceneCardOverlay } from "./SceneCard";
import { ActForm } from "./ActForm";
import { reorderScene } from "@/app/actions/scenes";
import { reorderAct } from "@/app/actions/acts";
import { getLaneColor } from "@/lib/palette";
import { BackstoryZone, type EraItem, type EventItem } from "@/components/backstory/BackstoryZone";

export type SceneCharacterLink = {
  characterId: string;
  arcNote: string | null;
  character: { id: string; name: string };
};

export type SceneItem = {
  id: string;
  actId: string | null;
  title: string;
  content: string;
  status: string;
  inWorldTime: string | null;
  position: number;
  characters: SceneCharacterLink[];
  themes: { themeId: string; theme: { id: string; name: string; color: string } }[];
  plotThreads: {
    plotThreadId: string;
    plotThread: { id: string; title: string; status: string };
  }[];
  notes: { id: string; content: string }[];
  historyEvents: { id: string; title: string }[];
};

export type ActItem = {
  id: string;
  title: string;
  description: string | null;
  position: number;
};

const UNASSIGNED = "__unassigned__";

function groupScenesByAct(scenes: SceneItem[], acts: ActItem[]) {
  const map: Record<string, SceneItem[]> = {};
  for (const act of acts) map[act.id] = [];
  map[UNASSIGNED] = [];
  for (const scene of scenes) {
    const key = scene.actId ?? UNASSIGNED;
    if (!map[key]) map[key] = [];
    map[key].push(scene);
  }
  for (const key of Object.keys(map)) {
    map[key].sort((a, b) => a.position - b.position);
  }
  return map;
}

export type ForcedSceneFilter = { actId: string | null; sceneIds: string[] };

export function ActTimeline({
  storyId,
  acts,
  scenes,
  eras,
  historyEvents,
  onSelectScene,
  onSelectAct,
  onSelectEvent,
  onSelectEra,
  forcedSceneFilter,
  onClearForcedFilter,
}: {
  storyId: string;
  acts: ActItem[];
  scenes: SceneItem[];
  eras: EraItem[];
  historyEvents: EventItem[];
  onSelectScene: (id: string) => void;
  onSelectAct: (id: string) => void;
  onSelectEvent: (id: string) => void;
  onSelectEra: (id: string) => void;
  forcedSceneFilter?: ForcedSceneFilter | null;
  onClearForcedFilter?: () => void;
}) {
  const [sceneMap, setSceneMap] = useState(() => groupScenesByAct(scenes, acts));
  const [activeScene, setActiveScene] = useState<SceneItem | null>(null);
  const [isNewActOpen, setIsNewActOpen] = useState(false);
  const isDraggingRef = useRef(false);

  const availableThreads = useMemo(() => {
    const map = new Map<string, string>();
    for (const scene of scenes) {
      for (const pt of scene.plotThreads) {
        map.set(pt.plotThreadId, pt.plotThread.title);
      }
    }
    return [...map.entries()]
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [scenes]);

  const availableCharacters = useMemo(() => {
    const map = new Map<string, string>();
    for (const scene of scenes) {
      for (const c of scene.characters) {
        map.set(c.characterId, c.character.name);
      }
    }
    return [...map.entries()]
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [scenes]);

  const [activeThreadIds, setActiveThreadIds] = useState<Set<string>>(new Set());
  const [activeCharacterIds, setActiveCharacterIds] = useState<Set<string>>(new Set());

  function toggleThreadLane(id: string) {
    setActiveThreadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleCharacterLane(id: string) {
    setActiveCharacterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const threadLanes: Lane[] = availableThreads
    .filter((t) => activeThreadIds.has(t.id))
    .map((t, i) => ({ id: t.id, label: t.label, color: getLaneColor(i) }));

  const characterLanes: Lane[] = availableCharacters
    .filter((c) => activeCharacterIds.has(c.id))
    .map((c, i) => ({ id: c.id, label: c.label, color: getLaneColor(i + 4) }));

  const [filterCharacterId, setFilterCharacterId] = useState("");
  const [filterThreadId, setFilterThreadId] = useState("");
  const [filterActId, setFilterActId] = useState("");
  const hasActiveFilter = !!(filterCharacterId || filterThreadId || filterActId);

  function sceneMatchesFilter(scene: SceneItem): boolean {
    if (filterCharacterId && !scene.characters.some((c) => c.characterId === filterCharacterId)) {
      return false;
    }
    if (filterThreadId && !scene.plotThreads.some((pt) => pt.plotThreadId === filterThreadId)) {
      return false;
    }
    if (filterActId && scene.actId !== filterActId) {
      return false;
    }
    return true;
  }

  function isSceneDimmed(scene: SceneItem): boolean {
    if (forcedSceneFilter) return !forcedSceneFilter.sceneIds.includes(scene.id);
    return hasActiveFilter && !sceneMatchesFilter(scene);
  }

  const hasAnyActFilter = !!forcedSceneFilter || !!filterActId;
  const effectiveActFilterId = forcedSceneFilter
    ? forcedSceneFilter.actId ?? UNASSIGNED
    : filterActId;

  useEffect(() => {
    if (!isDraggingRef.current) {
      setSceneMap(groupScenesByAct(scenes, acts));
    }
  }, [scenes, acts]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function findContainer(id: string): string | undefined {
    if (id in sceneMap) return id;
    return Object.keys(sceneMap).find((key) => sceneMap[key].some((s) => s.id === id));
  }

  function handleDragStart(event: DragStartEvent) {
    isDraggingRef.current = true;
    const scene = scenes.find((s) => s.id === event.active.id);
    setActiveScene(scene ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeContainer = findContainer(String(active.id));
    const overContainer = findContainer(String(over.id));
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    setSceneMap((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.findIndex((s) => s.id === active.id);
      const overIndex = overItems.findIndex((s) => s.id === over.id);
      const item = activeItems[activeIndex];
      if (!item) return prev;

      const newActiveItems = activeItems.filter((s) => s.id !== active.id);
      const insertAt = overIndex >= 0 ? overIndex : overItems.length;
      const newOverItems = [
        ...overItems.slice(0, insertAt),
        item,
        ...overItems.slice(insertAt),
      ];

      return {
        ...prev,
        [activeContainer]: newActiveItems,
        [overContainer]: newOverItems,
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    isDraggingRef.current = false;
    setActiveScene(null);
    const { active, over } = event;
    if (!over) return;

    const container = findContainer(String(active.id));
    if (!container) return;
    const items = sceneMap[container];
    const activeIndex = items.findIndex((s) => s.id === active.id);
    const overIndex = items.findIndex((s) => s.id === over.id);

    let reordered = items;
    if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
      reordered = arrayMove(items, activeIndex, overIndex);
      setSceneMap((prev) => ({ ...prev, [container]: reordered }));
    }

    const finalIndex = reordered.findIndex((s) => s.id === active.id);
    const prevScene = reordered[finalIndex - 1] ?? null;
    const nextScene = reordered[finalIndex + 1] ?? null;
    const actId = container === UNASSIGNED ? null : container;

    reorderScene(storyId, String(active.id), actId, prevScene?.id ?? null, nextScene?.id ?? null);
  }

  const containerOrder = [...acts.map((a) => a.id), UNASSIGNED];

  const hasLaneOptions = availableThreads.length > 0 || availableCharacters.length > 0;

  return (
    <div className="flex h-full flex-col">
      {forcedSceneFilter && (
        <div className="flex items-center gap-2 border-b border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-2">
          <span className="text-xs text-amber-800 dark:text-amber-300">
            Mostrando solo lo que toca este capítulo
          </span>
          {onClearForcedFilter && (
            <button
              onClick={onClearForcedFilter}
              className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
            >
              Quitar filtro
            </button>
          )}
        </div>
      )}

      {!forcedSceneFilter &&
        (availableCharacters.length > 0 || availableThreads.length > 0 || acts.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 dark:border-stone-800 px-4 py-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400 shrink-0">
            Filtrar:
          </span>
          <div className="w-40">
            <Select
              value={filterCharacterId}
              onChange={setFilterCharacterId}
              options={[
                { value: "", label: "Todos los personajes" },
                ...availableCharacters.map((c) => ({ value: c.id, label: c.label })),
              ]}
            />
          </div>
          <div className="w-40">
            <Select
              value={filterThreadId}
              onChange={setFilterThreadId}
              options={[
                { value: "", label: "Todos los hilos" },
                ...availableThreads.map((t) => ({ value: t.id, label: t.label })),
              ]}
            />
          </div>
          <div className="w-40">
            <Select
              value={filterActId}
              onChange={setFilterActId}
              options={[
                { value: "", label: "Todos los actos" },
                ...acts.map((a) => ({ value: a.id, label: a.title })),
              ]}
            />
          </div>
          {hasActiveFilter && (
            <button
              onClick={() => {
                setFilterCharacterId("");
                setFilterThreadId("");
                setFilterActId("");
              }}
              className="text-xs font-medium text-orange-700 dark:text-orange-500 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {!forcedSceneFilter && hasLaneOptions && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-stone-200 dark:border-stone-800 px-4 py-2">
          {availableThreads.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                Hilos:
              </span>
              {availableThreads.map((t) => {
                const isOn = activeThreadIds.has(t.id);
                const colorIndex = availableThreads.findIndex((a) => a.id === t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleThreadLane(t.id)}
                    style={isOn ? { backgroundColor: getLaneColor(colorIndex), borderColor: getLaneColor(colorIndex) } : { borderColor: getLaneColor(colorIndex), color: getLaneColor(colorIndex) }}
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${isOn ? "text-white" : "bg-transparent"}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}
          {availableCharacters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                Personajes:
              </span>
              {availableCharacters.map((c) => {
                const isOn = activeCharacterIds.has(c.id);
                const colorIndex = availableCharacters.findIndex((a) => a.id === c.id) + 4;
                return (
                  <button
                    key={c.id}
                    onClick={() => toggleCharacterLane(c.id)}
                    style={isOn ? { backgroundColor: getLaneColor(colorIndex), borderColor: getLaneColor(colorIndex) } : { borderColor: getLaneColor(colorIndex), color: getLaneColor(colorIndex) }}
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${isOn ? "text-white" : "bg-transparent"}`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex h-full min-h-0 items-stretch gap-0 overflow-x-auto px-4 py-4">
        <BackstoryZone
          storyId={storyId}
          eras={eras}
          events={historyEvents}
          scenes={scenes.map((s) => ({ id: s.id, title: s.title }))}
          onSelectEvent={onSelectEvent}
          onSelectEra={onSelectEra}
        />

        <div className="mx-4 w-px shrink-0 self-stretch bg-stone-400 dark:bg-stone-600" />

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {containerOrder.map((containerId, index) => {
            const act = acts.find((a) => a.id === containerId) ?? null;
            const actIndex = act ? acts.findIndex((a) => a.id === act.id) : -1;
            const canMoveLeft = act ? actIndex > 0 : false;
            const canMoveRight = act ? actIndex >= 0 && actIndex < acts.length - 1 : false;

            const handleMoveLeft = () => {
              if (!act || actIndex <= 0) return;
              const newPrev = acts[actIndex - 2] ?? null;
              const newNext = acts[actIndex - 1];
              reorderAct(storyId, act.id, newPrev?.id ?? null, newNext.id);
            };
            const handleMoveRight = () => {
              if (!act || actIndex < 0 || actIndex >= acts.length - 1) return;
              const newPrev = acts[actIndex + 1];
              const newNext = acts[actIndex + 2] ?? null;
              reorderAct(storyId, act.id, newPrev.id, newNext?.id ?? null);
            };

            return (
              <div key={containerId} className="flex h-full items-stretch">
                {index > 0 && (
                  <div className="mx-4 w-px shrink-0 self-stretch bg-stone-200 dark:bg-stone-800" />
                )}
                <ActGroup
                  containerId={containerId}
                  act={act}
                  storyId={storyId}
                  scenes={sceneMap[containerId] ?? []}
                  onSelectScene={onSelectScene}
                  onSelectAct={onSelectAct}
                  canMoveLeft={canMoveLeft}
                  canMoveRight={canMoveRight}
                  onMoveLeft={handleMoveLeft}
                  onMoveRight={handleMoveRight}
                  threadLanes={threadLanes}
                  characterLanes={characterLanes}
                  isSceneDimmed={isSceneDimmed}
                  isActDimmed={hasAnyActFilter && containerId !== effectiveActFilterId}
                />
              </div>
            );
          })}

          <div className="mx-4 w-px shrink-0 self-stretch bg-stone-200 dark:bg-stone-800" />

          <button
            onClick={() => setIsNewActOpen(true)}
            className="flex h-28 w-44 shrink-0 items-center justify-center self-center rounded-lg border-2 border-dashed border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-400 hover:border-orange-500 hover:text-orange-700 dark:hover:border-orange-600 dark:hover:text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-600 transition-colors"
          >
            + Nuevo acto
          </button>

          <DragOverlay>
            {activeScene ? <SceneCardOverlay scene={activeScene} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      <SidePanel isOpen={isNewActOpen} onClose={() => setIsNewActOpen(false)} title="Nuevo acto">
        <ActForm storyId={storyId} onDone={() => setIsNewActOpen(false)} />
      </SidePanel>
    </div>
  );
}
