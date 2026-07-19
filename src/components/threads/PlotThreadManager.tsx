"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { PlotThreadForm } from "./PlotThreadForm";
import type { PlotThreadItem } from "./PlotThreadDetailPanel";

export function PlotThreadManager({
  storyId,
  threads,
  onSelect,
}: {
  storyId: string;
  threads: PlotThreadItem[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Hilos argumentales
        </h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {threads.length === 0 ? (
        <p className="text-sm text-stone-400">
          Registra tramas que siguen abiertas a lo largo de la historia, para no perderlas de vista.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {threads.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className="text-left rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 shadow-sm hover:border-orange-500 hover:shadow-md dark:hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600 transition-shadow transition-colors"
            >
              <div className="mb-1 flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    t.status === "resuelto" ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  {t.status}
                </span>
              </div>
              <p className="text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
                {t.title}
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                {t.scenes.length} escena{t.scenes.length === 1 ? "" : "s"}
              </p>
            </button>
          ))}
        </div>
      )}

      <SidePanel
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="Nuevo hilo argumental"
      >
        <PlotThreadForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>
    </section>
  );
}
