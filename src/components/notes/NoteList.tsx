"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { Select } from "@/components/ui/Select";
import { NoteForm } from "./NoteForm";
import { NotesBoard } from "./NotesBoard";
import { NOTE_CATEGORY_COLORS, noteCategoryLabel } from "@/lib/noteCategory";
import { CONVERT_TYPE_LABEL, type ConvertibleType } from "@/lib/noteConvertTypes";
import { isNoteLoose, type NoteItem } from "./NoteDetailPanel";

type ViewMode = "board" | "list";

type LinkFilterKey = `${ConvertibleType}:${string}`;

function noteHasLink(note: NoteItem, type: ConvertibleType, id: string): boolean {
  switch (type) {
    case "character":
      return note.characters.some((c) => c.characterId === id);
    case "scene":
      return note.sceneId === id;
    case "act":
      return note.acts.some((a) => a.actId === id);
    case "era":
      return note.eras.some((e) => e.eraId === id);
    case "theme":
      return note.themes.some((t) => t.themeId === id);
    case "thread":
      return note.plotThreads.some((t) => t.plotThreadId === id);
    case "world":
      return note.worldEntries.some((w) => w.worldEntryId === id);
    case "event":
      return note.historyEvents.some((e) => e.eventId === id);
    default:
      return false;
  }
}

export function NoteList({
  storyId,
  notes,
  scenes,
  allCharacters,
  allPlotThreads,
  allActs,
  allEras,
  allThemes,
  allWorldEntries,
  allHistoryEvents,
  onSelect,
}: {
  storyId: string;
  notes: NoteItem[];
  scenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
  allPlotThreads: { id: string; title: string }[];
  allActs: { id: string; title: string }[];
  allEras: { id: string; title: string }[];
  allThemes: { id: string; name: string }[];
  allWorldEntries: { id: string; title: string }[];
  allHistoryEvents: { id: string; title: string }[];
  onSelect: (id: string) => void;
}) {
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [onlyLoose, setOnlyLoose] = useState(false);
  const [linkFilter, setLinkFilter] = useState<LinkFilterKey | "">("");

  const linkFilterOptions: { value: string; label: string }[] = [
    { value: "", label: "Sin filtro de vínculo" },
    ...scenes.map((s) => ({ value: `scene:${s.id}`, label: `Escena: ${s.title}` })),
    ...allCharacters.map((c) => ({ value: `character:${c.id}`, label: `Personaje: ${c.name}` })),
    ...allPlotThreads.map((t) => ({ value: `thread:${t.id}`, label: `Subtrama: ${t.title}` })),
    ...allActs.map((a) => ({ value: `act:${a.id}`, label: `Acto: ${a.title}` })),
    ...allEras.map((e) => ({ value: `era:${e.id}`, label: `Era: ${e.title}` })),
    ...allThemes.map((t) => ({ value: `theme:${t.id}`, label: `Tema: ${t.name}` })),
    ...allWorldEntries.map((w) => ({ value: `world:${w.id}`, label: `Mundo: ${w.title}` })),
    ...allHistoryEvents.map((e) => ({ value: `event:${e.id}`, label: `Evento: ${e.title}` })),
  ];

  const visibleNotes = linkFilter
    ? notes.filter((n) => {
        const [type, id] = linkFilter.split(":") as [ConvertibleType, string];
        return noteHasLink(n, type, id);
      })
    : onlyLoose
      ? notes.filter(isNoteLoose)
      : notes;
  const looseCount = notes.filter(isNoteLoose).length;

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Notas</h2>
        <div className="flex flex-wrap items-center gap-3">
          {linkFilterOptions.length > 1 && (
            <div className="w-56">
              <Select
                value={linkFilter}
                onChange={(v) => {
                  setLinkFilter(v as LinkFilterKey | "");
                  if (v) setOnlyLoose(false);
                }}
                options={linkFilterOptions}
              />
            </div>
          )}
          {notes.length > 0 && (
            <button
              onClick={() => {
                setOnlyLoose((v) => !v);
                setLinkFilter("");
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                onlyLoose
                  ? "border-orange-600 bg-orange-700 text-white"
                  : "border-stone-300 dark:border-stone-700 text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
              }`}
            >
              Solo sueltas ({looseCount})
            </button>
          )}
          {notes.length > 0 && (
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

      {notes.length === 0 ? (
        <p className="text-sm text-stone-400">Aún no hay notas.</p>
      ) : visibleNotes.length === 0 ? (
        <p className="text-sm text-stone-400">
          {linkFilter
            ? "Ninguna nota está vinculada a este elemento."
            : "No quedan notas sueltas — todas ya están vinculadas o forman parte de la novela."}
        </p>
      ) : viewMode === "board" ? (
        <NotesBoard storyId={storyId} notes={visibleNotes} onSelect={onSelect} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleNotes.map((note, index) => (
            <button
              key={note.id}
              onClick={() => onSelect(note.id)}
              style={{ animationDelay: `${Math.min(index, 8) * 30}ms` }}
              className={`animate-fade-in-up text-left rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-3 shadow-sm hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 dark:hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600 transition-all ${
                note.resolved ? "opacity-60" : ""
              }`}
            >
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
                  style={{ backgroundColor: NOTE_CATEGORY_COLORS[note.category] ?? "#a1a1aa" }}
                >
                  {noteCategoryLabel(note.category)}
                </span>
                {note.flaggedNew && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-medium text-white animate-pulse">
                    Nuevo
                  </span>
                )}
                {note.convertedToType && (
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-medium text-white">
                    → {CONVERT_TYPE_LABEL[note.convertedToType] ?? note.convertedToType}
                  </span>
                )}
                {note.resolved && (
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    ✓ Resuelta
                  </span>
                )}
              </div>
              <p className="text-sm font-serif leading-relaxed text-stone-700 dark:text-stone-200 line-clamp-3">
                {note.content}
              </p>
            </button>
          ))}
        </div>
      )}

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nueva nota">
        <NoteForm storyId={storyId} scenes={scenes} onDone={() => setIsNewOpen(false)} />
      </SidePanel>
    </section>
  );
}
