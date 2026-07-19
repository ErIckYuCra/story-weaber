"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ThemeForm } from "./ThemeForm";
import { deleteTheme } from "@/app/actions/themes";
import type { Theme } from "@/lib/types";

export function ThemeManager({ storyId, themes }: { storyId: string; themes: Theme[] }) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [deletingTheme, setDeletingTheme] = useState<Theme | null>(null);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Temas</h2>
        <button
          onClick={() => setIsNewOpen(true)}
          className="text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
        >
          + Agregar
        </button>
      </div>

      {themes.length === 0 ? (
        <p className="text-sm text-stone-400">
          Crea temas para etiquetar personajes, escenas y notas relacionadas.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {themes.map((theme) => (
            <div
              key={theme.id}
              style={{ backgroundColor: theme.color }}
              className="group flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white shadow-sm"
            >
              {theme.name}
              <button
                onClick={() => setDeletingTheme(theme)}
                className="opacity-70 hover:opacity-100 leading-none"
                aria-label={`Borrar tema ${theme.name}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nuevo tema">
        <ThemeForm storyId={storyId} onDone={() => setIsNewOpen(false)} />
      </SidePanel>

      <ConfirmDialog
        isOpen={!!deletingTheme}
        title="Borrar tema"
        message={`¿Borrar el tema "${deletingTheme?.name}"? Se quitará de todos los personajes, escenas y notas donde esté etiquetado.`}
        onCancel={() => setDeletingTheme(null)}
        onConfirm={() => {
          if (deletingTheme) deleteTheme(storyId, deletingTheme.id);
          setDeletingTheme(null);
        }}
      />
    </section>
  );
}
