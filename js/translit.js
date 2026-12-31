// Official Bulgarian Law on Transliteration (Закон за транслитерацията, ДВ бр. 19/2009).
// Pure module with no DOM dependencies.

const BASE_MAP = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch",
  ш: "sh", щ: "sht", ъ: "a", ь: "y", ю: "yu", я: "ya",
};

const MULTI_MAP = [
  ["sht", "щ"], ["sh", "ш"], ["zh", "ж"], ["ch", "ч"],
  ["ts", "ц"], ["yu", "ю"], ["ya", "я"], ["ia", "ия"],
];

const SINGLE_REV = {
  a: "а", b: "б", c: "к", d: "д", e: "е", f: "ф", g: "г", h: "х",
  i: "и", j: "дж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п",
  q: "к", r: "р", s: "с", t: "т", u: "у", v: "в", w: "у", x: "кс",
  y: "й", z: "з",
};

const isUpper = (ch) => ch && ch === ch.toLocaleUpperCase("bg") && ch !== ch.toLocaleLowerCase("bg");
const isCyrillicLetter = (ch) => ch && Boolean(BASE_MAP[ch.toLocaleLowerCase("bg")]);

function matchCase(target, originalWord) {
  if (!originalWord) return target;
  const letters = [...originalWord].filter(isCyrillicLetter);
  if (letters.length > 1 && letters.every(isUpper)) return target.toUpperCase();
  if (isUpper(originalWord[0])) return target[0].toUpperCase() + target.slice(1);
  return target;
}

function formatMapped(mapped, char, nextChar, wordIsAllUpper) {
  if (!isUpper(char)) return mapped;
  if (mapped.length === 1) return mapped.toUpperCase();
  if (wordIsAllUpper || (nextChar && isUpper(nextChar))) return mapped.toUpperCase();
  return mapped[0].toUpperCase() + mapped.slice(1);
}

/**
 * Transliterates a Bulgarian text according to the Law on Transliteration.
 * Returns { text, appliedRules } where appliedRules lists notable rules triggered.
 */
export function transliterate(input) {
  const applied = new Set();
  const text = String(input ?? "").replace(/[а-яА-ЯёЁъЪьЬ]+/g, (word) => {
    const lower = word.toLocaleLowerCase("bg");
    const letters = [...word];
    const allUpper = letters.length > 1 && letters.every(isUpper);

    // Art. 5, para. 1: Official exception for "България"
    if (lower === "българия") {
      applied.add("bulgaria");
      return matchCase("bulgaria", word);
    }

    let out = "";
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const lc = ch.toLocaleLowerCase("bg");
      const next = word[i + 1];
      const nextLc = next ? next.toLocaleLowerCase("bg") : "";

      // Art. 5, para. 2: Word-final "-ия" -> "-ia" (e.g. София -> Sofia, Мария -> Maria)
      if (lc === "и" && nextLc === "я" && i + 2 === word.length) {
        applied.add("ia");
        const mapped = allUpper ? "IA" : isUpper(ch) ? "Ia" : "ia";
        out += mapped;
        i += 1;
        continue;
      }

      if (lc === "щ") applied.add("sht");
      if (lc === "ъ") applied.add("er_golyam");
      if (lc === "ь") applied.add("er_malak");
      if (lc === "ц") applied.add("ts");
      if (lc === "ж") applied.add("zh");
      if (lc === "ч") applied.add("ch");
      if (lc === "ш") applied.add("sh");
      if (lc === "ю") applied.add("yu");
      if (lc === "я") applied.add("ya");
      if (lc === "й") applied.add("y");

      const mapped = BASE_MAP[lc];
      out += mapped ? formatMapped(mapped, ch, next, allUpper) : ch;
    }
    return out;
  });

  return { text, appliedRules: [...applied] };
}

export function toSlug(input) {
  return transliterate(input)
    .text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function toSnakeCase(input) {
  return transliterate(input)
    .text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function toCamelCase(input) {
  const parts = transliterate(input)
    .text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return parts.map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join("");
}

/**
 * Best-effort reverse transliteration (Latin -> Cyrillic).
 * Inherently ambiguous (e.g. "a" could be "а" or "ъ").
 */
export function reverseTransliterate(input) {
  return String(input ?? "").replace(/[A-Za-z]+/g, (word) => {
    const lower = word.toLowerCase();
    const allUpper = word.length > 1 && word === word.toUpperCase();

    if (lower === "bulgaria") return allUpper ? "БЪЛГАРИЯ" : isUpper(word[0]) ? "България" : "българия";

    let out = "";
    let i = 0;
    while (i < word.length) {
      let matched = null;
      for (const [lat, cyr] of MULTI_MAP) {
        if (lower.startsWith(lat, i)) {
          // Only map "ia" -> "ия" at word end
          if (lat === "ia" && i + 2 !== word.length) continue;
          matched = [lat, cyr];
          break;
        }
      }
      if (matched) {
        const [lat, cyr] = matched;
        const firstIsUpper = word[i] !== word[i].toLowerCase();
        out += allUpper ? cyr.toLocaleUpperCase("bg") : firstIsUpper ? cyr[0].toLocaleUpperCase("bg") + cyr.slice(1) : cyr;
        i += lat.length;
      } else {
        const ch = word[i];
        const cyr = SINGLE_REV[ch.toLowerCase()] ?? ch;
        const isCap = ch !== ch.toLowerCase();
        out += allUpper ? cyr.toLocaleUpperCase("bg") : isCap ? cyr[0].toLocaleUpperCase("bg") + cyr.slice(1) : cyr;
        i += 1;
      }
    }
    return out;
  });
}

export const RULE_NOTES = {
  bulgaria: { code: "България → Bulgaria", note: "Официално изключение по чл. 5, ал. 1 от Закона за транслитерацията." },
  ia: { code: "-ия → -ia", note: "Буквосъчетанието „ия“ в края на думата се предава с „ia“ (чл. 5, ал. 2), напр. София → Sofia." },
  sht: { code: "щ → sht", note: "„щ“ се предава с трибуквеното „sht“." },
  er_golyam: { code: "ъ → a", note: "„ъ“ се предава с „a“, а не с „u“." },
  er_malak: { code: "ь → y", note: "„ь“ (обикновено в „ьо“) се предава с „y“ (напр. Гьоте → Gyote)." },
  ts: { code: "ц → ts", note: "„ц“ се предава с „ts“, а не с „c“." },
  zh: { code: "ж → zh", note: "„ж“ се предава с „zh“." },
  ch: { code: "ч → ch", note: "„ч“ се предава с „ch“." },
  sh: { code: "ш → sh", note: "„ш“ се предава с „sh“." },
  yu: { code: "ю → yu", note: "„ю“ се предава с „yu“, а не с „ju“." },
  ya: { code: "я → ya", note: "„я“ се предава с „ya“, а не с „ja“." },
  y: { code: "й → y", note: "„й“ се предава с „y“, а не с „j“ или „i“." },
};
