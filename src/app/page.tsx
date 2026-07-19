import { prisma } from "@/lib/prisma";
import { StoryDashboard } from "@/components/stories/StoryDashboard";

export default async function Home() {
  const stories = await prisma.story.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, description: true },
  });

  return (
    <div className="flex flex-col flex-1 bg-stone-50 dark:bg-stone-950">
      <StoryDashboard stories={stories} />
    </div>
  );
}
