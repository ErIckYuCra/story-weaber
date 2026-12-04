"use client";

import { useState } from "react";
import { SidePanel } from "@/components/ui/SidePanel";
import { StoryCard } from "@/components/stories/StoryCard";
import { NewStoryForm } from "@/components/stories/NewStoryForm";
import { ImportStoryButton } from "@/components/stories/ImportStoryButton";
import { UnlinkedNotesButton, type UnlinkedNote } from "@/components/stories/UnlinkedNotesButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type Story = {
  id: string;
  title: string;
  description: string | null;
};

type StoryDashboardProps = {
  stories: Story[];
  unlinkedNotes: UnlinkedNote[];
};

export function StoryDashboard({ stories, unlinkedNotes }: StoryDashboardProps) {
  const [isNewOpen, setIsNewOpen] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-50">
            Tus historias
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Elige una historia para organizar sus ideas, o crea una nueva.
          </p>
        </div>
        <div className="flex shrink-0 items-start gap-2">
          <ThemeToggle />
          <UnlinkedNotesButton notes={unlinkedNotes} />
          <ImportStoryButton />
          <button
            onClick={() => setIsNewOpen(true)}
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
          >
            + Nueva historia
          </button>
        </div>
      </div>

      {stories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 dark:border-stone-700 py-16 text-center">
          <p className="text-stone-500 dark:text-stone-400">
            Todavía no tienes ninguna historia.
          </p>
          <button
            onClick={() => setIsNewOpen(true)}
            className="mt-3 text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            Crea la primera
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((story, index) => (
            <div
              key={story.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
            >
              <StoryCard id={story.id} title={story.title} description={story.description} />
            </div>
          ))}
        </div>
      )}

      <SidePanel isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} title="Nueva historia">
        <NewStoryForm />
      </SidePanel>
    </div>
  );
}
