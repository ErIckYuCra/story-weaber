"use client";

import { countWords } from "@/lib/wordcount";
import type { SceneItem } from "@/components/acts-scenes/ActTimeline";
import type { PlotThreadItem } from "@/components/threads/PlotThreadDetailPanel";
import type { ChapterItem } from "@/components/write/ChapterList";
import { IconTarget } from "@/components/ui/icons";

export function StoryStats({
  scenes,
  plotThreads,
  chapters,
  wordGoal,
  dailyWordGoal,
  todayWordCount,
  onEditGoals,
}: {
  scenes: SceneItem[];
  plotThreads: PlotThreadItem[];
  chapters: ChapterItem[];
  wordGoal: number | null;
  dailyWordGoal: number | null;
  todayWordCount: number;
  onEditGoals: () => void;
}) {
  const totalWords = chapters.reduce((sum, c) => sum + countWords(c.content), 0);
  const finalCount = scenes.filter((s) => s.status === "final").length;
  const openThreads = plotThreads.filter((t) => t.status === "abierto").length;
  const resolvedThreads = plotThreads.length - openThreads;

  const stats = [
    { label: "Palabras", value: totalWords.toLocaleString("es") },
    { label: "Escenas", value: `${finalCount}/${scenes.length} terminadas` },
    ...(plotThreads.length > 0
      ? [{ label: "Hilos", value: `${openThreads} abiertos, ${resolvedThreads} resueltos` }]
      : []),
  ];

  const totalPct = wordGoal ? Math.min(100, Math.round((totalWords / wordGoal) * 100)) : null;
  const dailyPct = dailyWordGoal
    ? Math.min(100, Math.round((todayWordCount / dailyWordGoal) * 100))
    : null;

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {stats.map((s) => (
          <span
            key={s.label}
            className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-1 text-xs text-stone-500 dark:text-stone-400"
          >
            <span className="font-medium text-stone-700 dark:text-stone-200">{s.label}:</span>{" "}
            {s.value}
          </span>
        ))}
        <button
          onClick={onEditGoals}
          className="flex items-center gap-1 rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-1 text-xs text-stone-500 dark:text-stone-400 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
          title="Configurar metas de escritura"
        >
          <IconTarget className="h-3.5 w-3.5" /> Metas
        </button>
      </div>
      {(totalPct !== null || dailyPct !== null) && (
        <div className="flex flex-wrap items-center gap-3">
          {totalPct !== null && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-stone-400">
                Novela {totalPct}%
              </span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                <div className="h-full bg-orange-700" style={{ width: `${totalPct}%` }} />
              </div>
            </div>
          )}
          {dailyPct !== null && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-stone-400">Hoy {dailyPct}%</span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                <div className="h-full bg-orange-700" style={{ width: `${dailyPct}%` }} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
