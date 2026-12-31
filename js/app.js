import { RULE_NOTES, reverseTransliterate, toCamelCase, toSlug, toSnakeCase, transliterate } from "./translit.js";

const $ = (id) => document.getElementById(id);
const source = $("source");
const output = $("output");
const rulesSection = $("rules-section");
const rulesList = $("rules-list");
const devFormats = $("dev-formats");
const revNote = $("rev-note");

const LETTERS = [
  ["а", "a"], ["б", "b"], ["в", "v"], ["г", "g"], ["д", "d"], ["е", "e"],
  ["ж", "zh"], ["з", "z"], ["и", "i"], ["й", "y"], ["к", "k"], ["л", "l"],
  ["м", "m"], ["н", "n"], ["о", "o"], ["п", "p"], ["р", "r"], ["с", "s"],
  ["т", "t"], ["у", "u"], ["ф", "f"], ["х", "h"], ["ц", "ts"], ["ч", "ch"],
  ["ш", "sh"], ["щ", "sht"], ["ъ", "a"], ["ь", "y"], ["ю", "yu"], ["я", "ya"],
];

let dir = "bg2lat";

function render() {
  const val = source.value;
  if (dir === "bg2lat") {
    const { text, appliedRules } = transliterate(val);
    output.value = text;
    $("out-slug").textContent = toSlug(val) || "—";
    $("out-snake").textContent = toSnakeCase(val) || "—";
    $("out-camel").textContent = toCamelCase(val) || "—";
    devFormats.hidden = false;
    revNote.hidden = true;

    if (appliedRules.length) {
      rulesSection.hidden = false;
      rulesList.replaceChildren(
        ...appliedRules.map((id) => {
          const li = document.createElement("li");
          const code = document.createElement("code");
          code.textContent = RULE_NOTES[id].code;
          li.append(code, RULE_NOTES[id].note);
          return li;
        }),
      );
    } else {
      rulesSection.hidden = true;
    }
  } else {
    output.value = reverseTransliterate(val);
    devFormats.hidden = true;
    revNote.hidden = false;
    rulesSection.hidden = true;
  }
}

for (const btn of document.querySelectorAll("[data-dir]")) {
  btn.addEventListener("click", () => {
    dir = btn.dataset.dir;
    for (const b of document.querySelectorAll("[data-dir]")) b.setAttribute("aria-pressed", String(b === btn));
    if (dir === "bg2lat") {
      $("source-label").textContent = "Входен текст (кирилица)";
      $("output-label").textContent = "Резултат (латиница)";
    } else {
      $("source-label").textContent = "Входен текст (латиница)";
      $("output-label").textContent = "Резултат (кирилица)";
    }
    render();
  });
}

source.addEventListener("input", render);
$("btn-clear").addEventListener("click", () => {
  source.value = "";
  render();
  source.focus();
});

$("btn-sample").addEventListener("click", () => {
  source.value = dir === "bg2lat"
    ? "София, Република България — Велико Търново, Щъркелово гнездо и Гьоте"
    : "Sofia, Republika Bulgaria — Veliko Tarnovo, Shtarkelovo gnezdo";
  render();
});

$("btn-copy").addEventListener("click", async () => {
  if (!output.value) return;
  await navigator.clipboard.writeText(output.value);
  const btn = $("btn-copy");
  btn.textContent = "Копирано ✓";
  setTimeout(() => (btn.textContent = "Копирай"), 1200);
});

for (const btn of document.querySelectorAll("[data-copy-target]")) {
  btn.addEventListener("click", async () => {
    const text = $(btn.dataset.copyTarget).textContent;
    if (!text || text === "—") return;
    await navigator.clipboard.writeText(text);
    btn.textContent = "Копирано ✓";
    setTimeout(() => (btn.textContent = "Копирай"), 1200);
  });
}

const grid = $("letter-grid");
for (const [cyr, lat] of LETTERS) {
  const cell = document.createElement("div");
  cell.className = "letter-cell";
  const left = document.createElement("strong");
  left.textContent = cyr;
  const right = document.createElement("span");
  right.textContent = lat;
  cell.append(left, right);
  grid.append(cell);
}

render();
