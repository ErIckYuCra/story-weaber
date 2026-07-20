"use client";

import { useEffect, useRef, useState } from "react";
import { ChapterList, type ChapterItem } from "./ChapterList";
import { ChapterEditor } from "./ChapterEditor";
import { ActTimeline, type ActItem, type SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { EraItem, EventItem } from "@/components/backstory/BackstoryZone";

const DEFAULT_TIMELINE_HEIGHT = 420;
const MIN_TIMELINE_HEIGHT = 180;
const MAX_TIMELINE_HEIGHT = 720;

function clampHeight(value: number): number {
  return Math.min(MAX_TIMELINE_HEIGHT, Math.max(MIN_TIMELINE_HEIGHT, value));
}

export function WriteMode({
  storyId,
  storyTitle,
  chapters,
  acts,
  scenes,
  eras,
  historyEvents,
  externalSelectId,
  onSelectScene,
  onSelectAct,
  onSelectEvent,
  onSelectEra,
}: {
  storyId: string;
  storyTitle: string;
  chapters: ChapterItem[];
  acts: ActItem[];
  scenes: SceneItem[];
  eras: EraItem[];
  historyEvents: EventItem[];
  externalSelectId?: string | null;
  onSelectScene: (id: string) => void;
  onSelectAct: (id: string) => void;
  onSelectEvent: (id: string) => void;
  onSelectEra: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(chapters[0]?.id ?? null);
  const [isFilterCleared, setIsFilterCleared] = useState(false);
  const [prevSelectedId, setPrevSelectedId] = useState(selectedId);
  const [timelineHeight, setTimelineHeight] = useState(DEFAULT_TIMELINE_HEIGHT);
  const containerRef = useRef<HTMLDivElement>(null);
  const isResizingRef = useRef(false);
  const [prevExternalSelectId, setPrevExternalSelectId] = useState(externalSelectId);

  if (externalSelectId && externalSelectId !== prevExternalSelectId) {
    setPrevExternalSelectId(externalSelectId);
    setSelectedId(externalSelectId);
  }

  if (selectedId !== prevSelectedId) {
    setPrevSelectedId(selectedId);
    setIsFilterCleared(false);
  }

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!isResizingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setTimelineHeight(clampHeight(rect.bottom - e.clientY));
    }
    function handleMouseUp() {
      if (!isResizingRef.current) return;
      isResizingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  function handleResizeStart() {
    isResizingRef.current = true;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  }

  const selectedChapter = chapters.find((c) => c.id === selectedId) ?? null;

  const chapterSceneIds = selectedChapter
    ? [
        ...new Set([
          ...(selectedChapter.actId
            ? scenes.filter((s) => s.actId === selectedChapter.actId).map((s) => s.id)
            : []),
          ...selectedChapter.scenes.map((s) => s.sceneId),
        ]),
      ]
    : [];

  const forcedSceneFilter =
    selectedChapter && !isFilterCleared
      ? { sceneIds: chapterSceneIds, eventIds: [] }
      : null;

  return (
    <div ref={containerRef} className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1">
        <ChapterList
          storyId={storyId}
          storyTitle={storyTitle}
          chapters={chapters}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <div className="min-w-0 flex-1">
          {selectedChapter ? (
            <ChapterEditor
              key={selectedChapter.id}
              storyId={storyId}
              chapter={selectedChapter}
              acts={acts.map((a) => ({ id: a.id, title: a.title }))}
              scenes={scenes.map((s) => ({ id: s.id, title: s.title, actId: s.actId }))}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-stone-400">
              Crea un capítulo para empezar a escribir.
            </div>
          )}
        </div>
      </div>

      <div
        onMouseDown={handleResizeStart}
        className="group flex h-2.5 shrink-0 cursor-row-resize items-center justify-center"
        title="Arrastra para cambiar el tamaño de la línea de tiempo"
      >
        <div className="h-1 w-full bg-stone-300 dark:bg-stone-700 transition-colors group-hover:bg-orange-500" />
      </div>

      <div className="shrink-0 overflow-hidden" style={{ height: timelineHeight }}>
        <ActTimeline
          storyId={storyId}
          acts={acts}
          scenes={scenes}
          eras={eras}
          historyEvents={historyEvents}
          onSelectScene={onSelectScene}
          onSelectAct={onSelectAct}
          onSelectEvent={onSelectEvent}
          onSelectEra={onSelectEra}
          forcedSceneFilter={forcedSceneFilter}
          onClearForcedFilter={() => setIsFilterCleared(true)}
          onReapplyForcedFilter={
            selectedChapter && isFilterCleared ? () => setIsFilterCleared(false) : undefined
          }
        />
      </div>
    </div>
  );
}
