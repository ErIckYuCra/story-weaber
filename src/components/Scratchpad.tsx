"use client";

import { useRef, useState, useTransition } from "react";
import { updateScratchpad } from "@/app/actions/scratchpad";
import { createQuickNote } from "@/app/actions/notes";
import { getAllStoriesForPicker } from "@/app/actions/stories";
import { StoryPicker } from "@/components/ui/StoryPicker";
import { IconNote, IconX, IconCheck } from "@/components/ui/icons";

export function Scratchpad({
  storyId,
  storyTitle,
  initialContent,
}: {
  storyId: string;
  storyTitle: string;
  initialContent: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();
  const dragRangeRef = useRef<{ start: number; end: number } | null>(null);

  const [isSavingNoteOpen, setIsSavingNoteOpen] = useState(false);
  const [stories, setStories] = useState<{ id: string; title: string }[] | null>(null);
  const [targetStoryId, setTargetStoryId] = useState(storyId);
  const [noteSaveState, setNoteSaveState] = useState<"idle" | "saving" | "saved">("idle");

  function openSaveNote() {
    setIsSavingNoteOpen(true);
    setNoteSaveState("idle");
    if (!stories) {
      getAllStoriesForPicker().then(setStories);
    }
  }

  async function handleSaveAsNote() {
    if (!content.trim()) return;
    setNoteSaveState("saving");
    await createQuickNote(targetStoryId, content);
    setNoteSaveState("saved");
    setTimeout(() => {
      setIsSavingNoteOpen(false);
      setNoteSaveState("idle");
    }, 1200);
  }

  function handleDragStart(e: React.DragEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    dragRangeRef.current = { start: el.selectionStart, end: el.selectionEnd };
  }

  function handleDragEnd(e: React.DragEvent<HTMLTextAreaElement>) {
    const range = dragRangeRef.current;
    dragRangeRef.current = null;
    if (!range || range.start === range.end) return;
    if (e.dataTransfer.dropEffect !== "move") return;

    const next = content.slice(0, range.start) + content.slice(range.end);
    setContent(next);
    startTransition(() => updateScratchpad(storyId, next));
  }

  function handleSave() {
    startTransition(() => updateScratchpad(storyId, content));
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg hover:bg-amber-500 active:scale-95 transition-all"
        aria-label="Bloc de notas rápido"
        title="Bloc de notas rápido"
      >
        <IconNote className="h-6 w-6" />
      </button>

      {isOpen && (
        <div className="animate-scale-in absolute bottom-full right-0 z-40 mb-2 flex w-80 flex-col gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              Bloc de notas rápido
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="Cerrar"
            >
              <IconX className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-stone-400">
            Escribe cualquier idea. Selecciona un fragmento y arrástralo sobre una tarjeta de
            escena, personaje, evento, o sobre el encabezado de un acto o era, para agregarlo ahí
            (a la descripción, notas del acto/era, o contenido, según el caso).
          </p>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleSave}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            rows={10}
            placeholder="Ideas sueltas, diálogos, lo que sea..."
            className="w-full resize-none rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <div className="flex items-center justify-between">
            <button
              onClick={openSaveNote}
              className="text-xs font-medium text-stone-500 hover:text-amber-700 dark:hover:text-amber-500 transition-colors"
            >
              Guardar como nota...
            </button>
            <button
              onClick={handleSave}
              disabled={isPending}
              className="text-xs font-medium text-amber-700 dark:text-amber-500 hover:underline disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Guardar"}
            </button>
          </div>

          {isSavingNoteOpen && (
            <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                Guardar este contenido como una nota en:
              </p>
              <StoryPicker
                stories={stories ?? [{ id: storyId, title: storyTitle }]}
                value={targetStoryId}
                onChange={setTargetStoryId}
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setIsSavingNoteOpen(false)}
                  className="text-xs text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveAsNote}
                  disabled={noteSaveState !== "idle" || !content.trim()}
                  className="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 transition-colors disabled:opacity-50"
                >
                  {noteSaveState === "saved" ? (
                    <>
                      <IconCheck className="h-3.5 w-3.5" /> Guardada
                    </>
                  ) : noteSaveState === "saving" ? (
                    "Guardando..."
                  ) : (
                    "Guardar nota"
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
