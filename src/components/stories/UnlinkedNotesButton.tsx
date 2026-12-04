"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SidePanel } from "@/components/ui/SidePanel";
import { Select } from "@/components/ui/Select";
import { IconBulb, IconTrash } from "@/components/ui/icons";
import { NOTE_CATEGORY_COLORS, NOTE_CATEGORY_OPTIONS, noteCategoryLabel } from "@/lib/noteCategory";
import {
  createStoryFromNote,
  createUnlinkedNote,
  deleteUnlinkedNote,
} from "@/app/actions/global-notes";

export type UnlinkedNote = {
  id: string;
  content: string;
  category: string;
  createdAt: Date;
};

export function UnlinkedNotesButton({ notes }: { notes: UnlinkedNote[] }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("idea");
  const [creatingStoryFor, setCreatingStoryFor] = useState<string | null>(null);

  function handleAdd() {
    const trimmed = content.trim();
    if (!trimmed) return;
    setContent("");
    startTransition(async () => {
      await createUnlinkedNote(trimmed, category);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteUnlinkedNote(id);
      router.refresh();
    });
  }

  function handleCreateStory(id: string) {
    setCreatingStoryFor(id);
    startTransition(async () => {
      const result = await createStoryFromNote(id);
      setCreatingStoryFor(null);
      if (result) router.push(`/stories/${result.storyId}`);
    });
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      >
        <IconBulb className="h-4 w-4" /> Notas sin historia
        {notes.length > 0 && (
          <span className="rounded-full bg-orange-700 px-1.5 py-0.5 text-[11px] font-semibold text-white">
            {notes.length}
          </span>
        )}
      </button>

      <SidePanel isOpen={isOpen} onClose={() => setIsOpen(false)} title="Notas sin historia">
        <div className="flex flex-col gap-6">
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Ideas sueltas que aún no pertenecen a ninguna historia. Cuando una madure, conviértela en
            una historia nueva.
          </p>

          <div className="flex flex-col gap-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
              placeholder="Anota una idea..."
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Select value={category} onChange={setCategory} options={[...NOTE_CATEGORY_OPTIONS]} />
              </div>
              <button
                onClick={handleAdd}
                disabled={!content.trim() || isPending}
                className="shrink-0 rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                Agregar
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {notes.length === 0 ? (
              <p className="text-sm text-stone-400">No tienes notas sueltas.</p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-lg border border-stone-200 dark:border-stone-800 p-3"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
                      style={{ backgroundColor: NOTE_CATEGORY_COLORS[note.category] ?? "#a1a1aa" }}
                    >
                      {noteCategoryLabel(note.category)}
                    </span>
                    <button
                      onClick={() => handleDelete(note.id)}
                      disabled={isPending}
                      className="text-stone-400 hover:text-red-500 transition-colors disabled:opacity-50"
                      aria-label="Borrar nota"
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mb-2 text-sm font-serif leading-relaxed text-stone-700 dark:text-stone-200 whitespace-pre-wrap">
                    {note.content}
                  </p>
                  <button
                    onClick={() => handleCreateStory(note.id)}
                    disabled={isPending}
                    className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline disabled:opacity-50"
                  >
                    {creatingStoryFor === note.id ? "Creando historia…" : "Crear historia desde esta nota →"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </SidePanel>
    </>
  );
}
