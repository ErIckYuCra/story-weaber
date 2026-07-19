"use client";

import { useRef, useState, useTransition } from "react";
import { updateScratchpad } from "@/app/actions/scratchpad";

export function Scratchpad({
  storyId,
  initialContent,
}: {
  storyId: string;
  initialContent: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();
  const dragRangeRef = useRef<{ start: number; end: number } | null>(null);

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
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg hover:bg-amber-500 active:scale-95 transition-all"
        aria-label="Bloc de notas rápido"
        title="Bloc de notas rápido"
      >
        📝
      </button>

      {isOpen && (
        <div className="animate-scale-in fixed bottom-20 right-5 z-40 flex w-80 flex-col gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              Bloc de notas rápido
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-lg leading-none text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
          <p className="text-xs text-stone-400">
            Escribe cualquier idea. Selecciona un fragmento y arrástralo sobre una escena,
            personaje, acto o evento para moverlo ahí.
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
          <button
            onClick={handleSave}
            disabled={isPending}
            className="self-end text-xs font-medium text-amber-700 dark:text-amber-500 hover:underline disabled:opacity-50"
          >
            {isPending ? "Guardando..." : "Guardar"}
          </button>
        </div>
      )}
    </>
  );
}
