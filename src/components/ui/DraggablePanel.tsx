"use client";

import { useEffect, useRef, useState } from "react";
import { IconX } from "@/components/ui/icons";

type Position = { x: number; y: number };

function clampToViewport(pos: Position, width: number, height: number): Position {
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const maxY = Math.max(8, window.innerHeight - height - 8);
  return { x: Math.min(Math.max(pos.x, 8), maxX), y: Math.min(Math.max(pos.y, 8), maxY) };
}

export function DraggablePanel({
  storageKey,
  isOpen,
  onClose,
  title,
  width = 320,
  children,
}: {
  storageKey: string;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  width?: number;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const height = panelRef.current?.offsetHeight ?? 300;
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Position;
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          setPosition(clampToViewport(parsed, width, height));
          return;
        }
      } catch {
        // ignora un valor corrupto y cae al valor por defecto
      }
    }
    setPosition(
      clampToViewport(
        { x: window.innerWidth - width - 24, y: window.innerHeight - height - 88 },
        width,
        height,
      ),
    );
  }, [isOpen, storageKey, width]);

  function handleHeaderPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!position) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, originX: position.x, originY: position.y };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleHeaderPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const height = panelRef.current?.offsetHeight ?? 300;
    setPosition(
      clampToViewport(
        { x: dragRef.current.originX + dx, y: dragRef.current.originY + dy },
        width,
        height,
      ),
    );
  }

  function handleHeaderPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    setPosition((current) => {
      if (current) window.localStorage.setItem(storageKey, JSON.stringify(current));
      return current;
    });
  }

  if (!isOpen || !position) return null;

  return (
    <div
      ref={panelRef}
      style={{ position: "fixed", left: position.x, top: position.y, width }}
      className={`z-40 flex flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-4 shadow-2xl ${
        isDragging ? "" : "animate-scale-in"
      }`}
    >
      <div
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        className="flex items-center justify-between gap-2 cursor-grab select-none active:cursor-grabbing"
      >
        <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50">{title}</h3>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
          aria-label="Cerrar"
        >
          <IconX className="h-5 w-5" />
        </button>
      </div>
      {children}
    </div>
  );
}
