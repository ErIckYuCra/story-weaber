"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { importStoryData } from "@/app/actions/backup";
import { IconUpload } from "@/components/ui/icons";

export function ImportStoryButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setIsImporting(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const result = await importStoryData(json);
      if (result.ok) {
        router.push(`/stories/${result.storyId}`);
      } else {
        setError(result.error);
      }
    } catch {
      setError("No se pudo leer el archivo. ¿Es un respaldo válido de Story Weaver?");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={() => inputRef.current?.click()}
        disabled={isImporting}
        className="flex items-center gap-2 rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
      >
        <IconUpload className="h-4 w-4" /> {isImporting ? "Importando…" : "Importar historia"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json"
        onChange={handleFile}
        className="hidden"
      />
      {error && <p className="max-w-xs text-right text-xs text-red-600 dark:text-red-500">{error}</p>}
    </div>
  );
}
