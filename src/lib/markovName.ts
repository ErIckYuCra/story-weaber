// Generador de nombres por cadena de Markov (a nivel de carácter).
// Aprende qué letra suele seguir a cuál dentro de una lista de nombres reales.
//
// Con un solo modelo mezclado, el resultado a veces reconstruye por
// casualidad un nombre real completo (corpus chico = pocas alternativas en
// cada punto). Por eso `generateBlendedWord` alterna, letra por letra, entre
// dos modelos distintos: así el resultado mezcla de verdad los patrones
// fonéticos de ambas fuentes en cada punto, no solo al principio o al final.

const ORDER = 2;
const START = "^";
const END = "$";

type MarkovModel = Map<string, string[]>;

export function buildMarkovModel(words: string[]): MarkovModel {
  const model: MarkovModel = new Map();
  for (const word of words) {
    const padded = START.repeat(ORDER) + word.toLowerCase() + END;
    for (let i = ORDER; i < padded.length; i++) {
      const state = padded.slice(i - ORDER, i);
      const next = padded[i];
      const list = model.get(state);
      if (list) list.push(next);
      else model.set(state, [next]);
    }
  }
  return model;
}

function sample(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}

export function generateBlendedWord(
  modelA: MarkovModel,
  modelB: MarkovModel,
  sourceWords: string[],
  maxLen = 12,
): string {
  const usedWords = new Set(sourceWords.map((w) => w.toLowerCase()));

  for (let attempt = 0; attempt < 30; attempt++) {
    let state = START.repeat(ORDER);
    let result = "";
    for (let i = 0; i < maxLen; i++) {
      const primary = Math.random() < 0.5 ? modelA : modelB;
      const secondary = primary === modelA ? modelB : modelA;
      const options = primary.get(state) ?? secondary.get(state);
      if (!options || options.length === 0) break;
      const next = sample(options);
      if (next === END) break;
      result += next;
      state = (state + next).slice(-ORDER);
    }
    if (result.length >= 3 && !usedWords.has(result.toLowerCase())) {
      return result.charAt(0).toUpperCase() + result.slice(1);
    }
  }
  return sourceWords[Math.floor(Math.random() * sourceWords.length)];
}
