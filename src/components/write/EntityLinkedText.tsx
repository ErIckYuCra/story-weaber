"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { linkifyText, type LinkableEntity } from "@/lib/entityLinker";
import { addEntityAlias, createWorldEntryFromSelection } from "@/app/actions/entity-links";
import { IconX } from "@/components/ui/icons";

// `depth` es la profundidad real de anidamiento (0 = mención en el texto
// base, 1 = mención dentro de esa tarjeta, etc.) y viaja con la entrada —
// no se deriva de su posición en el arreglo, porque esa posición cambia
// cuando el tope de tarjetas recorta la más antigua.
type PopoverEntry = LinkableEntity & { x: number; y: number; depth: number };

type MentionStackApi = {
  entities: LinkableEntity[];
  storyId: string;
  openAt: (depth: number, entity: LinkableEntity, rect: DOMRect) => void;
  scheduleCloseFrom: (depth: number) => void;
  cancelScheduledClose: () => void;
  closeFrom: (depth: number) => void;
  linkSelectionToEntity: (entityType: "character" | "world", entityId: string, text: string) => Promise<void>;
  createWorldEntryFromText: (text: string) => Promise<{ id: string; title: string } | null>;
};

const MentionStackContext = createContext<MentionStackApi | null>(null);

// Hook para que cualquier textarea vinculable acceda al índice de entidades
// y a las acciones de vinculación sin necesidad de recibir storyId por props
// en cada uno de sus ~20 puntos de uso.
export function useMentionStack() {
  return useContext(MentionStackContext);
}

const POPOVER_WIDTH = 320;
const CLOSE_DELAY_MS = 200;
const MAX_CHAIN = 5;

export function MentionStackProvider({
  entities,
  storyId,
  children,
}: {
  entities: LinkableEntity[];
  storyId: string;
  children: ReactNode;
}) {
  const [stack, setStack] = useState<PopoverEntry[]>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popoversContainerRef = useRef<HTMLDivElement>(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeFrom = useCallback((depth: number) => {
    setStack((prev) => prev.filter((p) => p.depth < depth));
  }, []);

  const scheduleCloseFrom = useCallback(
    (depth: number) => {
      cancelScheduledClose();
      closeTimerRef.current = setTimeout(() => closeFrom(depth), CLOSE_DELAY_MS);
    },
    [cancelScheduledClose, closeFrom],
  );

  const openAt = useCallback(
    (depth: number, entity: LinkableEntity, rect: DOMRect) => {
      cancelScheduledClose();
      const x = Math.min(Math.max(8, rect.left), window.innerWidth - POPOVER_WIDTH - 8);
      const y = Math.min(rect.bottom + 6, window.innerHeight - 100);
      setStack((prev) => {
        const atDepth = prev.find((p) => p.depth === depth);
        if (atDepth?.id === entity.id) return prev;
        const kept = prev.filter((p) => p.depth < depth);
        const next = [...kept, { ...entity, x, y, depth }];
        // Tope estilo Crusader Kings: si se pasa del límite, se cierra la
        // más antigua (la primera de la cadena), no la que acabas de abrir.
        return next.length > MAX_CHAIN ? next.slice(next.length - MAX_CHAIN) : next;
      });
    },
    [cancelScheduledClose],
  );

  // Clic afuera cierra toda la cadena, pero sin bloquear el clic: no hay
  // fondo interceptor, solo se observa dónde cae el clic (igual que el
  // Select), así el texto o botón que abrió la mención sigue siendo clicable.
  useEffect(() => {
    if (stack.length === 0) return;
    function handleMouseDown(e: MouseEvent) {
      if (popoversContainerRef.current && !popoversContainerRef.current.contains(e.target as Node)) {
        closeFrom(0);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [stack.length, closeFrom]);

  const linkSelectionToEntity = useCallback(
    async (entityType: "character" | "world", entityId: string, text: string) => {
      await addEntityAlias(storyId, entityType, entityId, text);
    },
    [storyId],
  );

  const createWorldEntryFromText = useCallback(
    async (text: string) => {
      return createWorldEntryFromSelection(storyId, text);
    },
    [storyId],
  );

  return (
    <MentionStackContext.Provider
      value={{
        entities,
        storyId,
        openAt,
        scheduleCloseFrom,
        cancelScheduledClose,
        closeFrom,
        linkSelectionToEntity,
        createWorldEntryFromText,
      }}
    >
      {children}
      <div ref={popoversContainerRef}>
        {stack.map((entry) => (
          <div
            key={`${entry.depth}-${entry.id}`}
            onMouseEnter={cancelScheduledClose}
            onMouseLeave={() => scheduleCloseFrom(entry.depth)}
            style={{ position: "fixed", left: entry.x, top: entry.y, width: POPOVER_WIDTH, zIndex: 50 + entry.depth }}
            className="max-h-72 overflow-y-auto rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-3 shadow-2xl animate-scale-in"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-orange-700 dark:text-orange-500">
                {entry.type === "character" ? "Personaje" : "Mundo"}
              </span>
              <button
                onClick={() => closeFrom(entry.depth)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                aria-label="Cerrar"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mb-1 font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">
              {entry.name}
            </p>
            <p className="whitespace-pre-wrap font-serif text-xs leading-relaxed text-stone-600 dark:text-stone-300">
              <Linkified
                text={entry.description || "(sin descripción todavía)"}
                excludeId={entry.id}
                level={entry.depth + 1}
              />
            </p>
          </div>
        ))}
      </div>
    </MentionStackContext.Provider>
  );
}

export function Linkified({
  text,
  excludeId,
  level = 0,
}: {
  text: string;
  excludeId?: string;
  level?: number;
}) {
  const ctx = useContext(MentionStackContext);
  if (!ctx) return <>{text}</>;

  const segments = linkifyText(text, ctx.entities, excludeId);

  return (
    <>
      {segments.map((seg, i) =>
        seg.kind === "text" ? (
          <span key={i}>{seg.value}</span>
        ) : (
          <button
            key={i}
            type="button"
            onMouseEnter={(e) => {
              ctx!.openAt(level, seg.entity, (e.currentTarget as HTMLElement).getBoundingClientRect());
            }}
            onMouseLeave={() => ctx!.scheduleCloseFrom(level)}
            onFocus={(e) => {
              ctx!.openAt(level, seg.entity, (e.currentTarget as HTMLElement).getBoundingClientRect());
            }}
            onBlur={() => ctx!.scheduleCloseFrom(level)}
            className="rounded-sm underline decoration-dotted decoration-orange-500 underline-offset-2 text-orange-800 dark:text-orange-400 hover:decoration-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            {seg.value}
          </button>
        ),
      )}
    </>
  );
}
