"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { createChapter, moveChapter } from "@/app/actions/chapters";
import { IconDownload, IconChevronDown } from "@/components/ui/icons";

export type ChapterItem = {
  id: string;
  title: string;
  content: string;
  actId: string | null;
  position: number;
  scenes: { sceneId: string }[];
};

function exportNovel(storyTitle: string, chapters: ChapterItem[]) {
  const sorted = [...chapters].sort((a, b) => a.position - b.position);
  const text = sorted
    .map((c) => `${c.title}\n\n${c.content}`)
    .join("\n\n\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${storyTitle || "novela"}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ChapterList({
  storyId,
  storyTitle,
  chapters,
  selectedId,
  onSelect,
}: {
  storyId: string;
  storyTitle: string;
  chapters: ChapterItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const sorted = [...chapters].sort((a, b) => a.position - b.position);

  return (
    <div className="flex h-full w-56 shrink-0 flex-col border-r border-stone-200 dark:border-stone-800">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-stone-200 dark:border-stone-800">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Capítulos
        </h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Nuevo
        </button>
      </div>

      {chapters.length > 0 && (
        <button
          onClick={() => exportNovel(storyTitle, chapters)}
          className="flex items-center gap-1.5 border-b border-stone-200 dark:border-stone-800 px-3 py-2 text-left text-xs font-medium text-stone-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
        >
          <IconDownload className="h-3.5 w-3.5" /> Exportar novela
        </button>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        {sorted.length === 0 ? (
          <p className="p-2 text-sm text-stone-400">Aún no hay capítulos.</p>
        ) : (
          <div className="flex flex-col gap-1">
            {sorted.map((chapter, index) => (
              <div
                key={chapter.id}
                className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                  selectedId === chapter.id
                    ? "bg-orange-700 text-white"
                    : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <button
                  onClick={() => onSelect(chapter.id)}
                  className="min-w-0 flex-1 truncate text-left font-serif"
                >
                  {chapter.title}
                </button>
                <div className="hidden shrink-0 items-center group-hover:flex">
                  <button
                    onClick={() => moveChapter(storyId, chapter.id, "up")}
                    disabled={index === 0}
                    className={`p-0.5 disabled:opacity-25 ${
                      selectedId === chapter.id
                        ? "text-white/80 hover:text-white"
                        : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    }`}
                    aria-label="Mover arriba"
                  >
                    <IconChevronDown className="h-4 w-4 rotate-180" />
                  </button>
                  <button
                    onClick={() => moveChapter(storyId, chapter.id, "down")}
                    disabled={index === sorted.length - 1}
                    className={`p-0.5 disabled:opacity-25 ${
                      selectedId === chapter.id
                        ? "text-white/80 hover:text-white"
                        : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    }`}
                    aria-label="Mover abajo"
                  >
                    <IconChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nuevo capítulo">
        <form
          action={createChapter}
          onSubmit={() => setIsNewOpen(false)}
          className="flex flex-col gap-4"
        >
          <input type="hidden" name="storyId" value={storyId} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Título del capítulo
            </label>
            <input
              name="title"
              required
              autoFocus
              placeholder="Ej. Capítulo 1"
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
          >
            Crear capítulo
          </button>
        </form>
      </SidePanel>
    </div>
  );
}
