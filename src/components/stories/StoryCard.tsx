"use client";

import { useState } from "react";
import Link from "next/link";
import { deleteStory } from "@/app/actions/stories";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconTrash } from "@/components/ui/icons";

type StoryCardProps = {
  id: string;
  title: string;
  description: string | null;
};

export function StoryCard({ id, title, description }: StoryCardProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="group relative rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 shadow-sm hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 dark:hover:border-orange-600 transition-all">
      <Link href={`/stories/${id}`} className="block">
        <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-50 pr-6">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400 line-clamp-2">
          {description || "Sin descripción todavía."}
        </p>
      </Link>
      <button
        onClick={() => setIsDeleteOpen(true)}
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40 focus-visible:ring-2 focus-visible:ring-red-400 transition-opacity"
        aria-label="Borrar historia"
        title="Borrar historia"
      >
        <IconTrash className="h-4 w-4" />
      </button>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Borrar historia"
        message={`¿Borrar "${title}" y todo su contenido (personajes, escenas, notas, etc.)? Esta acción no se puede deshacer.`}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteStory(id);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
