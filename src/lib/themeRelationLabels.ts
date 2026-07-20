export const THEME_RELATION_LABELS = [
  {
    value: "contradice a",
    hint: "Tensión directa: lo que uno defiende, el otro lo niega o pone en riesgo.",
  },
  {
    value: "es una variante de",
    hint: "Es una versión más específica o personal del mismo tema más amplio.",
  },
  {
    value: "es la otra cara de",
    hint: "Dos caras de la misma pregunta — una dualidad, no un enfrentamiento.",
  },
  {
    value: "intensifica a",
    hint: "Conforme avanza la historia, uno agrava o profundiza al otro.",
  },
  {
    value: "prepara a",
    hint: "Uno siembra el terreno (una idea, una duda) para que el otro emerja después.",
  },
  {
    value: "resuelve a",
    hint: "Uno ofrece la respuesta o resolución a la pregunta que plantea el otro.",
  },
  {
    value: "es un eco de",
    hint: "El mismo patrón o motivo reaparece en otro contexto, sin ser lo mismo.",
  },
  {
    value: "cuestiona a",
    hint: "Pone en duda la validez del otro sin llegar a contradecirlo del todo.",
  },
] as const;

export type ThemeRelationLabel = (typeof THEME_RELATION_LABELS)[number]["value"];

export function themeRelationHint(label: string): string | undefined {
  return THEME_RELATION_LABELS.find((l) => l.value === label)?.hint;
}
