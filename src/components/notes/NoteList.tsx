"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { NoteForm } from "./NoteForm";
import type { NoteItem } from "./NoteDetailPanel";

export function NoteList({
  storyId,
  notes,
  scenes,
  onSelect,
}: {
  storyId: string;
  notes: NoteItem[];
  scenes: { id: string; title: string }[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Notas</h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="text-sm text-stone-400">Aún no hay notas sueltas.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {notes.map((note, index) => (
            <button
              key={note.id}
              onClick={() => onSelect(note.id)}
              style={{ animationDelay: `${Math.min(index, 8) * 30}ms` }}
              className="animate-fade-in-up text-left rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 shadow-sm hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 dark:hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600 transition-all"
            >
              <p className="text-sm font-serif leading-relaxed text-stone-700 dark:text-stone-200 line-clamp-3">
                {note.content}
              </p>
            </button>
          ))}
        </div>
      )}

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nueva nota">
        <NoteForm storyId={storyId} scenes={scenes} onDone={() => setIsNewOpen(false)} />
      </SidePanel>
    </section>
  );
}
