"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { WorldForm } from "./WorldForm";
import type { WorldEntryItem } from "./WorldDetailPanel";

export function WorldList({
  storyId,
  entries,
  onSelect,
}: {
  storyId: string;
  entries: WorldEntryItem[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Worldbuilding
        </h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-stone-400">
          Aún no hay lugares, reglas o historia del mundo registrados.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {entries.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onSelect(entry.id)}
              className="text-left rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-3 shadow-sm hover:border-orange-500 hover:shadow-md dark:hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600 transition-shadow transition-colors"
            >
              <span className="inline-block rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[11px] font-medium text-stone-500 dark:text-stone-400 mb-1.5">
                {entry.category}
              </span>
              <p className="text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
                {entry.title}
              </p>
            </button>
          ))}
        </div>
      )}

      <SidePanel
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="Nueva entrada de mundo"
      >
        <WorldForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>
    </section>
  );
}
