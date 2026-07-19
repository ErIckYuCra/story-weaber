"use client";

import { useTransition } from "react";
import type { Theme } from "@/lib/types";

export function ThemeToggleList({
  allThemes,
  attachedThemeIds,
  onToggle,
}: {
  allThemes: Theme[];
  attachedThemeIds: string[];
  onToggle: (themeId: string, attach: boolean) => Promise<void> | void;
}) {
  const [isPending, startTransition] = useTransition();
  const attached = new Set(attachedThemeIds);

  if (allThemes.length === 0) {
    return (
      <p className="text-sm text-stone-400">
        Todavía no has creado temas para esta historia.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {allThemes.map((theme) => {
        const isOn = attached.has(theme.id);
        return (
          <button
            key={theme.id}
            disabled={isPending}
            onClick={() => startTransition(() => onToggle(theme.id, !isOn))}
            style={
              isOn
                ? { backgroundColor: theme.color, borderColor: theme.color }
                : { borderColor: theme.color, color: theme.color }
            }
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
              isOn ? "text-white" : "bg-transparent"
            }`}
          >
            {theme.name}
          </button>
        );
      })}
    </div>
  );
}
