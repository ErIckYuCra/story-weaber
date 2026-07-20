"use client";

import { useEffect, useState, useTransition } from "react";
import { getTrash, restoreTrashItem, purgeTrashItem, type TrashType } from "@/app/actions/trash";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const TYPE_LABELS: Record<TrashType, string> = {
  character: "Personajes",
  act: "Actos",
  scene: "Escenas",
  note: "Notas",
  world: "Mundo",
  thread: "Hilos argumentales",
  era: "Eras",
  event: "Eventos",
  chapter: "Capítulos",
  theme: "Temas",
};

type TrashData = Awaited<ReturnType<typeof getTrash>>;

export function TrashPanel({ storyId, isOpen }: { storyId: string; isOpen: boolean }) {
  const [data, setData] = useState<TrashData | null>(null);
  const [isPending, startTransition] = useTransition();
  const [purgeTarget, setPurgeTarget] = useState<{ type: TrashType; id: string; label: string } | null>(
    null,
  );

  useEffect(() => {
    if (isOpen) {
      getTrash(storyId).then(setData);
    }
  }, [isOpen, storyId]);

  function refresh() {
    getTrash(storyId).then(setData);
  }

  function handleRestore(type: TrashType, id: string) {
    startTransition(async () => {
      await restoreTrashItem(storyId, type, id);
      refresh();
    });
  }

  function handlePurge() {
    if (!purgeTarget) return;
    const { type, id } = purgeTarget;
    setPurgeTarget(null);
    startTransition(async () => {
      await purgeTrashItem(storyId, type, id);
      refresh();
    });
  }

  const entries = data
    ? (Object.keys(TYPE_LABELS) as TrashType[])
        .map((type) => ({ type, items: data[type] }))
        .filter((group) => group.items.length > 0)
    : [];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs text-stone-400">
        Lo que borres se queda aquí hasta que lo elimines definitivamente, para que nunca pierdas
        algo por accidente.
      </p>

      {data === null ? (
        <p className="text-sm text-stone-400">Cargando…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-stone-400">La papelera está vacía.</p>
      ) : (
        entries.map((group) => (
          <div key={group.type} className="flex flex-col gap-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              {TYPE_LABELS[group.type]}
            </h3>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-stone-700 dark:text-stone-200 font-serif">
                    {item.label}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      disabled={isPending}
                      onClick={() => handleRestore(group.type, item.id)}
                      className="text-xs font-medium text-orange-700 dark:text-orange-500 hover:underline disabled:opacity-50"
                    >
                      Restaurar
                    </button>
                    <button
                      disabled={isPending}
                      onClick={() => setPurgeTarget({ type: group.type, id: item.id, label: item.label })}
                      className="text-xs font-medium text-red-600 dark:text-red-500 hover:underline disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <ConfirmDialog
        isOpen={!!purgeTarget}
        title="Eliminar definitivamente"
        message={`"${purgeTarget?.label}" se borrará para siempre y no podrá recuperarse. ¿Continuar?`}
        confirmLabel="Eliminar para siempre"
        onConfirm={handlePurge}
        onCancel={() => setPurgeTarget(null)}
      />
    </div>
  );
}
