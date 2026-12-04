"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconCheck } from "@/components/ui/icons";

const MENU_MAX_HEIGHT = 240; // debe coincidir con max-h-60

export function Select({
  name,
  defaultValue,
  value,
  onChange,
  options,
}: {
  name?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue ?? options[0]?.value ?? "");
  const currentValue = isControlled ? value : internalValue;
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isOpen || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setOpenUpward(spaceBelow < MENU_MAX_HEIGHT && spaceAbove > spaceBelow);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function selectOption(nextValue: string) {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    setIsOpen(false);
  }

  const selectedOption = options.find((o) => o.value === currentValue);

  return (
    <div ref={containerRef} className="relative">
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-stone-50 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-stone-50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
          isOpen
            ? "border-orange-600 ring-2 ring-orange-600/30"
            : "border-stone-300 dark:border-stone-700 hover:border-stone-400 dark:hover:border-stone-600"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <svg
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <div
          className={`animate-scale-in absolute z-20 max-h-60 w-full min-w-max overflow-auto rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-1 shadow-xl ring-1 ring-black/5 ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((o) => {
            const isSelected = o.value === currentValue;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => selectOption(o.value)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                  isSelected
                    ? "bg-orange-700/10 text-orange-700 dark:text-orange-500 font-medium"
                    : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <span className="truncate">{o.label}</span>
                {isSelected && <IconCheck className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
