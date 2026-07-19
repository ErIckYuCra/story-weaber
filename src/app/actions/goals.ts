"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateWritingGoals(
  storyId: string,
  wordGoal: number | null,
  dailyWordGoal: number | null,
) {
  await prisma.story.update({
    where: { id: storyId },
    data: { wordGoal, dailyWordGoal },
  });
  revalidatePath(`/stories/${storyId}`);
}
