"use client";

import { Scratchpad } from "@/components/Scratchpad";
import { NameGenerator } from "@/components/NameGenerator";
import { CreativeSpark } from "@/components/CreativeSpark";

export function FloatingTools({
  storyId,
  storyTitle,
  initialScratchpadContent,
}: {
  storyId: string;
  storyTitle: string;
  initialScratchpadContent: string;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3">
      <CreativeSpark />
      <NameGenerator />
      <Scratchpad storyId={storyId} storyTitle={storyTitle} initialContent={initialScratchpadContent} />
    </div>
  );
}
