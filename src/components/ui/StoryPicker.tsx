"use client";

import { useEffect, useRef, useState } from "react";
import { IconCheck, IconChevronDown } from "@/components/ui/icons";

export function StoryPicker({
  stories,
  value,
  onChange,
}: {
  stories: { id: string; title: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) searchRef.current?.focus();
  }, [isOpen]);

  const selected = stories.find((s) => s.id === value);
  const filtered = stories.filter((s) =>
    s.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-stone-50 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-stone-50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
          isOpen
            ? "border-orange-600 ring-2 ring-orange-600/30"
            : "border-stone-300 dark:border-stone-700 hover:border-stone-400 dark:hover:border-stone-600"
        }`}
      >
        <span className="truncate">{selected?.title ?? "Elegir historia..."}</span>
        <IconChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="animate-scale-in absolute z-20 mt-1.5 w-64 overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-xl ring-1 ring-black/5">
          <div className="border-b border-stone-200 dark:border-stone-800 p-2">
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar historia..."
              className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
          <div className="max-h-52 overflow-auto p-1">
            {filtered.length === 0 ? (
              <p className="px-2.5 py-2 text-xs text-stone-400">Ninguna historia coincide.</p>
            ) : (
              filtered.map((s) => {
                const isSelected = s.id === value;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onChange(s.id);
                      setIsOpen(false);
                      setQuery("");
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-orange-700/10 text-orange-700 dark:text-orange-500 font-medium"
                        : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                    }`}
                  >
                    <span className="truncate">{s.title}</span>
                    {isSelected && <IconCheck className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-500" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
