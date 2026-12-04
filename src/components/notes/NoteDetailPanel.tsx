"use client";

import { useState, useTransition } from "react";
import {
  updateNote,
  deleteNote,
  toggleNoteResolved,
  toggleNoteCharacter,
  toggleNotePlotThread,
  toggleNoteAct,
  toggleNoteEvent,
  toggleNoteEra,
  toggleNoteWorldEntry,
} from "@/app/actions/notes";
import { toggleNoteTheme } from "@/app/actions/themes";
import { convertNoteToEntity, unconvertNote } from "@/app/actions/note-convert";
import { ThemeToggleList } from "@/components/themes/ThemeToggleList";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LinkableTextarea } from "@/components/ui/LinkableTextarea";
import { NOTE_CATEGORY_OPTIONS } from "@/lib/noteCategory";
import {
  CONVERT_TYPE_OPTIONS,
  CONVERT_TYPE_LABEL,
  type ConvertibleType,
} from "@/lib/noteConvertTypes";
import type { Theme } from "@/lib/types";

export type NoteItem = {
  id: string;
  content: string;
  sceneId: string | null;
  category: string;
  resolved: boolean;
  flaggedNew: boolean;
  convertedToType: string | null;
  convertedToId: string | null;
  boardX: number;
  boardY: number;
  boardZ: number;
  themes: { themeId: string }[];
  characters: { characterId: string }[];
  plotThreads: { plotThreadId: string }[];
  acts: { actId: string }[];
  eras: { eraId: string }[];
  worldEntries: { worldEntryId: string }[];
  historyEvents: { eventId: string }[];
};

export function isNoteLoose(note: NoteItem): boolean {
  return (
    !note.convertedToType &&
    !note.sceneId &&
    note.characters.length === 0 &&
    note.plotThreads.length === 0 &&
    note.acts.length === 0 &&
    note.eras.length === 0 &&
    note.worldEntries.length === 0 &&
    note.historyEvents.length === 0
  );
}

const WORLD_CATEGORY_OPTIONS = ["Lugar", "Facción", "Símbolo", "Regla", "Historia", "Otro"];

