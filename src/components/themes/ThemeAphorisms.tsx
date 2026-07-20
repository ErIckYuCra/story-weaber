"use client";

import { useState, useTransition } from "react";
import { createAphorism, deleteAphorism } from "@/app/actions/themes";
import { Linkified } from "@/components/write/EntityLinkedText";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";

export function ThemeAphorisms({
  storyId,
  themeId,
  aphorisms,
}: {
  storyId: string;
  themeId: string;
  aphorisms: { id: string; content: string }[];
}) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    if (!content.trim()) return;
    startTransition(() => createAphorism(storyId, themeId, content));
    setContent("");
  }

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Aforismos
      </h3>
      <p className="text-xs text-stone-400 mb-2">
        Ideas sueltas que se te ocurran al pensar este tema — no necesitan encajar en ninguna
        escena todavía.
      </p>

      {aphorisms.length > 0 && (
        <div className="flex flex-col gap-2 mb-3">
          {aphorisms.map((a) => (
            <div
              key={a.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3"
            >
              <p className="font-serif text-sm leading-relaxed text-stone-700 dark:text-stone-200">
                <Linkified text={a.content} />
              </p>
              <button
                onClick={() => deleteAphorism(storyId, a.id)}
                className="shrink-0 text-xs text-stone-400 hover:text-red-500 transition-colors"
              >
                Borrar
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <LinkableTextarea
          value={content}
          onChange={setContent}
          rows={2}
          placeholder="Ej. Toda lealtad tiene un precio que aún no conoce quien la jura."
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
        <button
          onClick={handleAdd}
          disabled={isPending || !content.trim()}
          className="self-start rounded-lg bg-orange-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600 transition-colors disabled:opacity-50"
        >
          + Agregar aforismo
        </button>
      </div>
    </div>
  );
}
