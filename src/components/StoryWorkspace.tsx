"use client";

import { useState } from "react";
import Link from "next/link";
import { SidePanel } from "@/components/ui/SidePanel";
import { CharacterList } from "@/components/characters/CharacterList";
import { CharacterDetailPanel } from "@/components/characters/CharacterDetailPanel";
import { ActTimeline, type ActItem, type SceneItem } from "@/components/acts-scenes/ActTimeline";
import { ActDetailPanel } from "@/components/acts-scenes/ActDetailPanel";
import { SceneDetailPanel } from "@/components/acts-scenes/SceneDetailPanel";
import { ThemeManager } from "@/components/themes/ThemeManager";
import { NoteList } from "@/components/notes/NoteList";
import { NoteDetailPanel, type NoteItem } from "@/components/notes/NoteDetailPanel";
import { WorldList } from "@/components/world/WorldList";
import { WorldDetailPanel, type WorldEntryItem } from "@/components/world/WorldDetailPanel";
import type { EraItem, EventItem } from "@/components/backstory/BackstoryZone";
import { EraDetailPanel } from "@/components/backstory/EraDetailPanel";
import { EventDetailPanel } from "@/components/backstory/EventDetailPanel";
import { PlotThreadManager } from "@/components/threads/PlotThreadManager";
import { PlotThreadDetailPanel, type PlotThreadItem } from "@/components/threads/PlotThreadDetailPanel";
import type { RelationshipItem } from "@/components/characters/RelationshipSection";
import { StoryStats } from "@/components/StoryStats";
import { GlobalSearch } from "@/components/GlobalSearch";
import { Scratchpad } from "@/components/Scratchpad";
import { NameGenerator } from "@/components/NameGenerator";
import { WriteMode } from "@/components/write/WriteMode";
import type { ChapterItem } from "@/components/write/ChapterList";
import type { Theme } from "@/lib/types";
import { TrashPanel } from "@/components/trash/TrashPanel";
import { WritingGoalsForm } from "@/components/WritingGoalsForm";
import { BackupExportButton } from "@/components/BackupExportButton";
import { OutlineExportButton } from "@/components/OutlineExportButton";

type Character = {
  id: string;
  name: string;
  description: string;
  want: string | null;
  need: string | null;
  wound: string | null;
  arcChange: string | null;
  themes: { themeId: string }[];
};
type Story = {
  id: string;
  title: string;
  description: string | null;
  scratchpad: string | null;
  wordGoal: number | null;
  dailyWordGoal: number | null;
};

type Selected =
  | {
      type: "character" | "scene" | "note" | "world" | "act" | "thread" | "event" | "era";
      id: string;
    }
  | null;

type Tab = "write" | "timeline" | "characters" | "themes" | "notes" | "world";

const TABS: { id: Tab; label: string }[] = [
  { id: "write", label: "Escribir" },
  { id: "timeline", label: "Línea de tiempo" },
  { id: "characters", label: "Personajes" },
  { id: "themes", label: "Conexiones" },
  { id: "notes", label: "Notas" },
  { id: "world", label: "Mundo" },
];

