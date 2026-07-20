export const NOTE_CATEGORY_OPTIONS = [
  { value: "idea", label: "Idea" },
  { value: "duda", label: "Duda" },
  { value: "investigacion", label: "Investigación" },
  { value: "recordatorio", label: "Recordatorio" },
] as const;

export const NOTE_CATEGORY_COLORS: Record<string, string> = {
  idea: "#f59e0b",
  duda: "#ef4444",
  investigacion: "#0ea5e9",
  recordatorio: "#8b5cf6",
};

export function noteCategoryLabel(category: string): string {
  return NOTE_CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? category;
}
