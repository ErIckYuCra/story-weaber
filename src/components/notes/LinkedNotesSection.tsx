"use client";

export function LinkedNotesSection({
  notes,
  onSelectNote,
}: {
  notes: { id: string; content: string }[];
  onSelectNote: (id: string) => void;
}) {
  if (notes.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Notas vinculadas
      </h3>
      <div className="flex flex-col gap-2">
        {notes.map((note) => (
          <button
            key={note.id}
            onClick={() => onSelectNote(note.id)}
            className="line-clamp-3 text-left rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-2.5 text-sm font-serif leading-relaxed text-stone-700 dark:text-stone-200 hover:border-orange-500 dark:hover:border-orange-600 transition-colors"
          >
            {note.content}
          </button>
        ))}
      </div>
    </div>
  );
}
