"use client";

import { useState } from "react";
import { ChapterList, type ChapterItem } from "./ChapterList";
import { ChapterEditor } from "./ChapterEditor";
import { ActTimeline, type ActItem, type SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { EraItem, EventItem } from "@/components/backstory/BackstoryZone";

export function WriteMode({
  storyId,
  storyTitle,
  chapters,
  acts,
  scenes,
  eras,
  historyEvents,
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
  onSelectScene: (id: string) => void;
  onSelectAct: (id: string) => void;
  onSelectEvent: (id: string) => void;
  onSelectEra: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(chapters[0]?.id ?? null);
  const [isFilterCleared, setIsFilterCleared] = useState(false);
  const [prevSelectedId, setPrevSelectedId] = useState(selectedId);

  if (selectedId !== prevSelectedId) {
    setPrevSelectedId(selectedId);
    setIsFilterCleared(false);
  }

  const selectedChapter = chapters.find((c) => c.id === selectedId) ?? null;

  const forcedSceneFilter =
    selectedChapter && !isFilterCleared
      ? { actId: selectedChapter.actId, sceneIds: selectedChapter.scenes.map((s) => s.sceneId) }
      : null;

  return (
    <div className="flex h-full flex-col">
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

      <div className="h-72 shrink-0 border-t-2 border-stone-300 dark:border-stone-700">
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
        />
      </div>
    </div>
  );
}
