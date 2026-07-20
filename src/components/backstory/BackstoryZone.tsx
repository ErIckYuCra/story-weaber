"use client";

import { useEffect, useRef, useState } from "react";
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
import { EraGroup } from "./EraGroup";
import { EventCardOverlay } from "./EventCard";
import { EraForm } from "./EraForm";
import { reorderHistoryEvent } from "@/app/actions/history-events";
import { reorderEra } from "@/app/actions/eras";

export type EventItem = {
  id: string;
  eraId: string | null;
  title: string;
  timeLabel: string | null;
  description: string | null;
  sceneId: string | null;
  position: number;
  characters: {
    characterId: string;
    note: string | null;
    character: { id: string; name: string };
  }[];
  threads: {
    plotThreadId: string;
    note: string | null;
    plotThread: { id: string; title: string };
  }[];
  noteLinks: { note: { id: string; content: string } }[];
};

export type EraItem = {
  id: string;
  title: string;
  description: string | null;
  position: number;
  noteLinks: { note: { id: string; content: string } }[];
};

const UNASSIGNED_ERA = "__unassigned_era__";

function groupEventsByEra(events: EventItem[], eras: EraItem[]) {
  const map: Record<string, EventItem[]> = {};
  for (const era of eras) map[era.id] = [];
  map[UNASSIGNED_ERA] = [];
  for (const event of events) {
    const key = event.eraId ?? UNASSIGNED_ERA;
    if (!map[key]) map[key] = [];
    map[key].push(event);
  }
  for (const key of Object.keys(map)) {
    map[key].sort((a, b) => a.position - b.position);
  }
  return map;
}

