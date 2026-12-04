"use client";

import { useState, useSyncExternalStore } from "react";
import { IconMoon, IconSun } from "./icons";

const STORAGE_KEY = "sw-theme";
const noopSubscribe = () => () => {};

// Igual que useMounted en SidePanel.tsx: evita leer `document` durante el SSR
// sin disparar un setState dentro de un efecto.
function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function ThemeToggle() {
  const mounted = useMounted();
  const [override, setOverride] = useState<boolean | null>(null);
  const isDark = override ?? (mounted && document.documentElement.classList.contains("dark"));

  function toggle() {
    const next = !isDark;
    setOverride(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
  }

  if (!mounted) {
    return <div className="h-8 w-8 shrink-0" />;
  }

  return (
    <button
      onClick={toggle}
      className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      {isDark ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
    </button>
  );
}
