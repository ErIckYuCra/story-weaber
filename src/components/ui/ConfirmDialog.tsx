"use client";

import { createPortal } from "react-dom";

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Borrar",
  danger = true,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        onClick={onCancel}
        className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px]"
      />
      <div className="animate-scale-in relative w-full max-w-sm rounded-xl bg-stone-50 dark:bg-stone-900 p-5 shadow-2xl ring-1 ring-black/5">
        <h3 className="text-base font-semibold text-stone-900 dark:text-stone-50">{title}</h3>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:ring-2 focus-visible:ring-stone-400 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium text-white focus-visible:ring-2 transition-colors ${
              danger
                ? "bg-red-600 hover:bg-red-500 focus-visible:ring-red-400"
                : "bg-orange-700 hover:bg-orange-600 focus-visible:ring-orange-500"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
