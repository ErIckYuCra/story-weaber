"use client";

import { ArcNoteRow } from "./ArcNoteRow";

type ArcScene = {
  id: string;
  title: string;
  arcNote: string;
};

export function CharacterTimeline({
  storyId,
  characterId,
  scenes,
}: {
  storyId: string;
  characterId: string;
  scenes: ArcScene[];
}) {
  return (
    <div className="flex flex-col">
      {scenes.map((scene, index) => (
        <div key={scene.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-orange-600 bg-stone-50 dark:bg-stone-950" />
            {index < scenes.length - 1 && (
              <span className="my-1 w-px flex-1 bg-stone-300 dark:bg-stone-700" />
            )}
          </div>
          <div className="flex-1 pb-4">
            <ArcNoteRow
              storyId={storyId}
              sceneId={scene.id}
              sceneTitle={scene.title}
              characterId={characterId}
              initialNote={scene.arcNote}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
