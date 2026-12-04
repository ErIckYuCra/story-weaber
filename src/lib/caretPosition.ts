// Calcula la posición en píxeles (relativa al propio textarea) de un índice
// de caracter dentro de un <textarea>, usando la técnica del "div espejo":
// se clona la tipografía/caja del textarea en un div oculto, se inserta un
// <span> justo en ese índice y se mide su posición. Es la única forma
// confiable de saber dónde cae el cursor/selección dentro de un textarea
// (a diferencia de un input, no existe una API nativa para esto).
const MIRRORED_PROPERTIES = [
  "boxSizing",
  "width",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderStyle",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "fontStretch",
  "fontSize",
  "lineHeight",
  "fontFamily",
  "textAlign",
  "textTransform",
  "textIndent",
  "textDecoration",
  "letterSpacing",
  "wordSpacing",
  "tabSize",
] as const;

export type CaretBox = { top: number; left: number; height: number };

export function getCaretCoordinates(element: HTMLTextAreaElement, position: number): CaretBox {
  const div = document.createElement("div");
  document.body.appendChild(div);

  const computed = window.getComputedStyle(element);
  const style = div.style;

  style.position = "absolute";
  style.visibility = "hidden";
  style.whiteSpace = "pre-wrap";
  style.wordWrap = "break-word";
  style.top = "0";
  style.left = "-9999px";

  for (const prop of MIRRORED_PROPERTIES) {
    style[prop] = computed[prop];
  }

  div.textContent = element.value.substring(0, position);

  const span = document.createElement("span");
  // Un span vacío no tiene layout medible — se usa un placeholder mínimo.
  span.textContent = element.value.substring(position) || ".";
  div.appendChild(span);

  const coordinates: CaretBox = {
    top: span.offsetTop,
    left: span.offsetLeft,
    height: span.offsetHeight,
  };

  document.body.removeChild(div);
  return coordinates;
}

// Posición del caret/selección dentro del textarea, ya ajustada por scroll y
// acotada para no salirse del ancho visible del propio textarea.
export function getBoxPosition(
  element: HTMLTextAreaElement,
  index: number,
  boxWidth: number,
): { top: number; left: number } {
  const coords = getCaretCoordinates(element, index);
  const top = coords.top + coords.height - element.scrollTop;
  const maxLeft = Math.max(0, element.clientWidth - boxWidth);
  const left = Math.min(Math.max(0, coords.left - element.scrollLeft), maxLeft);
  return { top, left };
}
