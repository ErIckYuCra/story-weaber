export type ConvertibleType =
  | "character"
  | "scene"
  | "act"
  | "era"
  | "theme"
  | "thread"
  | "world"
  | "event";

export const CONVERT_TYPE_OPTIONS: { value: ConvertibleType; label: string }[] = [
  { value: "character", label: "Personaje" },
  { value: "scene", label: "Escena" },
  { value: "act", label: "Acto" },
  { value: "era", label: "Era" },
  { value: "theme", label: "Tema" },
  { value: "thread", label: "Subtrama" },
  { value: "world", label: "Entrada de Mundo" },
  { value: "event", label: "Evento de backstory" },
];

export const CONVERT_TYPE_LABEL: Record<string, string> = Object.fromEntries(
  CONVERT_TYPE_OPTIONS.map((o) => [o.value, o.label]),
);
