"use client";

import { useState } from "react";
import { createThemeRelationship, deleteThemeRelationship } from "@/app/actions/themes";
import { Select } from "@/components/ui/Select";
import { THEME_RELATION_LABELS, themeRelationHint } from "@/lib/themeRelationLabels";
import type { Theme } from "@/lib/types";

export function ThemeRelationships({
  storyId,
  theme,
  otherThemes,
}: {
  storyId: string;
  theme: Theme;
  otherThemes: Theme[];
}) {
  const [otherThemeId, setOtherThemeId] = useState(otherThemes[0]?.id ?? "");
  const [label, setLabel] = useState<string>(THEME_RELATION_LABELS[0].value);

  const related = [
    ...theme.relationshipsA.map((r) => ({ id: r.id, label: r.label, otherName: r.themeB.name })),
    ...theme.relationshipsB.map((r) => ({
      id: r.id,
      label: r.label,
      otherName: r.themeA.name,
    })),
  ];

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Relación con otros temas
      </h3>

      {related.length > 0 && (
        <div className="mb-3 flex flex-col gap-2">
          {related.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2 text-sm"
            >
              <span className="text-stone-700 dark:text-stone-200">
                {r.label} <span className="font-medium">{r.otherName}</span>
              </span>
              <button
                onClick={() => deleteThemeRelationship(storyId, r.id)}
                className="shrink-0 text-xs text-stone-400 hover:text-red-500 transition-colors"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>
      )}

      {otherThemes.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={label}
              onChange={setLabel}
              options={THEME_RELATION_LABELS.map((l) => ({ value: l.value, label: l.value }))}
            />
            <Select
              value={otherThemeId}
              onChange={setOtherThemeId}
              options={otherThemes.map((t) => ({ value: t.id, label: t.name }))}
            />
            <button
              onClick={() => createThemeRelationship(storyId, theme.id, otherThemeId, label)}
              className="rounded-lg bg-orange-700 px-3 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors"
            >
              + Vincular
            </button>
          </div>
          {themeRelationHint(label) && (
            <p className="text-xs text-stone-400">{themeRelationHint(label)}</p>
          )}
        </div>
      ) : (
        <p className="text-sm text-stone-400">Crea otro tema para poder relacionarlos.</p>
      )}
    </div>
  );
}
