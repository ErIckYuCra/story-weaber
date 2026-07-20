"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ThemeForm } from "./ThemeForm";
import { ThemeDetail } from "./ThemeDetail";
import { ThemeBoard } from "./ThemeBoard";
import { deleteTheme } from "@/app/actions/themes";
import { IconX } from "@/components/ui/icons";
import type { Theme } from "@/lib/types";

type ViewMode = "list" | "board";

export function ThemeManager({
  storyId,
  themes,
  externalSelectId,
  onSelectNote,
}: {
  storyId: string;
  themes: Theme[];
  externalSelectId?: string | null;
  onSelectNote: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [deletingTheme, setDeletingTheme] = useState<Theme | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [prevExternalSelectId, setPrevExternalSelectId] = useState(externalSelectId);

  if (externalSelectId && externalSelectId !== prevExternalSelectId) {
    setPrevExternalSelectId(externalSelectId);
    setActiveId(externalSelectId);
    setViewMode("list");
  }

  const activeTheme = themes.find((t) => t.id === activeId) ?? null;

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Temas</h2>
        <div className="flex items-center gap-3">
          {themes.length > 0 && (
            <div className="flex rounded-lg border border-stone-300 dark:border-stone-700 p-0.5">
              <button
                onClick={() => setViewMode("board")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "board"
                    ? "bg-orange-700 text-white"
                    : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                }`}
              >
                Pizarra
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-orange-700 text-white"
                    : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                }`}
              >
                Lista
              </button>
            </div>
          )}
          <button
            onClick={() => setIsNewOpen(true)}
            className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            + Agregar
          </button>
        </div>
      </div>

      {themes.length === 0 ? (
        <p className="text-sm text-stone-400">
          Crea temas para explorarlos a fondo y etiquetar personajes, escenas y notas relacionadas.
        </p>
      ) : viewMode === "board" ? (
        <ThemeBoard storyId={storyId} themes={themes} onSelectNote={onSelectNote} />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {themes.map((theme) => (
              <div
                key={theme.id}
                style={{ backgroundColor: theme.color }}
                className={`group flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white shadow-sm transition-all ${
                  activeId === theme.id
                    ? "ring-2 ring-offset-2 ring-stone-900 dark:ring-offset-stone-950 dark:ring-white"
                    : ""
                }`}
              >
                <button
                  onClick={() => setActiveId((prev) => (prev === theme.id ? null : theme.id))}
                  className="focus-visible:outline-none"
                >
                  {theme.name}
                </button>
                <button
                  onClick={() => setDeletingTheme(theme)}
                  className="opacity-70 hover:opacity-100"
                  aria-label={`Borrar tema ${theme.name}`}
                >
                  <IconX className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {activeTheme && (
            <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-4">
              <ThemeDetail
                storyId={storyId}
                theme={activeTheme}
                otherThemes={themes.filter((t) => t.id !== activeTheme.id)}
                onSelectNote={onSelectNote}
              />
            </div>
          )}
        </>
      )}

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nuevo tema">
        <ThemeForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>

      <ConfirmDialog
        isOpen={!!deletingTheme}
        title="Borrar tema"
        message={`¿Borrar el tema "${deletingTheme?.name}"? Se quitará de todos los personajes, escenas y notas donde esté etiquetado, junto con sus aforismos y relaciones.`}
        onCancel={() => setDeletingTheme(null)}
        onConfirm={() => {
          if (deletingTheme) {
            deleteTheme(storyId, deletingTheme.id);
            if (activeId === deletingTheme.id) setActiveId(null);
          }
          setDeletingTheme(null);
        }}
      />
    </section>
  );
}
