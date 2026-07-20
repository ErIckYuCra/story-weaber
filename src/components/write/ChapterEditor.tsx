"use client";

import { useEffect, useRef, useState } from "react";
import { updateChapter, deleteChapter, toggleChapterScene } from "@/app/actions/chapters";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SidePanel } from "@/components/ui/SidePanel";
import { countWords } from "@/lib/wordcount";
import type { ChapterItem } from "./ChapterList";
import { ChapterHistoryPanel } from "./ChapterHistoryPanel";
import { IconClock, IconPencil, IconCheck, IconTrash } from "@/components/ui/icons";
import { Linkified } from "./EntityLinkedText";

type SaveState = "saved" | "pending" | "saving";

export function ChapterEditor({
  storyId,
  chapter,
  acts,
  scenes,
}: {
  storyId: string;
  chapter: ChapterItem;
  acts: { id: string; title: string }[];
  scenes: { id: string; title: string; actId: string | null }[];
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [title, setTitle] = useState(chapter.title);
  const [content, setContent] = useState(chapter.content);
  const [actId, setActId] = useState(chapter.actId ?? "");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [isEditing, setIsEditing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linkedSceneIds = new Set(chapter.scenes.map((s) => s.sceneId));

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  function scheduleSave(nextTitle: string, nextContent: string, nextActId: string) {
    setSaveState("pending");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSaveState("saving");
      await updateChapter(storyId, chapter.id, nextTitle, nextContent, nextActId || null);
      setSaveState("saved");
    }, 900);
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto px-6 py-6">
      <div className="flex flex-1 flex-col gap-4">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            scheduleSave(e.target.value, content, actId);
          }}
          className="font-serif w-full border-none bg-transparent text-2xl font-semibold text-stone-900 dark:text-stone-50 focus:outline-none"
        />

        <div className="flex items-center gap-3">
          <div className="w-56">
            <Select
              value={actId}
              onChange={(value) => {
                setActId(value);
                scheduleSave(title, content, value);
              }}
              options={[
                { value: "", label: "Sin acto" },
                ...acts.map((a) => ({ value: a.id, label: a.title })),
              ]}
            />
          </div>
          <span className="text-xs text-stone-400">{countWords(content)} palabras</span>
          <span className="text-xs text-stone-400">
            {saveState === "saved" && "Guardado"}
            {saveState === "pending" && "Sin guardar..."}
            {saveState === "saving" && "Guardando..."}
          </span>
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
          >
            <IconClock className="h-3.5 w-3.5" /> Historial
          </button>
          <button
            onClick={() => setIsEditing((v) => !v)}
            className={`flex items-center gap-1 text-xs font-medium transition-colors ${
              isEditing
                ? "text-orange-700 dark:text-orange-500"
                : "text-stone-500 hover:text-orange-700 dark:hover:text-orange-500"
            }`}
          >
            {isEditing ? (
              <>
                <IconCheck className="h-3.5 w-3.5" /> Terminar edición
              </>
            ) : (
              <>
                <IconPencil className="h-3.5 w-3.5" /> Editar
              </>
            )}
          </button>
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="ml-auto flex items-center gap-1 text-xs font-medium text-stone-400 hover:text-red-500 transition-colors"
            aria-label="Borrar capítulo"
            title="Borrar capítulo"
          >
            <IconTrash className="h-3.5 w-3.5" /> Borrar
          </button>
        </div>

        {isEditing ? (
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              scheduleSave(title, e.target.value, actId);
            }}
            placeholder="Escribe aquí..."
            className="min-h-[50vh] flex-1 resize-none border-none bg-transparent text-[16px] leading-loose font-serif text-stone-900 dark:text-stone-100 focus:outline-none"
          />
        ) : (
          <div className="min-h-[50vh] flex-1 whitespace-pre-wrap text-[16px] leading-loose font-serif text-stone-900 dark:text-stone-100">
            {content ? <Linkified text={content} /> : (
              <span className="text-stone-400">Este capítulo aún no tiene texto.</span>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Escenas que desarrolla este capítulo
        </h3>
        {scenes.length === 0 ? (
          <p className="text-sm text-stone-400">Aún no has creado escenas.</p>
        ) : (
          <div className="flex max-h-48 flex-col gap-2 overflow-y-auto rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {scenes.map((s) => (
              <Checkbox
                key={s.id}
                checked={linkedSceneIds.has(s.id)}
                onChange={() =>
                  toggleChapterScene(storyId, chapter.id, s.id, !linkedSceneIds.has(s.id))
                }
                label={s.title}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar capítulo"
        message={`¿Borrar "${chapter.title}"? Podrás recuperarlo desde la papelera.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteChapter(storyId, chapter.id);
          setIsDeleteOpen(false);
        }}
      />

      <SidePanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title="Historial de versiones"
      >
        <ChapterHistoryPanel
          storyId={storyId}
          chapterId={chapter.id}
          isOpen={isHistoryOpen}
          onRestore={(restoredTitle, restoredContent) => {
            setTitle(restoredTitle);
            setContent(restoredContent);
            setIsHistoryOpen(false);
          }}
        />
      </SidePanel>
    </div>
  );
}
