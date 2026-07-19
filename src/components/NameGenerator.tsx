"use client";

import { useState } from "react";
import { PHONETIC_PACKS, type PhoneticPack } from "@/lib/phoneticPacks";

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

function isVowel(ch: string): boolean {
  return VOWELS.has(ch.toLowerCase());
}

// cuenta cuantas consonantes quedan seguidas al unir dos silabas, para evitar
// combinaciones que traben la lectura (ej. "burg" + "vlan" = "rgvl")
function boundaryConsonantRun(prev: string, next: string): number {
  let count = 0;
  for (let i = prev.length - 1; i >= 0 && !isVowel(prev[i]); i--) count++;
  for (let i = 0; i < next.length && !isVowel(next[i]); i++) count++;
  return count;
}

function pickSyllable(pools: PhoneticPack[], previous: string | null): string {
  let candidate = "";
  for (let attempt = 0; attempt < 8; attempt++) {
    const pool = pools[Math.floor(Math.random() * pools.length)];
    candidate = pool.syllables[Math.floor(Math.random() * pool.syllables.length)];
    const isRepeat = previous !== null && candidate.toLowerCase() === previous.toLowerCase();
    const consonantRun = previous ? boundaryConsonantRun(previous, candidate) : 0;
    if (!isRepeat && consonantRun <= 3) return candidate;
  }
  return candidate;
}

function generateName(activeIds: string[], syllableCount: number): string {
  const pools = PHONETIC_PACKS.filter((p) => activeIds.includes(p.id));
  let name = "";
  let previous: string | null = null;
  for (let i = 0; i < syllableCount; i++) {
    const syllable = pickSyllable(pools, previous);
    name += syllable;
    previous = syllable;
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function NameGenerator() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIds, setActiveIds] = useState<string[]>(["japones", "occidental"]);
  const [syllableCount, setSyllableCount] = useState(2);
  const [names, setNames] = useState<string[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  function toggleId(id: string) {
    setActiveIds((current) => {
      if (current.includes(id)) {
        if (current.length === 1) return current; // al menos un idioma activo
        return current.filter((x) => x !== id);
      }
      return [...current, id];
    });
  }

  function handleGenerate() {
    const batch = new Set<string>();
    let attempts = 0;
    while (batch.size < 8 && attempts < 50) {
      batch.add(generateName(activeIds, syllableCount));
      attempts++;
    }
    setNames([...batch]);
  }

  function handleCopy(name: string) {
    navigator.clipboard?.writeText(name).catch(() => {});
    setCopiedName(name);
    setTimeout(() => setCopiedName((current) => (current === name ? null : current)), 1200);
  }

  return (
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="fixed bottom-5 right-24 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-orange-700 text-white shadow-lg hover:bg-orange-600 active:scale-95 transition-all"
        aria-label="Generador de nombres"
        title="Generador de nombres"
      >
        🎲
      </button>

      {isOpen && (
        <div className="animate-scale-in fixed bottom-20 right-24 z-40 flex w-80 flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              Generador de nombres
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-lg leading-none text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
          <p className="text-xs text-stone-400">
            Elige una o varias tradiciones fonéticas y combínalas para crear nombres híbridos —
            sirve para personajes, lugares o artefactos.
          </p>

          <div className="flex flex-wrap gap-1.5">
            {PHONETIC_PACKS.map((pack) => (
              <button
                key={pack.id}
                onClick={() => toggleId(pack.id)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  activeIds.includes(pack.id)
                    ? "border-orange-700 bg-orange-700 text-white"
                    : "border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                }`}
              >
                {pack.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500">Sílabas:</span>
            {[2, 3].map((n) => (
              <button
                key={n}
                onClick={() => setSyllableCount(n)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  syllableCount === n
                    ? "border-orange-700 bg-orange-700 text-white"
                    : "border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <button
            onClick={handleGenerate}
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
          >
            🎲 Generar nombres
          </button>

          {names.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {names.map((name) => (
                <button
                  key={name}
                  onClick={() => handleCopy(name)}
                  title="Click para copiar"
                  className="rounded-full border border-stone-300 dark:border-stone-700 px-2.5 py-1 text-sm text-stone-700 dark:text-stone-200 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
                >
                  {copiedName === name ? "✓ Copiado" : name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
