"use client";

import { useState } from "react";

export function useTextDrop(onDropText: (text: string) => void) {
  const [isDragOver, setIsDragOver] = useState(false);

  function onDragOver(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("text/plain")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDragOver(true);
  }

  function onDragLeave() {
    setIsDragOver(false);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const text = e.dataTransfer.getData("text/plain");
    if (text.trim()) onDropText(text);
  }

  return { isDragOver, onDragOver, onDragLeave, onDrop };
}