export function BackstoryZone({
  storyId,
  eras,
  events,
  scenes,
  onSelectEvent,
  onSelectEra,
  filterActive,
  focusCharacterId,
  focusThreadId,
}: {
  storyId: string;
  eras: EraItem[];
  events: EventItem[];
  scenes: { id: string; title: string }[];
  onSelectEvent: (id: string) => void;
  onSelectEra: (id: string) => void;
  filterActive?: boolean;
  focusCharacterId?: string | null;
  focusThreadId?: string | null;
}) {
  const [eventMap, setEventMap] = useState(() => groupEventsByEra(events, eras));
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [isNewEraOpen, setIsNewEraOpen] = useState(false);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (!isDraggingRef.current) {
      setEventMap(groupEventsByEra(events, eras));
    }
  }, [events, eras]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  if (eras.length === 0 && events.length === 0) {
    return (
      <div className="flex h-full shrink-0 items-center">
        <button
          onClick={() => setIsNewEraOpen(true)}
          className="flex h-28 w-52 shrink-0 items-center justify-center self-center rounded-lg border-2 border-dashed border-amber-300 dark:border-amber-800 text-sm font-medium text-stone-400 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
        >
          + Antecedentes
        </button>
        <SidePanel isOpen={isNewEraOpen} onClose={() => setIsNewEraOpen(false)} title="Nueva era">
          <EraForm storyId={storyId} onDone={() => setIsNewEraOpen(false)} />
        </SidePanel>
      </div>
    );
  }

  function findContainer(id: string): string | undefined {
    if (id in eventMap) return id;
    return Object.keys(eventMap).find((key) => eventMap[key].some((e) => e.id === id));
  }

  function handleDragStart(event: DragStartEvent) {
    isDraggingRef.current = true;
    const found = events.find((e) => e.id === event.active.id);
    setActiveEvent(found ?? null);
  }

  function handleDragOver(dragEvent: DragOverEvent) {
    const { active, over } = dragEvent;
    if (!over) return;
    const activeContainer = findContainer(String(active.id));
    const overContainer = findContainer(String(over.id));
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    setEventMap((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.findIndex((e) => e.id === active.id);
      const overIndex = overItems.findIndex((e) => e.id === over.id);
      const item = activeItems[activeIndex];
      if (!item) return prev;

      const newActiveItems = activeItems.filter((e) => e.id !== active.id);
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

  function handleDragEnd(dragEvent: DragEndEvent) {
    isDraggingRef.current = false;
    setActiveEvent(null);
    const { active, over } = dragEvent;
    if (!over) return;

    const container = findContainer(String(active.id));
    if (!container) return;
    const items = eventMap[container];
    const activeIndex = items.findIndex((e) => e.id === active.id);
    const overIndex = items.findIndex((e) => e.id === over.id);

    let reordered = items;
    if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
      reordered = arrayMove(items, activeIndex, overIndex);
      setEventMap((prev) => ({ ...prev, [container]: reordered }));
    }

    const finalIndex = reordered.findIndex((e) => e.id === active.id);
    const prevEvent = reordered[finalIndex - 1] ?? null;
    const nextEvent = reordered[finalIndex + 1] ?? null;
    const eraId = container === UNASSIGNED_ERA ? null : container;

    reorderHistoryEvent(
      storyId,
      String(active.id),
      eraId,
      prevEvent?.id ?? null,
      nextEvent?.id ?? null,
    );
  }

  const containerOrder = [
    ...eras.map((e) => e.id),
    ...((eventMap[UNASSIGNED_ERA]?.length ?? 0) > 0 ? [UNASSIGNED_ERA] : []),
  ].filter((id) => !filterActive || (eventMap[id]?.length ?? 0) > 0);

  return (
    <>
      <DndContext
        id="backstory-dnd"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {containerOrder.map((containerId, index) => {
          const era = eras.find((e) => e.id === containerId) ?? null;
          const eraIndex = era ? eras.findIndex((e) => e.id === era.id) : -1;
          const canMoveLeft = era ? eraIndex > 0 : false;
          const canMoveRight = era ? eraIndex >= 0 && eraIndex < eras.length - 1 : false;

          const handleMoveLeft = () => {
            if (!era || eraIndex <= 0) return;
            const newPrev = eras[eraIndex - 2] ?? null;
            const newNext = eras[eraIndex - 1];
            reorderEra(storyId, era.id, newPrev?.id ?? null, newNext.id);
          };
          const handleMoveRight = () => {
            if (!era || eraIndex < 0 || eraIndex >= eras.length - 1) return;
            const newPrev = eras[eraIndex + 1];
            const newNext = eras[eraIndex + 2] ?? null;
            reorderEra(storyId, era.id, newPrev.id, newNext?.id ?? null);
          };

          return (
            <div
              key={containerId}
              className={`flex h-full items-stretch ${index > 0 ? "ml-10" : ""}`}
            >
              <EraGroup
                containerId={containerId}
                era={era}
                storyId={storyId}
                events={eventMap[containerId] ?? []}
                scenes={scenes}
                onSelectEvent={onSelectEvent}
                onSelectEra={onSelectEra}
                canMoveLeft={canMoveLeft}
                canMoveRight={canMoveRight}
                onMoveLeft={handleMoveLeft}
                onMoveRight={handleMoveRight}
                focusCharacterId={focusCharacterId}
                focusThreadId={focusThreadId}
              />
            </div>
          );
        })}

        <button
          onClick={() => setIsNewEraOpen(true)}
          className="ml-10 flex h-28 w-44 shrink-0 items-center justify-center self-center rounded-lg border-2 border-dashed border-amber-300 dark:border-amber-800 text-sm font-medium text-stone-400 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
        >
          + Era
        </button>

        <DragOverlay>
          {activeEvent ? <EventCardOverlay event={activeEvent} /> : null}
        </DragOverlay>
      </DndContext>

      <SidePanel isOpen={isNewEraOpen} onClose={() => setIsNewEraOpen(false)} title="Nueva era">
        <EraForm storyId={storyId} onDone={() => setIsNewEraOpen(false)} />
      </SidePanel>
    </>
  );
}
