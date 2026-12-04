"use client";

import { useMemo, useState } from "react";
import { useMentionStack } from "@/components/write/EntityLinkedText";
import { previewReferenceReplacement, applyReferenceReplacement } from "@/app/actions/reference-replace";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconCheck } from "@/components/ui/icons";

type Mode = "existing" | "new";

export function ReplaceReferenceForm() {
  const mentionStack = useMentionStack();
  const entities = mentionStack?.entities ?? [];

  const [entityId, setEntityId] = useState("");
  const [searchText, setSearchText] = useState("");
  const [mode, setMode] = useState<Mode>("existing");
  const [targetAlias, setTargetAlias] = useState("");
  const [newText, setNewText] = useState("");

  const [count, setCount] = useState<number | null>(null);
  const [isCounting, setIsCounting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const entity = entities.find((e) => e.id === entityId) ?? null;
  const entityTexts = useMemo(() => (entity ? [entity.name, ...entity.aliases] : []), [entity]);

  const replacement = mode === "existing" ? targetAlias : newText.trim();

  const otherTexts = useMemo(
    () => entityTexts.filter((t) => t.toLowerCase() !== searchText.toLowerCase()),
    [entityTexts, searchText],
  );

  function resetCount() {
    setCount(null);
    setFeedback(null);
  }

  function handleEntityChange(id: string) {
    setEntityId(id);
    setSearchText("");
    setTargetAlias("");
    setNewText("");
    resetCount();
  }

  function handleSearchChange(text: string) {
    setSearchText(text);
    setTargetAlias("");
    resetCount();
  }

  async function handleCount() {
    if (!mentionStack || !searchText || !replacement) return;
    setIsCounting(true);
    resetCount();
    const result = await previewReferenceReplacement(mentionStack.storyId, searchText, replacement);
    setCount(result);
    setIsCounting(false);
  }

  async function handleApply() {
    if (!mentionStack || !searchText || !replacement || !entity) return;
    setIsApplying(true);
    const aliasTarget = mode === "new" ? { entityType: entity.type, entityId: entity.id } : undefined;
    const result = await applyReferenceReplacement(mentionStack.storyId, searchText, replacement, aliasTarget);
    setIsApplying(false);
    setIsConfirmOpen(false);
    setCount(0);
    setFeedback(`Se reemplazaron ${result} apariciones de "${searchText}" por "${replacement}".`);
  }

  if (!mentionStack) return null;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-stone-400">
        Reemplaza todas las apariciones de un nombre o alias por otro texto en toda la historia
        (personajes, escenas, notas, mundo, actos, eras, eventos, hilos, temas y capítulos).
      </p>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Personaje o entrada de mundo
        </label>
        <Select
          value={entityId}
          onChange={handleEntityChange}
          options={[
            { value: "", label: "Elige uno..." },
            ...entities.map((e) => ({
              value: e.id,
              label: `${e.name} (${e.type === "character" ? "Personaje" : "Mundo"})`,
            })),
          ]}
        />
      </div>

      {entity && (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
              Texto actual a reemplazar
            </label>
            <Select
              value={searchText}
              onChange={handleSearchChange}
              options={[
                { value: "", label: "Elige un nombre o alias..." },
                ...entityTexts.map((t) => ({ value: t, label: t })),
              ]}
            />
          </div>

          {searchText && (
            <>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700 dark:text-stone-300">
                  Reemplazar por
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("existing");
                      resetCount();
                    }}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      mode === "existing"
                        ? "border-orange-600 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-400"
                        : "border-stone-300 dark:border-stone-700 text-stone-500 hover:bg-stone-50 dark:hover:bg-stone-800"
                    }`}
                  >
                    Un alias ya existente
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("new");
                      resetCount();
                    }}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      mode === "new"
                        ? "border-orange-600 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-400"
                        : "border-stone-300 dark:border-stone-700 text-stone-500 hover:bg-stone-50 dark:hover:bg-stone-800"
                    }`}
                  >
                    Un texto nuevo (y vincularlo)
                  </button>
                </div>
              </div>

              {mode === "existing" ? (
                otherTexts.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    Esta entidad todavía no tiene otro alias. Agrégale uno primero, o usa &ldquo;Un texto nuevo&rdquo;.
                  </p>
                ) : (
                  <Select
                    value={targetAlias}
                    onChange={(v) => {
                      setTargetAlias(v);
                      resetCount();
                    }}
                    options={[
                      { value: "", label: "Elige un alias..." },
                      ...otherTexts.map((t) => ({ value: t, label: t })),
                    ]}
                  />
                )
              ) : (
                <input
                  value={newText}
                  onChange={(e) => {
                    setNewText(e.target.value);
                    resetCount();
                  }}
                  placeholder="Nuevo texto (se agregará como alias de esta entidad)"
                  className="rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              )}

              {feedback ? (
                <p className="flex items-center gap-1.5 text-sm text-green-700 dark:text-green-500">
                  <IconCheck className="h-4 w-4 shrink-0" /> {feedback}
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleCount}
                    disabled={!replacement || isCounting}
                    className="self-start rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-50 transition-colors"
                  >
                    {isCounting ? "Buscando..." : "Contar apariciones"}
                  </button>

                  {count !== null && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
                      <span className="text-sm text-stone-600 dark:text-stone-300">
                        {count === 0
                          ? `No se encontraron apariciones de "${searchText}".`
                          : `Se encontraron ${count} apariciones de "${searchText}".`}
                      </span>
                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => setIsConfirmOpen(true)}
                          className="shrink-0 rounded-lg bg-orange-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-600 transition-colors"
                        >
                          Reemplazar
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Reemplazar en toda la historia"
        message={`¿Reemplazar las ${count ?? 0} apariciones de "${searchText}" por "${replacement}" en toda la historia? Esta acción no se puede deshacer.`}
        confirmLabel={isApplying ? "Reemplazando..." : "Reemplazar"}
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={handleApply}
      />
    </div>
  );
}
