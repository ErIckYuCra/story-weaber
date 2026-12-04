"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Linkified, useMentionStack } from "@/components/write/EntityLinkedText";
import { IconPencil, IconCheck, IconLink, IconX, IconBulb } from "@/components/ui/icons";
import { getBoxPosition } from "@/lib/caretPosition";
import type { LinkableEntity } from "@/lib/entityLinker";

const MENTION_RESULTS_LIMIT = 6;
const MENTION_BOX_WIDTH = 256;

export function LinkableTextarea({
  name,
  defaultValue,
  value,
  onChange,
  rows = 5,
  required,
  placeholder,
  className,
}: {
  name?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  rows?: number;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const currentValue = isControlled ? value! : internalValue;
  // Si empieza vacío (p. ej. un formulario de creación) no tiene sentido
  // mostrar la vista de solo lectura primero — arranca editando.
  const [isEditing, setIsEditing] = useState(() => !currentValue.trim());
  const baseClass =
    className ??
    "rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2 text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-600";

  const mentionStack = useMentionStack();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaretRef = useRef<number | null>(null);

  const [mention, setMention] = useState<{ start: number; query: string } | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);

  const [selection, setSelection] = useState<{ start: number; end: number; text: string } | null>(null);
  const [isLinkMenuOpen, setIsLinkMenuOpen] = useState(false);
  const [linkQuery, setLinkQuery] = useState("");
  const [linkFeedback, setLinkFeedback] = useState<string | null>(null);

  const [mentionPos, setMentionPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (pendingCaretRef.current === null) return;
    const el = textareaRef.current;
    if (el) el.selectionStart = el.selectionEnd = pendingCaretRef.current;
    pendingCaretRef.current = null;
  }, [currentValue]);

  // Posiciona el dropdown de menciones justo debajo del cursor real dentro
  // del textarea (no debajo de toda la caja) — si no, en textareas altos
  // quedaba fuera de la vista y el usuario solo veía el menú nativo del
  // navegador al seleccionar texto.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!mention || !el) {
      setMentionPos(null);
      return;
    }
    setMentionPos(getBoxPosition(el, el.selectionStart, MENTION_BOX_WIDTH));
  }, [mention, currentValue]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    function handleScroll() {
      if (mention) setMentionPos(getBoxPosition(el!, el!.selectionStart, MENTION_BOX_WIDTH));
    }
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [mention]);

  function commitValue(nextValue: string) {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const nextValue = e.target.value;
    commitValue(nextValue);

    const cursor = e.target.selectionStart;
    const upToCursor = nextValue.slice(0, cursor);
    const match = /(?:^|\s)@([^\s@]*)$/.exec(upToCursor);
    if (match && mentionStack) {
      setMention({ start: cursor - match[1].length - 1, query: match[1] });
      setMentionIndex(0);
    } else {
      setMention(null);
    }
  }

  function handleSelect(e: React.SyntheticEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    if (mentionStack && el.selectionStart !== el.selectionEnd) {
      setSelection({
        start: el.selectionStart,
        end: el.selectionEnd,
        text: el.value.slice(el.selectionStart, el.selectionEnd),
      });
    } else {
      setSelection(null);
      setIsLinkMenuOpen(false);
    }
  }

  function insertMention(entity: LinkableEntity) {
    if (!mention) return;
    const el = textareaRef.current;
    const cursor = el ? el.selectionStart : mention.start + mention.query.length + 1;
    const before = currentValue.slice(0, mention.start);
    const after = currentValue.slice(cursor);
    const inserted = `${entity.name} `;
    pendingCaretRef.current = before.length + inserted.length;
    commitValue(before + inserted + after);
    setMention(null);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!mention) return;
    if (mentionResults.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setMentionIndex((i) => (i + 1) % mentionResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setMentionIndex((i) => (i - 1 + mentionResults.length) % mentionResults.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      insertMention(mentionResults[mentionIndex]);
    } else if (e.key === "Escape") {
      setMention(null);
    }
  }

  const mentionResults: LinkableEntity[] =
    mention && mentionStack
      ? mentionStack.entities
          .filter((entity) => {
            const q = mention.query.toLowerCase();
            if (!q) return true;
            return (
              entity.name.toLowerCase().includes(q) ||
              entity.aliases.some((a) => a.toLowerCase().includes(q))
            );
          })
          .slice(0, MENTION_RESULTS_LIMIT)
      : [];

  const linkResults: LinkableEntity[] = mentionStack
    ? mentionStack.entities
        .filter((entity) => {
          const q = linkQuery.toLowerCase();
          if (!q) return true;
          return (
            entity.name.toLowerCase().includes(q) ||
            entity.aliases.some((a) => a.toLowerCase().includes(q))
          );
        })
        .slice(0, MENTION_RESULTS_LIMIT)
    : [];

  async function handleLinkToEntity(entity: LinkableEntity) {
    if (!mentionStack || !selection) return;
    await mentionStack.linkSelectionToEntity(entity.type, entity.id, selection.text);
    setLinkFeedback(`Vinculado a "${entity.name}"`);
    setTimeout(() => {
      setLinkFeedback(null);
      setIsLinkMenuOpen(false);
    }, 1100);
  }

  async function handleCreateWorldEntry() {
    if (!mentionStack || !selection) return;
    const entry = await mentionStack.createWorldEntryFromText(selection.text);
    if (entry) {
      setLinkFeedback(`Entrada de mundo creada: "${entry.title}"`);
      setTimeout(() => {
        setLinkFeedback(null);
        setIsLinkMenuOpen(false);
      }, 1100);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        {isEditing && selection ? (
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setIsLinkMenuOpen((v) => !v)}
              className="flex items-center gap-1 rounded-full border border-orange-300 dark:border-orange-800 bg-stone-50 dark:bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-orange-700 dark:text-orange-500 shadow-sm hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors"
            >
              <IconLink className="h-3 w-3" /> Vincular selección
            </button>

            {isLinkMenuOpen && (
              <div className="absolute left-0 top-full z-20 mt-1 w-72 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-2 shadow-xl">
                {linkFeedback ? (
                  <p className="flex items-center gap-1.5 px-1 py-1 text-xs text-green-700 dark:text-green-500">
                    <IconCheck className="h-3.5 w-3.5" /> {linkFeedback}
                  </p>
                ) : (
                  <>
                    <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
                      <p className="truncate text-xs text-stone-500">“{selection.text}”</p>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setIsLinkMenuOpen(false)}
                        className="shrink-0 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                        aria-label="Cerrar"
                      >
                        <IconX className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      value={linkQuery}
                      onChange={(e) => setLinkQuery(e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                      placeholder="Buscar personaje o entrada de mundo..."
                      className="mb-1.5 w-full rounded-md border border-stone-200 dark:border-stone-700 bg-transparent px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                    <div className="max-h-40 overflow-y-auto">
                      {linkResults.length === 0 ? (
                        <p className="px-1 py-1 text-xs text-stone-400">Sin coincidencias.</p>
                      ) : (
                        linkResults.map((entity) => (
                          <button
                            key={entity.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleLinkToEntity(entity)}
                            className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                          >
                            <span className="truncate">→ {entity.name}</span>
                            <span className="shrink-0 text-[10px] uppercase tracking-wide text-stone-400">
                              {entity.type === "character" ? "Personaje" : "Mundo"}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="mt-1.5 border-t border-stone-100 dark:border-stone-800 pt-1.5">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleCreateWorldEntry}
                        className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-orange-700 dark:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors"
                      >
                        <IconBulb className="h-3.5 w-3.5 shrink-0" /> Crear entrada de mundo: “{selection.text}”
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => setIsEditing((v) => !v)}
          className="flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
        >
          {isEditing ? (
            <>
              <IconCheck className="h-3 w-3" /> Terminar edición
            </>
          ) : (
            <>
              <IconPencil className="h-3 w-3" /> Editar
            </>
          )}
        </button>
      </div>
      {!isEditing && (
        <div className={`whitespace-pre-wrap ${baseClass}`}>
          {currentValue ? <Linkified text={currentValue} /> : <span className="text-stone-400">Sin contenido todavía.</span>}
        </div>
      )}
      <div className={`relative ${!isEditing ? "hidden" : ""}`}>
        <textarea
          ref={textareaRef}
          name={name}
          value={currentValue}
          onChange={handleChange}
          onSelect={handleSelect}
          onKeyDown={handleKeyDown}
          onBlur={() =>
            setTimeout(() => {
              setMention(null);
              setSelection(null);
              setIsLinkMenuOpen(false);
            }, 150)
          }
          rows={rows}
          required={required}
          placeholder={placeholder}
          className={`w-full ${baseClass}`}
        />

        {mention && mentionResults.length > 0 && mentionPos && (
          <div
            style={{ top: mentionPos.top, left: mentionPos.left, width: MENTION_BOX_WIDTH }}
            className="absolute z-20 mt-1 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 shadow-xl"
          >
            {mentionResults.map((entity, i) => (
              <button
                key={entity.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertMention(entity);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm transition-colors ${
                  i === mentionIndex
                    ? "bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-400"
                    : "text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800"
                }`}
              >
                <span className="truncate">{entity.name}</span>
                <span className="shrink-0 text-[10px] uppercase tracking-wide text-stone-400">
                  {entity.type === "character" ? "Personaje" : "Mundo"}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
