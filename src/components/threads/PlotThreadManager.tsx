"use client";

import { useRef, useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { PlotThreadForm } from "./PlotThreadForm";
import { ThreadNoteRow } from "./ThreadNoteRow";
import { EventThreadNoteRow } from "./EventThreadNoteRow";
import { ThreadOrphanedNotes } from "./ThreadOrphanedNotes";
import { ActTimeline, type ActItem, type SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { EraItem, EventItem } from "@/components/backstory/BackstoryZone";
import { Linkified } from "@/components/write/EntityLinkedText";
import { useHoverPreview, HoverPreviewPortal } from "@/components/ui/HoverPreview";
import { IconPencil } from "@/components/ui/icons";
import type { PlotThreadItem } from "./PlotThreadDetailPanel";

function ThreadCard({
  thread,
  isSelected,
  onSelect,
  onEdit,
}: {
  thread: PlotThreadItem;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverPreview = useHoverPreview();
  const isPreviewOpen = hoverPreview?.activeId === thread.id;

  function handleMouseEnter() {
    if (cardRef.current) hoverPreview?.open(thread.id, cardRef.current.getBoundingClientRect());
  }

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      className={`relative rounded-lg border p-3 shadow-sm transition-colors ${
        isSelected
          ? "border-orange-600 bg-orange-50 dark:bg-orange-950/20"
          : "border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 hover:border-orange-500 hover:shadow-md dark:hover:border-orange-600"
      }`}
    >
      <button onClick={onSelect} className="block w-full text-left">
        <div className="mb-1 flex items-center gap-1.5 pr-6">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              thread.status === "resuelto" ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
            {thread.status}
          </span>
        </div>
        <p className="text-sm font-medium text-stone-900 dark:text-stone-50 truncate pr-6">
          {thread.title}
        </p>
        <p className="text-xs text-stone-400 mt-0.5">
          {thread.scenes.length} escena{thread.scenes.length === 1 ? "" : "s"}
        </p>
      </button>
      <button
        onClick={onEdit}
        className="absolute top-3 right-3 rounded p-0.5 text-stone-400 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
        aria-label={`Editar ${thread.title}`}
        title="Editar hilo"
      >
        <IconPencil className="h-3.5 w-3.5" />
      </button>

      {isPreviewOpen && hoverPreview?.rect && (
        <HoverPreviewPortal rect={hoverPreview.rect} width={300} onClose={hoverPreview.close}>
          <div className="flex flex-col gap-2.5">
            <p className="font-serif leading-relaxed">
              {thread.description ? (
                <Linkified text={thread.description} />
              ) : (
                "Sin descripción todavía."
              )}
            </p>
            <p className="border-t border-stone-100 dark:border-stone-700 pt-2">
              <span className="font-medium text-stone-800 dark:text-stone-100">
                Personajes:{" "}
              </span>
              {thread.characters.length}
            </p>
          </div>
        </HoverPreviewPortal>
      )}
    </div>
  );
}

export function PlotThreadManager({
  storyId,
  threads,
  scenes,
  acts,
  eras,
  historyEvents,
  onSelect,
}: {
  storyId: string;
  threads: PlotThreadItem[];
  scenes: SceneItem[];
  acts: ActItem[];
  eras: EraItem[];
  historyEvents: EventItem[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(threads[0]?.id ?? null);
  const [editingScene, setEditingScene] = useState<SceneItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const activeThread = threads.find((t) => t.id === activeId) ?? null;
  const arcSceneIds = activeThread
    ? activeThread.scenes.map((s) => s.sceneId).filter((id): id is string => id !== null)
    : [];
  const arcEvents = activeThread
    ? historyEvents.filter((e) => e.threads.some((t) => t.plotThreadId === activeThread.id))
    : [];

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Hilos argumentales
        </h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {threads.length === 0 ? (
        <p className="text-sm text-stone-400">
          Registra tramas que siguen abiertas a lo largo de la historia, para no perderlas de vista.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {threads.map((t) => (
            <ThreadCard
              key={t.id}
              thread={t}
              isSelected={activeId === t.id}
              onSelect={() => setActiveId((prev) => (prev === t.id ? null : t.id))}
              onEdit={() => onSelect(t.id)}
            />
          ))}
        </div>
      )}

      {activeThread && (
        <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-3">
            Línea de tiempo: {activeThread.title}
          </h3>
          {arcSceneIds.length === 0 && arcEvents.length === 0 ? (
            <p className="text-sm text-stone-400">
              Este hilo aún no está vinculado a ninguna escena ni evento.
            </p>
          ) : (
            <div className="h-72 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800">
              <ActTimeline
                storyId={storyId}
                acts={acts}
                scenes={scenes}
                eras={eras}
                historyEvents={historyEvents}
                onSelectScene={(id) => setEditingScene(scenes.find((s) => s.id === id) ?? null)}
                onSelectAct={() => {}}
                onSelectEvent={(id) =>
                  setEditingEvent(historyEvents.find((e) => e.id === id) ?? null)
                }
                onSelectEra={() => {}}
                forcedSceneFilter={{
                  sceneIds: arcSceneIds,
                  eventIds: arcEvents.map((e) => e.id),
                }}
                forcedFilterLabel="esta subtrama"
                focusThreadId={activeThread.id}
              />
            </div>
          )}

          <ThreadOrphanedNotes storyId={storyId} plotThreadId={activeThread.id} />
        </div>
      )}

      <SidePanel
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="Nuevo hilo argumental"
      >
        <PlotThreadForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>

      {activeThread && (
        <SidePanel
          isOpen={!!editingScene}
          onClose={() => setEditingScene(null)}
          title="Progreso del hilo"
        >
          {editingScene && (
            <ThreadNoteRow
              storyId={storyId}
              sceneId={editingScene.id}
              sceneTitle={editingScene.title}
              plotThreadId={activeThread.id}
              initialNote={
                editingScene.plotThreads.find((p) => p.plotThreadId === activeThread.id)
                  ?.progressNote ?? ""
              }
              sceneContent={editingScene.content}
            />
          )}
        </SidePanel>
      )}

      {activeThread && (
        <SidePanel
          isOpen={!!editingEvent}
          onClose={() => setEditingEvent(null)}
          title="Progreso del hilo"
        >
          {editingEvent && (
            <EventThreadNoteRow
              storyId={storyId}
              eventId={editingEvent.id}
              eventTitle={editingEvent.title}
              plotThreadId={activeThread.id}
              initialNote={
                editingEvent.threads.find((t) => t.plotThreadId === activeThread.id)?.note ?? ""
              }
              eventDescription={editingEvent.description ?? ""}
            />
          )}
        </SidePanel>
      )}
    </section>
  );
}
