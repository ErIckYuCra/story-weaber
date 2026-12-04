"use client";

import { useMemo, useState } from "react";

type ResultType = "character" | "scene" | "note" | "world" | "thread" | "history" | "chapter" | "theme";

type SearchResult = {
  id: string;
  type: ResultType;
  title: string;
  subtitle: string;
};

const TYPE_LABELS: Record<ResultType, string> = {
  character: "Personaje",
  scene: "Escena",
  note: "Nota",
  world: "Mundo",
  thread: "Hilo",
  history: "Antecedente",
  chapter: "Capítulo",
  theme: "Tema",
};

export function GlobalSearch({
  characters,
  scenes,
  notes,
  worldEntries,
  plotThreads,
  historyEvents,
  chapters,
  themes,
  onNavigate,
}: {
  characters: { id: string; name: string }[];
  scenes: { id: string; title: string; content: string }[];
  notes: { id: string; content: string }[];
  worldEntries: { id: string; title: string }[];
  plotThreads: { id: string; title: string }[];
  historyEvents: { id: string; title: string }[];
  chapters: { id: string; title: string; content: string }[];
  themes: { id: string; name: string; description: string | null }[];
  onNavigate: (type: ResultType, id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: SearchResult[] = [];

    for (const c of characters) {
      if (c.name.toLowerCase().includes(q)) {
        out.push({ id: c.id, type: "character", title: c.name, subtitle: TYPE_LABELS.character });
      }
    }
    for (const s of scenes) {
      if (s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)) {
        out.push({ id: s.id, type: "scene", title: s.title, subtitle: TYPE_LABELS.scene });
      }
    }
    for (const n of notes) {
      if (n.content.toLowerCase().includes(q)) {
        out.push({
          id: n.id,
          type: "note",
          title: n.content.length > 60 ? `${n.content.slice(0, 60)}…` : n.content,
          subtitle: TYPE_LABELS.note,
        });
      }
    }
    for (const w of worldEntries) {
      if (w.title.toLowerCase().includes(q)) {
        out.push({ id: w.id, type: "world", title: w.title, subtitle: TYPE_LABELS.world });
      }
    }
    for (const t of plotThreads) {
      if (t.title.toLowerCase().includes(q)) {
        out.push({ id: t.id, type: "thread", title: t.title, subtitle: TYPE_LABELS.thread });
      }
    }
    for (const h of historyEvents) {
      if (h.title.toLowerCase().includes(q)) {
        out.push({ id: h.id, type: "history", title: h.title, subtitle: TYPE_LABELS.history });
      }
    }
    for (const ch of chapters) {
      if (ch.title.toLowerCase().includes(q) || ch.content.toLowerCase().includes(q)) {
        out.push({ id: ch.id, type: "chapter", title: ch.title, subtitle: TYPE_LABELS.chapter });
      }
    }
    for (const th of themes) {
      if (th.name.toLowerCase().includes(q) || (th.description ?? "").toLowerCase().includes(q)) {
        out.push({ id: th.id, type: "theme", title: th.name, subtitle: TYPE_LABELS.theme });
      }
    }
    return out.slice(0, 8);
  }, [query, characters, scenes, notes, worldEntries, plotThreads, historyEvents, chapters, themes]);

  return (
    <div className="relative w-full max-w-xs">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 150)}
        placeholder="Buscar en toda la historia..."
        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
      {isFocused && query.trim() && (
        <div className="absolute right-0 z-50 mt-1 max-h-72 w-72 overflow-y-auto rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-lg">
          {results.length === 0 ? (
            <p className="px-3 py-2 text-sm text-stone-400">Sin resultados.</p>
          ) : (
            results.map((r) => (
              <button
                key={`${r.type}-${r.id}`}
                onMouseDown={() => {
                  onNavigate(r.type, r.id);
                  setQuery("");
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <span className="truncate text-stone-800 dark:text-stone-100">{r.title}</span>
                <span className="shrink-0 text-[11px] text-stone-400">{r.subtitle}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
