"use client";

import { useState } from "react";
import { NAME_PACKS, type NamePack } from "@/lib/namePacks";
import { TONE_PACKS, type TonePack } from "@/lib/fantasyGenPacks";
import { buildMarkovModel, generateBlendedWord } from "@/lib/markovName";
import { IconDice, IconX, IconCheck } from "@/components/ui/icons";

type Gender = "cualquiera" | "m" | "f";
type Category = "persona" | "lugar" | "objeto" | "faccion";

const CATEGORY_LABELS: Record<Category, string> = {
  persona: "Personas",
  lugar: "Lugares",
  objeto: "Objetos",
  faccion: "Facciones",
};

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickTwoDistinct<T extends { id: string }>(packs: T[]): [T, T] {
  if (packs.length === 1) return [packs[0], packs[0]];
  const first = pickFrom(packs);
  let second = pickFrom(packs);
  while (second.id === first.id) second = pickFrom(packs);
  return [first, second];
}

function generateInventedWord(
  tones: TonePack[],
  key: "placeRoots" | "objectRoots" | "factionRoots",
): string {
  const [a, b] = pickTwoDistinct(tones);
  return generateBlendedWord(
    buildMarkovModel(a[key]),
    buildMarkovModel(b[key]),
    [...a[key], ...b[key]],
  );
}

function generatePlaceName(tones: TonePack[]): string {
  return generateInventedWord(tones, "placeRoots");
}

function generateObjectName(tones: TonePack[]): string {
  return generateInventedWord(tones, "objectRoots");
}

function generateFactionName(tones: TonePack[]): string {
  return generateInventedWord(tones, "factionRoots");
}

function generateName(packs: NamePack[], gender: Gender): string {
  const useM = gender === "m" || (gender === "cualquiera" && Math.random() < 0.5);

  if (packs.length === 1) {
    const pack = packs[0];
    const firstName = pickFrom(useM ? pack.firstNamesM : pack.firstNamesF);
    const lastName = pickFrom(pack.lastNames);
    return `${firstName} ${lastName}`;
  }

  // Las dos culturas que se mezclan en este nombre — el nombre y el
  // apellido usan el mismo par, para que "sienta" a una sola persona.
  const [packA, packB] = pickTwoDistinct(packs);

  const firstWordsA = useM ? packA.firstNamesM : packA.firstNamesF;
  const firstWordsB = useM ? packB.firstNamesM : packB.firstNamesF;
  const firstName = generateBlendedWord(
    buildMarkovModel(firstWordsA),
    buildMarkovModel(firstWordsB),
    [...firstWordsA, ...firstWordsB],
  );

  const lastName = generateBlendedWord(
    buildMarkovModel(packA.lastNames),
    buildMarkovModel(packB.lastNames),
    [...packA.lastNames, ...packB.lastNames],
  );

  return `${firstName} ${lastName}`;
}

export function NameGenerator() {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<Category>("persona");
  const [activeIds, setActiveIds] = useState<string[]>(["peru"]);
  const [activeTones, setActiveTones] = useState<string[]>(["antiguo"]);
  const [gender, setGender] = useState<Gender>("cualquiera");
  const [names, setNames] = useState<string[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  function toggleId(id: string) {
    setActiveIds((current) => {
      if (current.includes(id)) {
        if (current.length === 1) return current; // al menos un país activo
        return current.filter((x) => x !== id);
      }
      return [...current, id];
    });
  }

  function toggleTone(id: string) {
    setActiveTones((current) => {
      if (current.includes(id)) {
        if (current.length === 1) return current; // al menos un tono activo
        return current.filter((x) => x !== id);
      }
      return [...current, id];
    });
  }

  function handleGenerate() {
    const batch = new Set<string>();
    let attempts = 0;

    if (category === "persona") {
      const packs = NAME_PACKS.filter((p) => activeIds.includes(p.id));
      while (batch.size < 8 && attempts < 50) {
        batch.add(generateName(packs, gender));
        attempts++;
      }
    } else {
      const tones = TONE_PACKS.filter((t) => activeTones.includes(t.id));
      const generator =
        category === "lugar"
          ? generatePlaceName
          : category === "objeto"
            ? generateObjectName
            : generateFactionName;
      while (batch.size < 8 && attempts < 50) {
        batch.add(generator(tones));
        attempts++;
      }
    }
    setNames([...batch]);
  }

  function handleCopy(name: string) {
    navigator.clipboard?.writeText(name).catch(() => {});
    setCopiedName(name);
    setTimeout(() => setCopiedName((current) => (current === name ? null : current)), 1200);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-700 text-white shadow-lg hover:bg-orange-600 active:scale-95 transition-all"
        aria-label="Generador de nombres"
        title="Generador de nombres"
      >
        <IconDice className="h-6 w-6" />
      </button>

      {isOpen && (
        <div className="animate-scale-in absolute bottom-full right-0 z-40 mb-2 flex w-80 flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              Generador de nombres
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
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCategory(c);
                  setNames([]);
                }}
                className={`flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                  category === c
                    ? "bg-orange-700 text-white"
                    : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-200"
                }`}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>

          {category === "persona" ? (
            <>
              <p className="text-xs text-stone-400">
                Aprende de nombres y apellidos reales, de uso actual, por país. Marca un solo país
                para nombres reales tal cual; marca dos o más y teje sus sonidos letra a letra para
                crear nombres nuevos y creíbles, no inventados de la nada.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {NAME_PACKS.map((pack) => (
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
                <span className="text-xs text-stone-500">Género:</span>
                {(["cualquiera", "m", "f"] as Gender[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      gender === g
                        ? "border-orange-700 bg-orange-700 text-white"
                        : "border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                    }`}
                  >
                    {g === "cualquiera" ? "Cualquiera" : g === "m" ? "Masculino" : "Femenino"}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-stone-400">
                {category === "lugar"
                  ? "Nombres de lugares fantásticos: ciudades, regiones y accidentes geográficos."
                  : category === "objeto"
                    ? "Nombres de objetos y artefactos con carga simbólica."
                    : "Nombres de órdenes, gremios y otras organizaciones."}{" "}
                Marca uno o más tonos y mézclalos.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {TONE_PACKS.map((tone) => (
                  <button
                    key={tone.id}
                    onClick={() => toggleTone(tone.id)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      activeTones.includes(tone.id)
                        ? "border-orange-700 bg-orange-700 text-white"
                        : "border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                    }`}
                  >
                    {tone.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            onClick={handleGenerate}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 active:scale-[0.98] transition-all"
          >
            <IconDice className="h-4 w-4" /> Generar nombres
          </button>

          {names.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {names.map((name) => (
                <button
                  key={name}
                  onClick={() => handleCopy(name)}
                  title="Click para copiar"
                  className="flex items-center gap-1 rounded-full border border-stone-300 dark:border-stone-700 px-2.5 py-1 text-sm text-stone-700 dark:text-stone-200 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
                >
                  {copiedName === name ? (
                    <>
                      <IconCheck className="h-3.5 w-3.5" /> Copiado
                    </>
                  ) : (
                    name
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
