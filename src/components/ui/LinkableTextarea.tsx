"use client";

import { useState } from "react";
import { Linkified } from "@/components/write/EntityLinkedText";
import { IconPencil, IconCheck } from "@/components/ui/icons";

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

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (!isControlled) setInternalValue(e.target.value);
    onChange?.(e.target.value);
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => setIsEditing((v) => !v)}
        className="self-end flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-orange-700 dark:hover:text-orange-500 transition-colors"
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
      {!isEditing && (
        <div className={`whitespace-pre-wrap ${baseClass}`}>
          {currentValue ? <Linkified text={currentValue} /> : <span className="text-stone-400">Sin contenido todavía.</span>}
        </div>
      )}
      <textarea
        name={name}
        value={currentValue}
        onChange={handleChange}
        rows={rows}
        required={required}
        placeholder={placeholder}
        className={`${baseClass} ${!isEditing ? "hidden" : ""}`}
      />
    </div>
  );
}
