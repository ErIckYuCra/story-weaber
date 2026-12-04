"use client";

import { ThreadNoteRow } from "./ThreadNoteRow";

type ThreadScene = {
  id: string;
  title: string;
  progressNote: string;
};

export function ThreadTimeline({
  storyId,
  plotThreadId,
  scenes,
}: {
  storyId: string;
  plotThreadId: string;
  scenes: ThreadScene[];
}) {
  if (scenes.length === 0) {
    return (
      <p className="text-sm text-stone-400">
        Este hilo todavía no está vinculado a ninguna escena.
      </p>
    );
  }

  return (
    <div className="flex flex-col">
      {scenes.map((scene, index) => (
        <div key={scene.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-amber-500 bg-stone-50 dark:bg-stone-950" />
            {index < scenes.length - 1 && (
              <span className="my-1 w-px flex-1 bg-stone-300 dark:bg-stone-700" />
            )}
          </div>
          <div className="flex-1 pb-4">
            <ThreadNoteRow
              storyId={storyId}
              sceneId={scene.id}
              sceneTitle={scene.title}
              plotThreadId={plotThreadId}
              initialNote={scene.progressNote}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
