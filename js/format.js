// Tekstualni format recepta: isti format koristi formular, "Nalepi recept"
// i recepti koje Claude pravi u chatu.
//
// Naziv: Posni burger od crvenog pasulja
// Opis: Pljeskavice od pasulja i ovsenih pahuljica.
// Porcije: 4
// Vreme: 35
// Sastojci:
// Pljeskavice:
// - 500 g kuvan crveni pasulj
// - 1 crveni luk, sitno seckan
// - so po ukusu
// Priprema:
// 1. Izgnječi pasulj: Ocedi pasulj i izgnječi ga.
// 2. Začini: Dodaj senf i ostavi da odstoji. (10 min)

export const UNITS = [
  "g", "kg", "ml", "dl", "l",
  "kašika", "kašike", "kašičica", "kašičice",
  "šolja", "šolje", "čaša", "čaše",
  "čen", "čena", "glavica", "glavice", "kom",
  "prstohvat", "veza", "veze", "vezica", "konzerva", "konzerve", "kesica", "kesice", "pakovanje"
];

const FRACTION_CHARS = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

// "1½", "1 1/2", "0,5", "2" -> broj
function parseNumber(token) {
  let total = 0;
  let found = false;
  const re = /(\d+[.,]\d+|\d+\/\d+|\d+|[¼½¾⅓⅔])/g;
  for (const m of token.matchAll(re)) {
    found = true;
    const v = m[1];
    if (FRACTION_CHARS[v] != null) total += FRACTION_CHARS[v];
    else if (v.includes("/")) {
      const [a, b] = v.split("/").map(Number);
      total += b ? a / b : 0;
    } else total += Number(v.replace(",", "."));
  }
  return found ? Math.round(total * 1000) / 1000 : null;
}

export function parseIngredient(line) {
  const text = line.replace(/^[-•*]\s*/, "").trim();
  const m = text.match(/^((?:\d+[.,]\d+|\d+\/\d+|\d+|[¼½¾⅓⅔])(?:\s*(?:\d+\/\d+|[¼½¾⅓⅔]))?)\s*(.*)$/);
  if (!m) return { amount: null, unit: "", name: text };
  const amount = parseNumber(m[1]);
  let rest = m[2].trim();
  let unit = "";
  const first = rest.split(/\s+/)[0] || "";
  const firstClean = first.replace(/\.$/, "").toLowerCase();
  if (UNITS.includes(firstClean)) {
    unit = firstClean;
    rest = rest.slice(first.length).trim();
  }
  return { amount, unit, name: rest };
}

export function formatIngredient(ing) {
  const amount = ing.amount == null ? "" : String(ing.amount).replace(".", ",");
  return [amount, ing.unit, ing.name].filter(Boolean).join(" ");
}

const TIMER_RE = /\s*[([]\s*(\d+)\s*min(?:uta)?\.?\s*[)\]]\s*$/i;

export function parseStep(line) {
  let text = line.replace(/^\s*\d+[.)]\s*/, "").trim();
  let timer;
  const tm = text.match(TIMER_RE);
  if (tm) {
    timer = Number(tm[1]);
    text = text.replace(TIMER_RE, "").trim();
  }
  let title = "";
  const colon = text.indexOf(":");
  if (colon > 0 && colon <= 40) {
    title = text.slice(0, colon).trim();
    text = text.slice(colon + 1).trim();
  }
  const step = { title, text };
  if (timer) step.timer = timer;
  return step;
}

export function formatStep(step, index) {
  const title = step.title ? `${step.title}: ` : "";
  const timer = step.timer ? ` (${step.timer} min)` : "";
  return `${index + 1}. ${title}${step.text}${timer}`;
}

// Sastojci iz višelinijskog teksta. Red koji se završava sa ":" je naziv grupe.
export function parseIngredients(text) {
  const out = [];
  let group;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (/:$/.test(line) && !/^[-•*]/.test(line)) {
      group = line.slice(0, -1).trim();
      continue;
    }
    const ing = parseIngredient(line);
    if (group) ing.group = group;
    out.push(ing);
  }
  return out;
}

export function formatIngredients(list) {
  let group;
  const lines = [];
  for (const ing of list) {
    if (ing.group && ing.group !== group) {
      group = ing.group;
      if (lines.length) lines.push("");
      lines.push(`${group}:`);
    }
    lines.push(`- ${formatIngredient(ing)}`);
  }
  return lines.join("\n");
}

export function parseSteps(text) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map(parseStep)
    .filter((s) => s.text || s.title);
}

export function formatSteps(steps) {
  return steps.map(formatStep).join("\n");
}

const FIELD = {
  naziv: "title", назив: "title",
  opis: "description", опис: "description",
  porcije: "servings", порције: "servings",
  vreme: "minutes", време: "minutes"
};
const SECTION_ING = /^(sastojci|састојци)\s*:?\s*$/i;
const SECTION_STEPS = /^(priprema|koraci|припрема|кораци)\s*:?\s*$/i;

// Ceo recept iz teksta (npr. nalepljenog iz chata sa Claude-om).
export function parseRecipeText(text) {
  const recipe = { title: "", description: "", servings: 4, minutes: null, ingredients: [], steps: [] };
  let section = null;
  const ingLines = [];
  const stepLines = [];
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.replace(/\*\*/g, "").replace(/^#+\s*/, "").trim();
    if (SECTION_ING.test(line)) { section = "ing"; continue; }
    if (SECTION_STEPS.test(line)) { section = "steps"; continue; }
    const field = line.match(/^([^:]{3,10}):\s*(.+)$/);
    if (field && FIELD[field[1].toLowerCase()] && section === null) {
      const key = FIELD[field[1].toLowerCase()];
      if (key === "servings" || key === "minutes") recipe[key] = parseNumber(field[2]);
      else recipe[key] = field[2].trim();
      continue;
    }
    if (section === "ing") ingLines.push(line);
    else if (section === "steps") stepLines.push(line);
    else if (!recipe.title && line) recipe.title = line;
  }
  recipe.ingredients = parseIngredients(ingLines.join("\n"));
  recipe.steps = parseSteps(stepLines.join("\n"));
  if (!recipe.servings || recipe.servings < 1) recipe.servings = 4;
  return recipe;
}

export function recipeToText(r) {
  return [
    `Naziv: ${r.title}`,
    r.description ? `Opis: ${r.description}` : "",
    `Porcije: ${r.servings}`,
    r.minutes ? `Vreme: ${r.minutes}` : "",
    "Sastojci:",
    formatIngredients(r.ingredients),
    "Priprema:",
    formatSteps(r.steps)
  ]
    .filter((l) => l !== "")
    .join("\n");
}
