"use client";

import { useEffect, useState } from "react";
import { getChapterVersions, restoreChapterVersion } from "@/app/actions/chapters";

type Version = { id: string; title: string; content: string; createdAt: Date };

export function ChapterHistoryPanel({
  storyId,
  chapterId,
  isOpen,
  onRestore,
}: {
  storyId: string;
  chapterId: string;
  isOpen: boolean;
  onRestore: (title: string, content: string) => void;
}) {
  const [versions, setVersions] = useState<Version[] | null>(null);

  useEffect(() => {
    if (isOpen) {
      getChapterVersions(chapterId).then(setVersions);
    }
  }, [isOpen, chapterId]);

  if (versions === null) {
    return <p className="text-sm text-stone-400">Cargando historial…</p>;
  }

  if (versions.length === 0) {
    return (
      <p className="text-sm text-stone-400">
        Todavía no hay versiones guardadas de este capítulo. Se crea una automáticamente cada
        pocos minutos mientras escribes.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {versions.map((v) => (
        <div
          key={v.id}
          className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-serif text-stone-700 dark:text-stone-200">
              {v.title}
            </p>
            <p className="text-[11px] text-stone-400">
              {new Date(v.createdAt).toLocaleString("es")}
            </p>
          </div>
          <button
            onClick={async () => {
              await restoreChapterVersion(storyId, chapterId, v.id);
              onRestore(v.title, v.content);
            }}
            className="shrink-0 text-xs font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            Restaurar
          </button>
        </div>
      ))}
    </div>
  );
}
