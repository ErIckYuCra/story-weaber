"use client";

import { useState } from "react";
import { updateWritingGoals } from "@/app/actions/goals";

export function WritingGoalsForm({
  storyId,
  wordGoal,
  dailyWordGoal,
  onSaved,
}: {
  storyId: string;
  wordGoal: number | null;
  dailyWordGoal: number | null;
  onSaved: () => void;
}) {
  const [totalGoal, setTotalGoal] = useState(wordGoal?.toString() ?? "");
  const [dailyGoal, setDailyGoal] = useState(dailyWordGoal?.toString() ?? "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await updateWritingGoals(
      storyId,
      totalGoal.trim() ? Number(totalGoal) : null,
      dailyGoal.trim() ? Number(dailyGoal) : null,
    );
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Objetivo total de la novela (palabras)
        </label>
        <input
          type="number"
          min={0}
          value={totalGoal}
          onChange={(e) => setTotalGoal(e.target.value)}
          placeholder="Ej. 80000"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Meta diaria (palabras)
        </label>
        <input
          type="number"
          min={0}
          value={dailyGoal}
          onChange={(e) => setDailyGoal(e.target.value)}
          placeholder="Ej. 500"
          className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
      >
        Guardar metas
      </button>
    </form>
  );
}
