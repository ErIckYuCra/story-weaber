"use client";

import { useState, useTransition } from "react";
import { createRelationship, deleteRelationship, deleteRelationships } from "@/app/actions/relationships";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconX } from "@/components/ui/icons";

export type RelationshipItem = {
  id: string;
  label: string;
  mutual: boolean;
  characterAId: string;
  characterA: { id: string; name: string };
  characterBId: string;
  characterB: { id: string; name: string };
};

const DIRECTIONAL_SUGGESTIONS = [
  "hermano/a de", "aliado de", "rival de", "mentor de", "pareja de", "traicionó a",
];
const MUTUAL_SUGGESTIONS = ["amigos", "amigas", "aliados", "rivales", "hermanos", "pareja", "amantes", "enemigos"];

function formatNameList(names: string[]): string {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}

type DeleteTarget =
  | { kind: "single"; id: string; message: string }
  | { kind: "group"; ids: string[]; message: string };

export function RelationshipSection({
  storyId,
  characterId,
  characterName,
  allCharacters,
  relationships,
}: {
  storyId: string;
  characterId: string;
  characterName: string;
  allCharacters: { id: string; name: string }[];
  relationships: RelationshipItem[];
}) {
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isMutual, setIsMutual] = useState(false);
  const [, startTransition] = useTransition();
  const related = relationships.filter(
    (r) => r.characterAId === characterId || r.characterBId === characterId,
  );
  const otherCharacters = allCharacters.filter((c) => c.id !== characterId);

  const directionalRelated = related.filter((r) => !r.mutual);
  const mutualGroups = new Map<string, { label: string; ids: string[]; otherNames: string[] }>();
  for (const r of related.filter((r) => r.mutual)) {
    const isA = r.characterAId === characterId;
    const otherName = isA ? r.characterB.name : r.characterA.name;
    const key = r.label.trim().toLowerCase();
    const group = mutualGroups.get(key);
    if (group) {
      group.ids.push(r.id);
      group.otherNames.push(otherName);
    } else {
      mutualGroups.set(key, { label: r.label, ids: [r.id], otherNames: [otherName] });
    }
  }

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500 mb-2">
        Relaciones
      </h3>

      {(mutualGroups.size > 0 || directionalRelated.length > 0) && (
        <div className="mb-3 flex flex-col gap-2">
          {[...mutualGroups.values()].map((group) => (
            <div
              key={`group-${group.label}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-orange-200 dark:border-orange-900 bg-orange-50/50 dark:bg-orange-950/20 px-3 py-2 text-sm"
            >
              <span className="text-stone-700 dark:text-stone-200">
                <span className="font-medium">
                  {formatNameList([characterName, ...group.otherNames])}
                </span>{" "}
                son {group.label}
              </span>
              <button
                onClick={() =>
                  setDeleteTarget({
                    kind: "group",
                    ids: group.ids,
                    message: `¿Quitar la relación "${group.label}" entre ${formatNameList([characterName, ...group.otherNames])}?`,
                  })
                }
                className="shrink-0 text-stone-400 hover:text-red-500 transition-colors"
                aria-label="Borrar relación grupal"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
          ))}

          {directionalRelated.map((r) => {
            const isA = r.characterAId === characterId;
            const subjectName = isA ? characterName : r.characterA.name;
            const otherName = isA ? r.characterB.name : characterName;
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2 text-sm"
              >
                <span className="text-stone-700 dark:text-stone-200">
                  <span className="font-medium">{subjectName}</span> {r.label}{" "}
                  <span className="font-medium">{otherName}</span>
                </span>
                <button
                  onClick={() =>
                    setDeleteTarget({
                      kind: "single",
                      id: r.id,
                      message: `¿Borrar la relación "${subjectName} ${r.label} ${otherName}"?`,
                    })
                  }
                  className="shrink-0 text-stone-400 hover:text-red-500 transition-colors"
                  aria-label="Borrar relación"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {otherCharacters.length === 0 ? (
        <p className="text-sm text-stone-400">
          Crea otro personaje para poder definir relaciones.
        </p>
      ) : (
        <form
          action={createRelationship}
          className="flex flex-col gap-2 rounded-lg border border-stone-200 dark:border-stone-800 p-3"
        >
          <input type="hidden" name="storyId" value={storyId} />
          <input type="hidden" name="characterAId" value={characterId} />
          <input type="hidden" name="mutual" value={isMutual ? "on" : ""} />

          <label className="flex items-center gap-2 text-xs text-stone-500">
            <input
              type="checkbox"
              checked={isMutual}
              onChange={(e) => setIsMutual(e.target.checked)}
              className="rounded border-stone-300 dark:border-stone-700"
            />
            Relación mutua (ej. &quot;son amigos&quot;, no dirigida de uno a otro)
          </label>

          <div className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
            <span className="shrink-0">{isMutual ? "Son:" : `${characterName} es`}</span>
            <input
              name="label"
              required
              placeholder={isMutual ? "amigos" : "hermana de"}
              className="min-w-0 flex-1 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(isMutual ? MUTUAL_SUGGESTIONS : DIRECTIONAL_SUGGESTIONS).map((s) => (
              <button
                key={s}
                type="button"
                onClick={(e) => {
                  const input = e.currentTarget.form?.elements.namedItem("label") as HTMLInputElement | null;
                  if (input) input.value = s;
                }}
                className="rounded-full border border-stone-300 dark:border-stone-700 px-2.5 py-0.5 text-xs text-stone-600 dark:text-stone-300 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>

          <Select
            name="characterBId"
            options={otherCharacters.map((c) => ({ value: c.id, label: c.name }))}
          />
          <button
            type="submit"
            className="self-start text-sm font-medium text-orange-700 dark:text-orange-500 hover:underline"
          >
            + Agregar relación
          </button>
        </form>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Borrar relación"
        message={deleteTarget?.message ?? ""}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (deleteTarget.kind === "single") {
              startTransition(() => deleteRelationship(storyId, deleteTarget.id));
            } else {
              startTransition(() => deleteRelationships(storyId, deleteTarget.ids));
            }
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