function NoteConversionSection({
  storyId,
  note,
  allCharacters,
  scenes,
  allActs,
  allEras,
  allThemes,
  allPlotThreads,
  allWorldEntries,
  allHistoryEvents,
  onNavigate,
}: {
  storyId: string;
  note: NoteItem;
  allCharacters: { id: string; name: string }[];
  scenes: { id: string; title: string }[];
  allActs: { id: string; title: string }[];
  allEras: { id: string; title: string }[];
  allThemes: Theme[];
  allPlotThreads: { id: string; title: string }[];
  allWorldEntries: { id: string; title: string }[];
  allHistoryEvents: { id: string; title: string }[];
  onNavigate?: (type: ConvertibleType, id: string) => void;
}) {
  const [targetType, setTargetType] = useState<ConvertibleType>("character");
  const [title, setTitle] = useState(() =>
    note.content.length > 50 ? `${note.content.slice(0, 50).trim()}…` : note.content.trim(),
  );
  const [worldCategory, setWorldCategory] = useState(WORLD_CATEGORY_OPTIONS[0]);
  const [isPending, startTransition] = useTransition();

  const lookups: Record<ConvertibleType, { id: string; label: string }[]> = {
    character: allCharacters.map((c) => ({ id: c.id, label: c.name })),
    scene: scenes.map((s) => ({ id: s.id, label: s.title })),
    act: allActs.map((a) => ({ id: a.id, label: a.title })),
    era: allEras.map((e) => ({ id: e.id, label: e.title })),
    theme: allThemes.map((t) => ({ id: t.id, label: t.name })),
    thread: allPlotThreads.map((t) => ({ id: t.id, label: t.title })),
    world: allWorldEntries.map((w) => ({ id: w.id, label: w.title })),
    event: allHistoryEvents.map((e) => ({ id: e.id, label: e.title })),
  };

  if (note.convertedToType && note.convertedToId) {
    const label =
      lookups[note.convertedToType as ConvertibleType]?.find((e) => e.id === note.convertedToId)
        ?.label ?? null;

    return (
      <div className="flex flex-col gap-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-3">
        <p className="text-sm text-emerald-800 dark:text-emerald-300">
          Ya forma parte de la novela — es{" "}
          <b>{CONVERT_TYPE_LABEL[note.convertedToType] ?? note.convertedToType}</b>
          {label ? (
            <>
              : <b>{label}</b>
            </>
          ) : (
            " (ya no existe)"
          )}
        </p>
        <div className="flex items-center gap-3">
          {label && onNavigate && (
            <button
              onClick={() => onNavigate(note.convertedToType as ConvertibleType, note.convertedToId!)}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Ver
            </button>
          )}
          <button
            disabled={isPending}
            onClick={() => startTransition(() => unconvertNote(storyId, note.id))}
            className="text-xs text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 disabled:opacity-50"
          >
            Deshacer vínculo (no borra lo creado)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
      <p className="text-xs font-medium text-stone-500">
        ¿Esta idea ya está lista para convertirse en algo nuevo de la novela? (Para añadirla a algo
        que ya existe, usa los vínculos de abajo en vez de esto.)
      </p>

      <Select value={targetType} onChange={(v) => setTargetType(v as ConvertibleType)} options={CONVERT_TYPE_OPTIONS} />

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título"
        className="min-w-0 flex-1 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
      />
      {targetType === "world" && (
        <Select
          value={worldCategory}
          onChange={setWorldCategory}
          options={WORLD_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
        />
      )}
      <button
        disabled={isPending || !title.trim()}
        onClick={() =>
          startTransition(() =>
            convertNoteToEntity(storyId, note.id, targetType, title, worldCategory),
          )
        }
        className="self-start rounded-lg bg-orange-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600 transition-colors disabled:opacity-50"
      >
        {isPending ? "Convirtiendo..." : "Crear y quitar de notas sueltas"}
      </button>
    </div>
  );
}

export function NoteDetailPanel({
  storyId,
  note,
  allThemes,
  scenes,
  allCharacters,
  allPlotThreads,
  allActs,
  allEras,
  allWorldEntries,
  allHistoryEvents,
  onNavigateToConverted,
}: {
  storyId: string;
  note: NoteItem;
  allThemes: Theme[];
  scenes: { id: string; title: string }[];
  allCharacters: { id: string; name: string }[];
  allPlotThreads: { id: string; title: string }[];
  allActs: { id: string; title: string }[];
  allEras: { id: string; title: string }[];
  allWorldEntries: { id: string; title: string }[];
  allHistoryEvents: { id: string; title: string }[];
  onNavigateToConverted?: (type: ConvertibleType, id: string) => void;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const linkedCharacterIds = new Set(note.characters.map((c) => c.characterId));
  const linkedThreadIds = new Set(note.plotThreads.map((p) => p.plotThreadId));
  const linkedActIds = new Set(note.acts.map((a) => a.actId));
  const linkedEraIds = new Set(note.eras.map((e) => e.eraId));
  const linkedWorldIds = new Set(note.worldEntries.map((w) => w.worldEntryId));
  const linkedEventIds = new Set(note.historyEvents.map((e) => e.eventId));

  return (
    <div className="flex flex-col gap-6">
      <form action={updateNote} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={note.id} />
        <input type="hidden" name="storyId" value={storyId} />
        <LinkableTextarea
          name="content"
          defaultValue={note.content}
          rows={10}
          required
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-[15px] leading-relaxed font-serif focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">Tipo</label>
          <Select name="category" defaultValue={note.category} options={[...NOTE_CATEGORY_OPTIONS]} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Vincular a una escena (opcional)
          </label>
          <Select
            name="sceneId"
            defaultValue={note.sceneId ?? ""}
            options={[
              { value: "", label: "Ninguna" },
              ...scenes.map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
        >
          Guardar cambios
        </button>
      </form>

      <NoteConversionSection
        storyId={storyId}
        note={note}
        allCharacters={allCharacters}
        scenes={scenes}
        allActs={allActs}
        allEras={allEras}
        allThemes={allThemes}
        allPlotThreads={allPlotThreads}
        allWorldEntries={allWorldEntries}
        allHistoryEvents={allHistoryEvents}
        onNavigate={onNavigateToConverted}
      />

      <Checkbox
        checked={note.resolved}
        disabled={isPending}
        onChange={() => startTransition(() => toggleNoteResolved(storyId, note.id, !note.resolved))}
        label="Resuelta / atendida"
      />

      {allCharacters.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Personajes
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allCharacters.map((c) => (
              <Checkbox
                key={c.id}
                checked={linkedCharacterIds.has(c.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNoteCharacter(storyId, note.id, c.id, !linkedCharacterIds.has(c.id)),
                  )
                }
                label={c.name}
              />
            ))}
          </div>
        </div>
      )}

      {allPlotThreads.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Hilos argumentales
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allPlotThreads.map((t) => (
              <Checkbox
                key={t.id}
                checked={linkedThreadIds.has(t.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNotePlotThread(storyId, note.id, t.id, !linkedThreadIds.has(t.id)),
                  )
                }
                label={t.title}
              />
            ))}
          </div>
        </div>
      )}

      {allActs.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Actos
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allActs.map((a) => (
              <Checkbox
                key={a.id}
                checked={linkedActIds.has(a.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNoteAct(storyId, note.id, a.id, !linkedActIds.has(a.id)),
                  )
                }
                label={a.title}
              />
            ))}
          </div>
        </div>
      )}

      {allEras.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Eras
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allEras.map((e) => (
              <Checkbox
                key={e.id}
                checked={linkedEraIds.has(e.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNoteEra(storyId, note.id, e.id, !linkedEraIds.has(e.id)),
                  )
                }
                label={e.title}
              />
            ))}
          </div>
        </div>
      )}

      {allWorldEntries.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Elementos del mundo
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allWorldEntries.map((w) => (
              <Checkbox
                key={w.id}
                checked={linkedWorldIds.has(w.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNoteWorldEntry(storyId, note.id, w.id, !linkedWorldIds.has(w.id)),
                  )
                }
                label={w.title}
              />
            ))}
          </div>
        </div>
      )}

      {allHistoryEvents.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
            Eventos de backstory
          </h3>
          <div className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            {allHistoryEvents.map((e) => (
              <Checkbox
                key={e.id}
                checked={linkedEventIds.has(e.id)}
                disabled={isPending}
                onChange={() =>
                  startTransition(() =>
                    toggleNoteEvent(storyId, note.id, e.id, !linkedEventIds.has(e.id)),
                  )
                }
                label={e.title}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
          Temas
        </h3>
        <ThemeToggleList
          allThemes={allThemes}
          attachedThemeIds={note.themes.map((t) => t.themeId)}
          onToggle={(themeId, attach) =>
            toggleNoteTheme(storyId, note.id, themeId, attach)
          }
        />
      </div>

      <button
        onClick={() => setIsDeleteOpen(true)}
        className="self-start text-sm text-red-500 hover:underline"
      >
        Borrar nota
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar nota"
        message="¿Borrar esta nota? Podrás recuperarla desde la papelera."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteNote(storyId, note.id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
