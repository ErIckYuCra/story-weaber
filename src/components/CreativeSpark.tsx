"use client";

import { useState } from "react";
import { CHARACTER_QUESTIONS, COMPLICATIONS } from "@/lib/creativeSpark";
import { IconBulb, IconX, IconCheck } from "@/components/ui/icons";

type Mode = "personaje" | "complicacion";

function pickRandom(bank: string[], excluding: string | null): string {
  if (bank.length === 1) return bank[0];
  let pick = bank[Math.floor(Math.random() * bank.length)];
  while (pick === excluding) {
    pick = bank[Math.floor(Math.random() * bank.length)];
  }
  return pick;
}

export function CreativeSpark() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("personaje");
  const [prompt, setPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleNext(nextMode: Mode) {
    setMode(nextMode);
    const bank = nextMode === "personaje" ? CHARACTER_QUESTIONS : COMPLICATIONS;
    setPrompt(pickRandom(bank, prompt));
    setCopied(false);
  }

  function handleCopy() {
    if (!prompt) return;
    navigator.clipboard?.writeText(prompt).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-700 text-white shadow-lg hover:bg-orange-600 active:scale-95 transition-all"
        aria-label="Chispa creativa"
        title="Chispa creativa"
      >
        <IconBulb className="h-6 w-6" />
      </button>

      {isOpen && (
        <div className="animate-scale-in absolute bottom-full right-0 z-40 mb-2 flex w-80 flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              Chispa creativa
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="Cerrar"
            >
              <IconX className="h-5 w-5" />
            </button>
          </div>

          <div className="flex rounded-lg border border-stone-300 dark:border-stone-700 p-0.5">
            <button
              onClick={() => handleNext("personaje")}
              className={`flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "personaje"
                  ? "bg-orange-700 text-white"
                  : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
              }`}
            >
              Personaje
            </button>
            <button
              onClick={() => handleNext("complicacion")}
              className={`flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === "complicacion"
                  ? "bg-orange-700 text-white"
                  : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
              }`}
            >
              Complicación
            </button>
          </div>

          <p className="text-xs text-stone-400">
            {mode === "personaje"
              ? "Una pregunta para cuando te atoras desarrollando a alguien."
              : "Un empujón para sacudir una escena trabada."}
          </p>

          {prompt && (
            <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
              <p className="font-serif text-sm leading-relaxed text-stone-800 dark:text-stone-100">
                {prompt}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => handleNext(mode)}
              className="flex-1 rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
            >
              {prompt ? "Otra" : "Generar"}
            </button>
            {prompt && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm text-stone-600 dark:text-stone-300 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
              >
                {copied ? <IconCheck className="h-4 w-4" /> : "Copiar"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
