export const SCENE_STATUS_OPTIONS = [
  { value: "idea", label: "Idea" },
  { value: "borrador", label: "Borrador" },
  { value: "revisado", label: "Revisado" },
  { value: "final", label: "Final" },
] as const;

export const SCENE_STATUS_COLORS: Record<string, string> = {
  idea: "#a1a1aa",
  borrador: "#f59e0b",
  revisado: "#0ea5e9",
  final: "#10b981",
};

export function sceneStatusLabel(status: string): string {
  return SCENE_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}
