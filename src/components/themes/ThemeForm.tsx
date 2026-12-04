"use client";

import { useState } from "react";
import { createTheme } from "@/app/actions/themes";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

const PRESET_COLORS = [
  "#6366f1",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ec4899",
  "#8b5cf6",
];

export function ThemeForm({ storyId, onDone }: { storyId: string; onDone?: () => void }) {
  const [color, setColor] = useState(PRESET_COLORS[0]);

  return (
    <form
      action={createTheme}
      onSubmit={() => onDone?.()}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="storyId" value={storyId} />
      <input type="hidden" name="color" value={color} />
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Nombre del tema
        </label>
        <input
          name="name"
          required
          autoFocus
          placeholder="Ej. Traición"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Color</label>
        <div className="flex gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-7 w-7 rounded-full border-2 ${
                color === c ? "border-stone-900 dark:border-white" : "border-transparent"
              }`}
              aria-label={`Elegir color ${c}`}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          ¿De qué trata este tema? (su pregunta central)
        </label>
        <LinkableTextarea
          name="description"
          defaultValue=""
          rows={5}
          placeholder="Ej. ¿Hasta dónde llega la lealtad cuando contradice la propia supervivencia?"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          ¿Cómo lo resuelve (o responde) la novela?
        </label>
        <LinkableTextarea
          name="resolution"
          defaultValue=""
          rows={5}
          placeholder="Puede quedar abierto — anota tu postura actual, cambiará mientras escribes."
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <p className="text-xs text-stone-400">
        Los aforismos y las relaciones con otros temas se agregan después, abriendo el tema ya creado.
      </p>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Crear tema
      </button>
    </form>
  );
}
