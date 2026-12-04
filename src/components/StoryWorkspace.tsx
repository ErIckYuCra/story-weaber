"use client";

import { useMemo, useState } from "react";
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
import { clearNoteFlag } from "@/app/actions/notes";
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
import { ReplaceReferenceForm } from "@/components/write/ReplaceReferenceForm";
import { FloatingTools } from "@/components/FloatingTools";
import { WriteMode } from "@/components/write/WriteMode";
import type { ChapterItem } from "@/components/write/ChapterList";
import { MentionStackProvider } from "@/components/write/EntityLinkedText";
import { HoverPreviewProvider } from "@/components/ui/HoverPreview";
import { buildEntityIndex } from "@/lib/entityLinker";
import type { Theme } from "@/lib/types";
import { TrashPanel } from "@/components/trash/TrashPanel";
import { WritingGoalsForm } from "@/components/WritingGoalsForm";
import { EditStoryForm } from "@/components/stories/EditStoryForm";
import { BackupExportButton } from "@/components/BackupExportButton";
import { OutlineExportButton } from "@/components/OutlineExportButton";
import { IconTrash, IconPencil, IconLink } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type Character = {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  want: string | null;
  secretDesire: string | null;
  need: string | null;
  wound: string | null;
  arcChange: string | null;
  boardX: number;
  boardY: number;
  boardZ: number;
  themes: { themeId: string }[];
  noteLinks: { note: { id: string; content: string } }[];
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

type Tab = "write" | "timeline" | "characters" | "themes" | "threads" | "notes" | "world";

const TABS: { id: Tab; label: string }[] = [
  { id: "write", label: "Escribir" },
  { id: "timeline", label: "Línea de tiempo" },
  { id: "characters", label: "Personajes" },
  { id: "themes", label: "Temas" },
  { id: "threads", label: "Subtramas" },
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
  const [isEditStoryOpen, setIsEditStoryOpen] = useState(false);
  const [isReplaceOpen, setIsReplaceOpen] = useState(false);
  const [writeSelectId, setWriteSelectId] = useState<string | null>(null);
  const [themeSelectId, setThemeSelectId] = useState<string | null>(null);

  const NAV_TAB_FOR_TYPE: Record<
    "character" | "scene" | "note" | "world" | "thread" | "event" | "era" | "act",
    Tab
  > = {
    character: "characters",
    scene: "timeline",
    note: "notes",
    world: "world",
    thread: "threads",
    event: "timeline",
    era: "timeline",
    act: "timeline",
  };

  function navigateToEntity(
    type: "character" | "scene" | "note" | "world" | "thread" | "event" | "era" | "act",
    id: string,
  ) {
    setTab(NAV_TAB_FOR_TYPE[type]);
    setSelected({ type, id });
    if (type === "note") {
      const note = notes.find((n) => n.id === id);
      if (note?.flaggedNew) clearNoteFlag(story.id, id);
    }
  }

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
  const entityIndex = useMemo(
    () => buildEntityIndex(characters, worldEntries),
    [characters, worldEntries],
  );

  return (
    <MentionStackProvider entities={entityIndex} storyId={story.id}>
    <HoverPreviewProvider>
    <div className="flex h-screen flex-col bg-stone-50 dark:bg-stone-950">
      <header className="flex shrink-0 flex-col gap-3 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-6 py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link
              href="/"
              className="text-xs font-medium text-stone-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
            >
              ← Todas las historias
            </Link>
            <div className="flex min-w-0 items-center gap-1.5">
              <h1 className="truncate text-lg font-bold text-stone-900 dark:text-stone-50">
                {story.title}
              </h1>
              <button
                onClick={() => setIsEditStoryOpen(true)}
                className="shrink-0 rounded-lg p-1 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                title="Editar título y descripción"
                aria-label="Editar título y descripción"
              >
                <IconPencil className="h-4 w-4" />
              </button>
            </div>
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
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-orange-600 ${
                  tab === t.id
                    ? "bg-orange-700 text-white"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                {t.label}
                {t.id === "notes" && notes.some((n) => n.flaggedNew) && (
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            ))}
            <button
              onClick={() => setIsTrashOpen(true)}
              className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              title="Papelera"
              aria-label="Papelera"
            >
              <IconTrash className="h-4 w-4" />
            </button>
            <OutlineExportButton storyId={story.id} storyTitle={story.title} />
            <BackupExportButton storyId={story.id} storyTitle={story.title} />
          </nav>
          <div className="flex items-center gap-1.5">
            <GlobalSearch
              characters={characters}
              scenes={scenes}
              notes={notes}
              worldEntries={worldEntries}
              plotThreads={plotThreads}
              historyEvents={historyEvents}
              chapters={chapters}
              themes={themes}
              onNavigate={(type, id) => {
                if (type === "chapter") {
                  setTab("write");
                  setWriteSelectId(id);
                  return;
                }
                if (type === "theme") {
                  setTab("themes");
                  setThemeSelectId(id);
                  return;
                }
                navigateToEntity(type === "history" ? "event" : type, id);
              }}
            />
            <button
              onClick={() => setIsReplaceOpen(true)}
              className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              title="Reemplazar hipervínculo en toda la historia"
              aria-label="Reemplazar hipervínculo en toda la historia"
            >
              <IconLink className="h-4 w-4" />
            </button>
            <ThemeToggle />
          </div>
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
            externalSelectId={writeSelectId}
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
              relationships={relationships}
              scenes={scenes}
              acts={acts}
              eras={eras}
              historyEvents={historyEvents}
              onSelect={(id) => setSelected({ type: "character", id })}
            />
          </div>
        )}
        {tab === "themes" && (
          <div className="h-full overflow-y-auto px-6 py-6">
            <ThemeManager
              storyId={story.id}
              themes={themes}
              externalSelectId={themeSelectId}
              onSelectNote={(id) => navigateToEntity("note", id)}
            />
          </div>
        )}
        {tab === "threads" && (
          <div className="h-full overflow-y-auto px-6 py-6">
            <PlotThreadManager
              storyId={story.id}
              threads={plotThreads}
              scenes={scenes}
              acts={acts}
              eras={eras}
              historyEvents={historyEvents}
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
              allCharacters={characters}
              allPlotThreads={plotThreads.map((t) => ({ id: t.id, title: t.title }))}
              allActs={acts.map((a) => ({ id: a.id, title: a.title }))}
              allEras={eras.map((e) => ({ id: e.id, title: e.title }))}
              allThemes={themes}
              allWorldEntries={worldEntries.map((w) => ({ id: w.id, title: w.title }))}
              allHistoryEvents={historyEvents.map((e) => ({ id: e.id, title: e.title }))}
              onSelect={(id) => {
                setSelected({ type: "note", id });
                const note = notes.find((n) => n.id === id);
                if (note?.flaggedNew) clearNoteFlag(story.id, id);
              }}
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
            allThemes={themes}
            allCharacters={characters}
            relationships={relationships}
            scenes={scenes}
            acts={acts}
            historyEvents={historyEvents}
            onSelectNote={(id) => navigateToEntity("note", id)}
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
            onSelectNote={(id) => navigateToEntity("note", id)}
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
            allCharacters={characters}
            allPlotThreads={plotThreads.map((t) => ({ id: t.id, title: t.title }))}
            allActs={acts.map((a) => ({ id: a.id, title: a.title }))}
            allEras={eras.map((e) => ({ id: e.id, title: e.title }))}
            allWorldEntries={worldEntries.map((w) => ({ id: w.id, title: w.title }))}
            allHistoryEvents={historyEvents.map((e) => ({ id: e.id, title: e.title }))}
            onNavigateToConverted={(type, id) => {
              if (type === "theme") {
                setTab("themes");
                setThemeSelectId(id);
                return;
              }
              navigateToEntity(type, id);
            }}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedWorldEntry}
        onClose={() => setSelected(null)}
        title={selectedWorldEntry?.title ?? ""}
      >
        {selectedWorldEntry && (
          <WorldDetailPanel
            storyId={story.id}
            entry={selectedWorldEntry}
            allScenes={sceneOptions}
            allCharacters={characters}
            onSelectNote={(id) => navigateToEntity("note", id)}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedAct}
        onClose={() => setSelected(null)}
        title={selectedAct?.title ?? ""}
      >
        {selectedAct && (
          <ActDetailPanel
            storyId={story.id}
            act={selectedAct}
            onSelectNote={(id) => navigateToEntity("note", id)}
          />
        )}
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
            acts={acts}
            historyEvents={historyEvents}
            onSelectNote={(id) => navigateToEntity("note", id)}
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
            onSelectNote={(id) => navigateToEntity("note", id)}
          />
        )}
      </SidePanel>

      <SidePanel
        isOpen={!!selectedEra}
        onClose={() => setSelected(null)}
        title={selectedEra?.title ?? ""}
      >
        {selectedEra && (
          <EraDetailPanel
            storyId={story.id}
            era={selectedEra}
            onSelectNote={(id) => navigateToEntity("note", id)}
          />
        )}
      </SidePanel>

      <SidePanel isOpen={isTrashOpen} onClose={() => setIsTrashOpen(false)} title="Papelera">
        <TrashPanel storyId={story.id} isOpen={isTrashOpen} />
      </SidePanel>

      <SidePanel
        isOpen={isEditStoryOpen}
        onClose={() => setIsEditStoryOpen(false)}
        title="Editar historia"
      >
        <EditStoryForm
          storyId={story.id}
          title={story.title}
          description={story.description}
          onSaved={() => setIsEditStoryOpen(false)}
        />
      </SidePanel>

      <SidePanel
        isOpen={isReplaceOpen}
        onClose={() => setIsReplaceOpen(false)}
        title="Reemplazar hipervínculo"
      >
        <ReplaceReferenceForm />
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

      <FloatingTools
        storyId={story.id}
        storyTitle={story.title}
        initialScratchpadContent={story.scratchpad ?? ""}
      />
    </div>
    </HoverPreviewProvider>
    </MentionStackProvider>
  );
}
