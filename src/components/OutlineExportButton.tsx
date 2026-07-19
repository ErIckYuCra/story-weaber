"use client";

import { useState } from "react";
import { exportStoryOutline } from "@/app/actions/outline";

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
      className="text-xs font-medium text-stone-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors disabled:opacity-50"
      title="Descarga personajes, mundo, backstory y la trama por actos en un documento legible"
    >
      {isExporting ? "Exportando…" : "📖 Biblia de la historia"}
    </button>
  );
}
