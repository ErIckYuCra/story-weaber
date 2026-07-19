// Bancos de fragmentos foneticos puramente esteticos (no pretenden ser un idioma
// real ni preciso linguisticamente) usados por el generador de nombres para crear
// combinaciones hibridas. Cada "paquete" representa el sabor sonoro de un pais o
// tradicion conocida; se pueden combinar libremente entre si.
export type PhoneticPack = {
  id: string;
  label: string;
  syllables: string[];
};

export const PHONETIC_PACKS: PhoneticPack[] = [
  {
    id: "japones",
    label: "Japonés",
    syllables: [
      "ka", "ki", "ku", "ke", "ko", "sa", "shi", "su", "se", "so", "ta", "chi", "tsu", "te", "to",
      "na", "ni", "nu", "ne", "no", "ha", "hi", "fu", "he", "ho", "ma", "mi", "mu", "me", "mo",
      "ya", "yu", "yo", "ra", "ri", "ru", "re", "ro", "wa", "za", "ji", "zu", "ryo", "sho", "ren",
      "mei", "yui", "kai", "sora", "yuki", "hana", "aki", "rin", "sen", "tao", "hiro", "nari",
      "suke", "kuro", "shiro", "haru", "natsu", "fuyu",
    ],
  },
  {
    id: "occidental",
    label: "Occidental / Fantasía",
    syllables: [
      "bran", "dor", "mor", "thal", "gwen", "al", "ed", "rick", "wil", "fred", "gray", "thorn",
      "wyn", "cor", "val", "ash", "bel", "cle", "dan", "fer", "gil", "hal", "ing", "jor", "kel",
      "lor", "mar", "nor", "os", "pel", "quin", "ros", "sten", "tor", "ul", "ven", "wex", "yor",
      "zan", "bri", "dra", "fen", "gar", "hol", "ith", "jen", "kor", "myr", "ona", "per", "ryn",
      "syl", "tris", "ara", "eri", "ora",
    ],
  },
  {
    id: "italiano",
    label: "Italiano",
    syllables: [
      "gio", "lia", "tto", "ella", "ino", "esco", "tore", "vio", "ari", "bel", "fio", "gia",
      "luc", "mar", "nio", "pao", "ric", "sil", "van", "zio", "ora", "eta", "ico", "onte", "ura",
      "etta", "ando", "enzo", "ela", "ippo", "asio", "ietro", "occo", "udio", "avio",
    ],
  },
  {
    id: "ruso",
    label: "Ruso",
    syllables: [
      "vla", "dor", "esh", "ova", "sky", "mir", "grad", "nya", "slav", "yev", "kova", "rin",
      "ushka", "dmi", "kris", "tya", "zna", "chek", "vosk", "rya", "nik", "ska", "tich", "gor",
      "osh", "rov", "ina", "ush", "zar", "volk", "dan", "tov", "lev",
    ],
  },
  {
    id: "frances",
    label: "Francés",
    syllables: [
      "aux", "elle", "ette", "ien", "oir", "eau", "mont", "bel", "lisse", "ric", "and", "onne",
      "ique", "eux", "ain", "ois", "ille", "erre", "ande", "once", "yon", "aire", "ance", "ond",
      "eur", "onde", "arde", "enne", "ure", "oix", "ouis",
    ],
  },
  {
    id: "aleman",
    label: "Alemán",
    syllables: [
      "burg", "stein", "mann", "rich", "wald", "heim", "fried", "gott", "hart", "brun", "dolf",
      "gard", "helm", "kurt", "land", "otto", "reich", "stadt", "ulf", "werner", "wolf", "zig",
      "berg", "dorf", "echt", "furt", "grun", "holz", "klaus", "norb", "rolf", "sig", "trud", "wil",
    ],
  },
  {
    id: "espanol",
    label: "Español",
    syllables: [
      "ez", "ito", "ita", "ela", "ando", "era", "oso", "illo", "car", "dor", "fer", "gon", "ico",
      "lupe", "mar", "nando", "ozo", "paz", "ram", "sol", "tero", "vega", "xime", "yago", "zar",
      "alo", "beto", "cho", "dero", "esta", "iago", "onso", "ubio", "ael", "erto",
    ],
  },
  {
    id: "griego",
    label: "Griego",
    syllables: [
      "os", "ia", "ios", "andra", "eon", "eus", "thea", "pol", "phon", "ory", "achi", "ides",
      "atos", "enia", "ippo", "kles", "lysi", "opel", "rhea", "tanos", "xen", "zosi", "chry",
      "dion", "ely", "iros", "krat", "leon", "myr", "nax", "phae", "dora", "nikos", "stratos", "theo",
    ],
  },
  {
    id: "arabe",
    label: "Árabe",
    syllables: [
      "al", "ir", "ah", "adi", "ade", "arif", "bin", "dar", "fay", "hak", "jam", "kar", "lat",
      "mun", "nas", "qir", "rash", "sal", "tar", "wad", "yas", "zah", "amir", "rif", "souk",
      "fiq", "him", "ith", "kad", "nur", "sha", "yad", "zim", "dine",
    ],
  },
  {
    id: "chino",
    label: "Chino",
    syllables: [
      "xi", "qi", "zhu", "yao", "min", "hua", "jing", "lin", "wei", "chen", "xiao", "feng",
      "jian", "ping", "hao", "yan", "tian", "long", "mei", "hong", "jun", "ling", "yue", "fang",
      "gang", "hui", "kai", "lei", "nan", "qing", "rui", "shan", "tao", "wen", "xin", "yun", "zhao",
    ],
  },
  {
    id: "nordico",
    label: "Nórdico",
    syllables: [
      "bjorn", "fen", "gun", "hild", "ing", "jok", "kel", "lof", "nor", "rag", "sig", "thor",
      "ulf", "vig", "yng", "ask", "brun", "dal", "eir", "fjor", "grim", "hall", "ivar", "jorn",
      "kar", "lund", "mund", "njal", "orn", "ragn", "skol", "tor", "vald", "wyk", "frey", "stein",
    ],
  },
  {
    id: "portugues",
    label: "Portugués",
    syllables: [
      "ao", "inho", "eira", "oso", "ela", "ito", "ando", "ares", "alva", "bel", "car", "dre",
      "fon", "gou", "hum", "jor", "lu", "mar", "nio", "ouro", "pai", "quei", "rez", "sil", "tavi",
      "urb", "vas", "xavi", "zel", "cost", "reis", "souz", "alv", "bento",
    ],
  },
];
