"use client";

import { useState } from "react";
import { exportStoryData } from "@/app/actions/backup";
import { IconDownload } from "@/components/ui/icons";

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
      className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-orange-700 dark:hover:text-orange-500 transition-colors disabled:opacity-50"
      title="Descarga toda la historia como respaldo (.json)"
    >
      <IconDownload className="h-4 w-4" /> {isExporting ? "Exportando…" : "Copia de seguridad"}
    </button>
  );
}
