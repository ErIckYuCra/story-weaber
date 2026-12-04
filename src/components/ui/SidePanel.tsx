"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@/components/ui/icons";

const noopSubscribe = () => () => {};

// Sirve solo para saber si ya estamos en el cliente (para el portal de abajo)
// sin disparar un setState dentro de un efecto ni desincronizar el HTML del SSR.
function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

type SidePanelProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

export function SidePanel({ isOpen, onClose, title, children }: SidePanelProps) {
  const mounted = useMounted();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    if (isOpen) document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  // Se monta en un portal a document.body: si el panel viviera dentro de un
  // ancestro con `transform` (p. ej. las tarjetas con hover:-translate-y),
  // ese ancestro se vuelve el contenedor de los `position: fixed` internos
  // y el panel queda encajonado ahí en vez de cubrir toda la pantalla.
  return createPortal(
    <div
      className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-stone-950/50 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-stone-50 dark:bg-stone-900 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${
          isOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-stone-800 px-5 py-4">
          <h2 className="min-w-0 break-words font-serif text-lg font-semibold text-stone-900 dark:text-stone-50">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
            aria-label="Cerrar"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