export function StoryWorkspace({
  story,
  characters,
  acts,
  scenes,
  themes,
  notes,
  worldEntries,
  relationships,
  plotThreads,
  eras,
  historyEvents,
  chapters,
  todayWordCount,
}: {
  story: Story;
  characters: Character[];
  acts: ActItem[];
  scenes: SceneItem[];
  themes: Theme[];
  notes: NoteItem[];
  worldEntries: WorldEntryItem[];
  relationships: RelationshipItem[];
  plotThreads: PlotThreadItem[];
  eras: EraItem[];
  historyEvents: EventItem[];
  chapters: ChapterItem[];
  todayWordCount: number;
}) {
  const [tab, setTab] = useState<Tab>("timeline");
  const [selected, setSelected] = useState<Selected>(null);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isGoalsOpen, setIsGoalsOpen] = useState(false);

  const NAV_TAB_FOR_TYPE: Record<
    "character" | "scene" | "note" | "world" | "thread" | "event" | "era",
    Tab
  > = {
    character: "characters",
    scene: "timeline",
    note: "notes",
    world: "world",
    thread: "themes",
    event: "timeline",
    era: "timeline",
  };

  const selectedCharacter =
    selected?.type === "character" ? characters.find((c) => c.id === selected.id) ?? null : null;
  const selectedScene =
    selected?.type === "scene" ? scenes.find((s) => s.id === selected.id) ?? null : null;
  const selectedNote =
    selected?.type === "note" ? notes.find((n) => n.id === selected.id) ?? null : null;
  const selectedWorldEntry =
    selected?.type === "world" ? worldEntries.find((w) => w.id === selected.id) ?? null : null;
  const selectedAct =
    selected?.type === "act" ? acts.find((a) => a.id === selected.id) ?? null : null;
  const selectedThread =
    selected?.type === "thread" ? plotThreads.find((t) => t.id === selected.id) ?? null : null;
  const selectedEvent =
    selected?.type === "event" ? historyEvents.find((e) => e.id === selected.id) ?? null : null;
  const selectedEra =
    selected?.type === "era" ? eras.find((e) => e.id === selected.id) ?? null : null;
  const sceneOptions = scenes.map((s) => ({ id: s.id, title: s.title }));
  const threadOptions = plotThreads.map((t) => ({ id: t.id, title: t.title }));

  return (
    <div className="flex h-screen flex-col bg-stone-50 dark:bg-stone-950">
      <header className="flex shrink-0 flex-col gap-3 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 px-6 py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link
              href="/"
              className="text-xs font-medium text-stone-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
            >
              ← Todas las historias
            </Link>
            <h1 className="truncate text-lg font-bold text-stone-900 dark:text-stone-50">
              {story.title}
            </h1>
          </div>
          <StoryStats
            scenes={scenes}
            plotThreads={plotThreads}
            chapters={chapters}
            wordGoal={story.wordGoal}
            dailyWordGoal={story.dailyWordGoal}
            todayWordCount={todayWordCount}
            onEditGoals={() => setIsGoalsOpen(true)}
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <nav className="flex shrink-0 flex-wrap items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-orange-600 ${
                  tab === t.id
                    ? "bg-orange-700 text-white"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={() => setIsTrashOpen(true)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              title="Papelera"
            >
              🗑
            </button>
            <OutlineExportButton storyId={story.id} storyTitle={story.title} />
            <BackupExportButton storyId={story.id} storyTitle={story.title} />
          </nav>
          <GlobalSearch
            characters={characters}
            scenes={scenes}
            notes={notes}
            worldEntries={worldEntries}
            plotThreads={plotThreads}
            historyEvents={historyEvents}
            onNavigate={(type, id) => {
              const mappedType = type === "history" ? "event" : type;
              setTab(NAV_TAB_FOR_TYPE[mappedType]);
              setSelected({ type: mappedType, id });
            }}
          />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === "write" && (
          <WriteMode
            storyId={story.id}
            storyTitle={story.title}
            chapters={chapters}
            acts={acts}
            scenes={scenes}
            eras={eras}
            historyEvents={historyEvents}
            onSelectScene={(id) => setSelected({ type: "scene", id })}
            onSelectAct={(id) => setSelected({ type: "act", id })}
            onSelectEvent={(id) => setSelected({ type: "event", id })}
            onSelectEra={(id) => setSelected({ type: "era", id })}
          />
        )}
        {tab === "timeline" && (
          <ActTimeline
            storyId={story.id}
            acts={acts}
            scenes={scenes}
            eras={eras}
            historyEvents={historyEvents}
            onSelectScene={(id) => setSelected({ type: "scene", id })}
            onSelectAct={(id) => setSelected({ type: "act", id })}
            onSelectEvent={(id) => setSelected({ type: "event", id })}
            onSelectEra={(id) => setSelected({ type: "era", id })}
          />
        )}
        {tab === "characters" && (
          <div className="h-full overflow-y-auto px-6 py-6">
            <CharacterList
              storyId={story.id}
              characters={characters}
              onSelect={(id) => setSelected({ type: "character", id })}
            />
          </div>
        )}
        {tab === "themes" && (
          <div className="h-full overflow-y-auto px-6 py-6 flex flex-col gap-8">
            <ThemeManager storyId={story.id} themes={themes} />
            <PlotThreadManager
              storyId={story.id}
              threads={plotThreads}
              onSelect={(id) => setSelected({ type: "thread", id })}
            />
          </div>
        )}
        {tab === "notes" && (
          <div className="h-full overflow-y-auto px-6 py-6">
            <NoteList
              storyId={story.id}
              notes={notes}
              scenes={sceneOptions}
              onSelect={(id) => setSelected({ type: "note", id })}
            />
          </div>
        )}
        {tab === "world" && (
          <div className="h-full overflow-y-auto px-6 py-6 flex flex-col gap-8">
            <WorldList
              storyId={story.id}
              entries={worldEntries}
              onSelect={(id) => setSelected({ type: "world", id })}
            />
          </div>
        )}
      </main>

      <SidePanel
        isOpen={!!selectedCharacter}
        onClose={() => setSelected(null)}
        title={selectedCharacter?.name ?? ""}
      >
        {selectedCharacter && (
          <CharacterDetailPanel
            storyId={story.id}
            character={selectedCharacter}
            scenes={scenes}
            allThemes={themes}
            allCharacters={characters}
            relationships={relationships}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedScene}
        onClose={() => setSelected(null)}
        title={selectedScene?.title ?? ""}
      >
        {selectedScene && (
          <SceneDetailPanel
            storyId={story.id}
            scene={selectedScene}
            allCharacters={characters}
            allThemes={themes}
          />
        )}
      </SidePanel>

      <SidePanel isOpen={!!selectedNote} onClose={() => setSelected(null)} title="Nota">
        {selectedNote && (
          <NoteDetailPanel
            storyId={story.id}
            note={selectedNote}
            allThemes={themes}
            scenes={sceneOptions}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedWorldEntry}
        onClose={() => setSelected(null)}
        title={selectedWorldEntry?.title ?? ""}
      >
        {selectedWorldEntry && (
          <WorldDetailPanel storyId={story.id} entry={selectedWorldEntry} />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedAct}
        onClose={() => setSelected(null)}
        title={selectedAct?.title ?? ""}
      >
        {selectedAct && <ActDetailPanel storyId={story.id} act={selectedAct} />}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedThread}
        onClose={() => setSelected(null)}
        title={selectedThread?.title ?? ""}
      >
        {selectedThread && (
          <PlotThreadDetailPanel
            storyId={story.id}
            thread={selectedThread}
            allScenes={sceneOptions}
            allCharacters={characters}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedEvent}
        onClose={() => setSelected(null)}
        title={selectedEvent?.title ?? ""}
      >
        {selectedEvent && (
          <EventDetailPanel
            storyId={story.id}
            event={selectedEvent}
            scenes={sceneOptions}
            allCharacters={characters}
            allThreads={threadOptions}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedEra}
        onClose={() => setSelected(null)}
        title={selectedEra?.title ?? ""}
      >
        {selectedEra && <EraDetailPanel storyId={story.id} era={selectedEra} />}
      </SidePanel>

      <SidePanel isOpen={isTrashOpen} onClose={() => setIsTrashOpen(false)} title="Papelera">
        <TrashPanel storyId={story.id} isOpen={isTrashOpen} />
      </SidePanel>

      <SidePanel
        isOpen={isGoalsOpen}
        onClose={() => setIsGoalsOpen(false)}
        title="Metas de escritura"
      >
        <WritingGoalsForm
          storyId={story.id}
          wordGoal={story.wordGoal}
          dailyWordGoal={story.dailyWordGoal}
          onSaved={() => setIsGoalsOpen(false)}
        />
      </SidePanel>

      <Scratchpad storyId={story.id} initialContent={story.scratchpad ?? ""} />
      <NameGenerator />
    </div>
  );
}
