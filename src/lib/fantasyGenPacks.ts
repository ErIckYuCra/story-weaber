// Bancos de raíces fonéticas por "tono", usados para inventar nombres propios
// de lugares, objetos y facciones (sin plantillas tipo "Valle de X" — el
// resultado es siempre una sola palabra inventada, mezclando 1-2 tonos).
export type TonePack = {
  id: string;
  label: string;
  placeRoots: string[];
  objectRoots: string[];
  factionRoots: string[];
};

export const TONE_PACKS: TonePack[] = [
  {
    id: "luminoso",
    label: "Luminoso",
    placeRoots: [
      "Aurelin", "Solvane", "Meridal", "Calenne", "Isavel", "Norvelle", "Doralin", "Serevan",
      "Lyandra", "Amsolen", "Velmira", "Corvalen",
    ],
    objectRoots: [
      "Auralis", "Selvane", "Corivel", "Amaline", "Torvael", "Nerilan", "Vosalie", "Calrisen",
      "Meridine", "Solaven", "Ivarelle", "Denavel",
    ],
    factionRoots: [
      "Corvane", "Vestalen", "Amirath", "Solenne", "Halveron", "Tarvesin", "Merilane", "Anselve",
      "Doravin", "Silveren", "Corenval", "Astelin",
    ],
  },
  {
    id: "sombrio",
    label: "Sombrío",
    placeRoots: [
      "Vrekantor", "Zhalmuun", "Karvoth", "Dessarin", "Molkanar", "Threnavik", "Xandural",
      "Ossimere", "Kelvarok", "Bruxanth", "Malduren", "Skarovin",
    ],
    objectRoots: [
      "Nethrak", "Vorkaan", "Zhulvet", "Karnoth", "Dresivar", "Molkath", "Ossuran", "Threnak",
      "Vaskoreth", "Kelmuun", "Brixano", "Duvrekt",
    ],
    factionRoots: [
      "Vrekanor", "Zhalkoth", "Karvunis", "Dessivar", "Molkanet", "Threnvar", "Ossimund",
      "Xandreth", "Kelvorak", "Bruxanet", "Duvkarin", "Skarnuven",
    ],
  },
  {
    id: "salvaje",
    label: "Salvaje",
    placeRoots: [
      "Bravenor", "Vithara", "Ronvashi", "Tessalu", "Brekonda", "Yulvarin", "Astevor", "Mirendal",
      "Kovashen", "Talveri", "Onduraq", "Vethanor",
    ],
    objectRoots: [
      "Kravesh", "Vithanor", "Ronvaka", "Tessuran", "Brekavi", "Yulveth", "Astevar", "Mirenoth",
      "Kovashi", "Talvren", "Ondurek", "Vethami",
    ],
    factionRoots: [
      "Bravundi", "Vitharen", "Ronveska", "Tessalor", "Brekonar", "Yulvantis", "Astevun",
      "Mirendak", "Kovashun", "Talverin", "Onduraven", "Vethanis",
    ],
  },
  {
    id: "antiguo",
    label: "Antiguo",
    placeRoots: [
      "Valdrenor", "Eryndel", "Thalmiris", "Nerathis", "Karundor", "Aethelmar", "Ossuara",
      "Vaelthorin", "Kaldreth", "Umbrathil", "Ancerath", "Solmendor",
    ],
    objectRoots: [
      "Valdreth", "Erynmar", "Thalvenis", "Nerakor", "Karundel", "Aethelor", "Ossimel",
      "Vaelthir", "Kaldenor", "Umbrenor", "Ancerel", "Solmavik",
    ],
    factionRoots: [
      "Valdramor", "Erynthal", "Thalkoren", "Nerathion", "Karundis", "Aethelvar", "Ossumeren",
      "Vaelduris", "Kaldemar", "Umbravik", "Ancerandor", "Solmerath",
    ],
  },
];
