import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { StoryDashboard } from "@/components/stories/StoryDashboard";
import { getUnlinkedNotes } from "@/app/actions/global-notes";

export default async function Home() {
  // Sin esto la lista quedaría fija desde la compilación.
  await connection();

  const [stories, unlinkedNotes] = await Promise.all([
    prisma.story.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, description: true },
    }),
    getUnlinkedNotes(),
  ]);

  return (
    <div className="flex flex-col flex-1 bg-stone-50 dark:bg-stone-950">
      <StoryDashboard stories={stories} unlinkedNotes={unlinkedNotes} />
    </div>
  );
}
