"use client";

import { useState } from "react";
import { exportStoryOutline } from "@/app/actions/outline";
import { IconBook } from "@/components/ui/icons";

export function OutlineExportButton({
  storyId,
  storyTitle,
}: {
  storyId: string;
  storyTitle: string;
}) {
  const [isExporting, setIsExporting] = useState(false);

  async function handleExport() {
    setIsExporting(true);
    try {
      const text = await exportStoryOutline(storyId);
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${storyTitle || "historia"} - biblia.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-orange-700 dark:hover:text-orange-500 transition-colors disabled:opacity-50"
      title="Descarga personajes, mundo, backstory y la trama por actos en un documento legible"
    >
      <IconBook className="h-4 w-4" /> {isExporting ? "Exportando…" : "Biblia de la historia"}
    </button>
  );
}
