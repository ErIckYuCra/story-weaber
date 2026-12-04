"use client";

import { useState, useTransition } from "react";
import { addEntityAlias, removeEntityAlias } from "@/app/actions/entity-links";
import { IconX } from "@/components/ui/icons";

export function AliasManager({
  storyId,
  entityType,
  entityId,
  aliases,
}: {
  storyId: string;
  entityType: "character" | "world";
  entityId: string;
  aliases: string[];
}) {
  const [draft, setDraft] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    startTransition(() => addEntityAlias(storyId, entityType, entityId, trimmed));
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
        Otros nombres / alias
      </label>
      <p className="text-xs text-stone-400">
        Cualquiera de estos textos también se convertirá en hipervínculo hacia esta entrada al
        escribirlo en otro lugar.
      </p>
      {aliases.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {aliases.map((alias) => (
            <span
              key={alias}
              className="flex items-center gap-1 rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-1 text-xs text-stone-600 dark:text-stone-300"
            >
              {alias}
              <button
                type="button"
                onClick={() =>
                  startTransition(() => removeEntityAlias(storyId, entityType, entityId, alias))
                }
                disabled={isPending}
                className="text-stone-400 hover:text-red-600 dark:hover:text-red-500 disabled:opacity-50"
                aria-label={`Quitar alias ${alias}`}
              >
                <IconX className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Agregar otro nombre..."
          className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={isPending || !draft.trim()}
          className="rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-50 transition-colors"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}
