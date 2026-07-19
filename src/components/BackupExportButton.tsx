"use client";

import { useState } from "react";
import { exportStoryData } from "@/app/actions/backup";

export function BackupExportButton({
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
      const data = await exportStoryData(storyId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${storyTitle || "historia"}.storyweaver.json`;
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
      title="Descarga toda la historia como respaldo (.json)"
    >
      {isExporting ? "Exportando…" : "💾 Copia de seguridad"}
    </button>
  );
}
