// Tekstovi aplikacije (latinica) i prebacivanje u ćirilicu.

const STRINGS = {
  appName: "Kuvar",
  myRecipes: "Moji recepti",
  search: "Pretraži recepte",
  noResults: "Nema recepata za ovu pretragu.",
  back: "Nazad",
  servings: "Porcije",
  minutes: "min",
  ingredients: "Sastojci",
  steps: "Priprema",
  startCooking: "Počni kuvanje",
  step: "Korak",
  of: "od",
  prev: "Nazad",
  next: "Dalje",
  done: "Gotovo",
  finish: "Završi",
  enjoy: "Prijatno!",
  enjoyText: "Jelo je spremno.",
  backToRecipe: "Nazad na recept",
  timerStart: "Tajmer",
  timerStop: "Zaustavi",
  timerDone: "Vreme je isteklo!",
  settings: "Podešavanja",
  language: "Pismo",
  latin: "Latinica",
  cyrillic: "Ćirilica",
  tapToCheck: "Dodirni sastojak kad ga pripremiš.",
  ingredientsForStep: "Sastojci",
  close: "Zatvori",
  newRecipe: "Novi recept",
  editRecipe: "Izmeni recept",
  edit: "Izmeni",
  delete: "Obriši",
  save: "Sačuvaj",
  cancel: "Otkaži",
  fieldTitle: "Naziv",
  fieldTitlePh: "npr. Sarma",
  fieldDescription: "Kratak opis",
  fieldDescriptionPh: "npr. Bakina sarma od kiselog kupusa",
  fieldServings: "Porcije",
  fieldMinutes: "Vreme (min)",
  fieldPhoto: "Fotografija",
  addPhoto: "Dodaj fotografiju",
  removePhoto: "Ukloni fotografiju",
  fieldIcon: "Sličica",
  fieldIngredients: "Sastojci",
  ingredientsHelp: "Jedan sastojak po redu, npr. \"500 g mlevenog mesa\". Red koji se završava dvotačkom je grupa, npr. \"Za sos:\".",
  fieldSteps: "Priprema",
  stepsHelp: "Jedan korak po redu. Naslov koraka piši pre dvotačke, a tajmer u zagradi, npr. \"Ispeci: Peci 20 minuta. (20 min)\".",
  pasteRecipe: "Nalepi recept iz chata",
  pasteHelp: "Kopiraj recept koji ti je Claude napravio i nalepi ga ovde. Polja će se sama popuniti, a ti ih pre čuvanja možeš proveriti.",
  pasteApply: "Popuni formular",
  pasteEmpty: "Nisam prepoznao recept u ovom tekstu. Proveri da li ima delove \"Sastojci:\" i \"Priprema:\".",
  errorTitle: "Upiši naziv recepta.",
  errorContent: "Dodaj bar jedan sastojak ili korak.",
  deleteConfirm: "Obrisati ovaj recept?",
  deleteConfirmText: "Recept će biti trajno obrisan sa ovog telefona.",
  myRecipe: "Moj recept",
  storageFull: "Nema dovoljno mesta za čuvanje. Pokušaj sa manjom fotografijom."
};

const SINGLE = {
  A: "А", B: "Б", V: "В", G: "Г", D: "Д", Đ: "Ђ", E: "Е", Ž: "Ж", Z: "З", I: "И",
  J: "Ј", K: "К", L: "Л", M: "М", N: "Н", O: "О", P: "П", R: "Р", S: "С", T: "Т",
  Ć: "Ћ", U: "У", F: "Ф", H: "Х", C: "Ц", Č: "Ч", Š: "Ш",
  a: "а", b: "б", v: "в", g: "г", d: "д", đ: "ђ", e: "е", ž: "ж", z: "з", i: "и",
  j: "ј", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", r: "р", s: "с", t: "т",
  ć: "ћ", u: "у", f: "ф", h: "х", c: "ц", č: "ч", š: "ш"
};

const DIGRAPHS = {
  LJ: "Љ", Lj: "Љ", lj: "љ",
  NJ: "Њ", Nj: "Њ", nj: "њ",
  DŽ: "Џ", Dž: "Џ", dž: "џ"
};

export function toCyrillic(text) {
  if (!text) return text;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const two = text.slice(i, i + 2);
    if (DIGRAPHS[two]) {
      out += DIGRAPHS[two];
      i++;
    } else {
      const ch = text[i];
      out += SINGLE[ch] ?? ch;
    }
  }
  return out;
}

const CYR_TO_LAT = {};
for (const [lat, cyr] of Object.entries(SINGLE)) CYR_TO_LAT[cyr] = lat;
Object.assign(CYR_TO_LAT, { Љ: "Lj", љ: "lj", Њ: "Nj", њ: "nj", Џ: "Dž", џ: "dž" });

export function toLatin(text) {
  if (!text) return text;
  return [...text].map((ch) => CYR_TO_LAT[ch] ?? ch).join("");
}

let script = "latin";

export function setScript(value) {
  script = value === "cyrillic" ? "cyrillic" : "latin";
}

export function getScript() {
  return script;
}

// Prikazuje bilo koji tekst (i tekst recepta) u izabranom pismu.
export function tx(text) {
  return script === "cyrillic" ? toCyrillic(text) : toLatin(text);
}

// Prevod fiksnih tekstova aplikacije.
export function t(key) {
  return tx(STRINGS[key] ?? key);
}
