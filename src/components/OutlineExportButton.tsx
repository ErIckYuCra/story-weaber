"use client";

import { useEffect, useRef, useState } from "react";
import { exportStoryOutline } from "@/app/actions/outline";
import { IconBook, IconChevronDown } from "@/components/ui/icons";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function OutlineExportButton({
  storyId,
  storyTitle,
}: {
  storyId: string;
  storyTitle: string;
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    function handleMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isMenuOpen]);

  async function handleExportTxt() {
    setIsMenuOpen(false);
    setIsExporting(true);
    try {
      const text = await exportStoryOutline(storyId);
      downloadBlob(
        new Blob([text], { type: "text/plain;charset=utf-8" }),
        `${storyTitle || "historia"} - biblia.txt`,
      );
    } finally {
      setIsExporting(false);
    }
  }

  async function handleExportPdf() {
    setIsMenuOpen(false);
    setIsExporting(true);
    try {
      const res = await fetch(`/api/stories/${storyId}/outline-pdf`);
      if (!res.ok) throw new Error("No se pudo generar el PDF");
      const blob = await res.blob();
      downloadBlob(blob, `${storyTitle || "historia"} - biblia.pdf`);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        onClick={handleExportPdf}
        disabled={isExporting}
        className="flex items-center gap-1.5 rounded-l-lg px-2 py-2 text-xs font-medium text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-orange-700 dark:hover:text-orange-500 transition-colors disabled:opacity-50"
        title="Descarga personajes, mundo, backstory y la trama por actos en un PDF legible"
      >
        <IconBook className="h-4 w-4" /> {isExporting ? "Exportando…" : "Biblia de la historia"}
      </button>
      <button
        onClick={() => setIsMenuOpen((v) => !v)}
        disabled={isExporting}
        className="rounded-r-lg border-l border-stone-200 dark:border-stone-800 p-2 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-orange-700 dark:hover:text-orange-500 transition-colors disabled:opacity-50"
        title="Elegir formato de exportación"
        aria-label="Elegir formato de exportación"
      >
        <IconChevronDown className="h-3.5 w-3.5" />
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 shadow-xl">
          <button
            onClick={handleExportPdf}
            className="block w-full px-3 py-2 text-left text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            Como PDF
          </button>
          <button
            onClick={handleExportTxt}
            className="block w-full px-3 py-2 text-left text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            Como texto (.txt)
          </button>
        </div>
      )}
    </div>
  );
}
