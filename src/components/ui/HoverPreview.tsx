"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@/components/ui/icons";

type HoverPreviewApi = {
  activeId: string | null;
  rect: DOMRect | null;
  open: (id: string, rect: DOMRect) => void;
  close: () => void;
};

const HoverPreviewContext = createContext<HoverPreviewApi | null>(null);

export function HoverPreviewProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const open = useCallback((id: string, r: DOMRect) => {
    setActiveId(id);
    setRect(r);
  }, []);

  const close = useCallback(() => {
    setActiveId(null);
    setRect(null);
  }, []);

  return (
    <HoverPreviewContext.Provider value={{ activeId, rect, open, close }}>
      {children}
    </HoverPreviewContext.Provider>
  );
}

export function useHoverPreview() {
  return useContext(HoverPreviewContext);
}

const MARGIN = 12;
const MAX_POPOVER_HEIGHT = 420;

export function HoverPreviewPortal({
  rect,
  width = 320,
  onClose,
  children,
}: {
  rect: DOMRect;
  width?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const popoverRef = useRef<HTMLDivElement>(null);

  // Clic afuera cierra la tarjeta, pero sin bloquear el clic mismo: no hay
  // fondo interceptor, solo se observa dónde caen los clics (igual que el
  // Select ya hace), así el elemento que abrió la tarjeta sigue siendo
  // clicable (por ejemplo el lápiz de "editar").
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  const left = Math.min(Math.max(MARGIN, rect.left), window.innerWidth - width - MARGIN);
  const spaceBelow = window.innerHeight - rect.bottom - MARGIN;
  const spaceAbove = rect.top - MARGIN;
  const openUpward = spaceBelow < 200 && spaceAbove > spaceBelow;
  const available = openUpward ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(160, Math.min(available, MAX_POPOVER_HEIGHT));
  const top = openUpward ? Math.max(MARGIN, rect.top - 6 - maxHeight) : rect.bottom + 6;

  return createPortal(
    <div
      ref={popoverRef}
      style={{ position: "fixed", left, top, width, maxHeight, zIndex: 45 }}
      className="animate-scale-in overflow-y-auto rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-3 pr-7 shadow-2xl text-xs text-stone-600 dark:text-stone-300"
    >
      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
        aria-label="Cerrar"
      >
        <IconX className="h-3.5 w-3.5" />
      </button>
      {children}
    </div>,
    document.body,
  );
}
