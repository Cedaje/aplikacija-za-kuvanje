import { RECIPES } from "./recipes.js";
import { t, tx, setScript, getScript } from "./i18n.js";

const app = document.getElementById("app");

// ---------- Podešavanja (pamte se na telefonu) ----------

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* privatni režim ili pun prostor: aplikacija radi i bez pamćenja */
  }
}

setScript(load("script", "latin"));

const state = {
  query: "",
  servings: {}, // recipeId -> broj porcija
  checked: {} // recipeId -> Set indeksa sastojaka
};

// ---------- Pomoćne funkcije ----------

function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FRACTIONS = [
  [0, ""],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.5, "½"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
  [1, ""]
];

function formatAmount(value, unit) {
  if (value == null) return "";
  if ((unit === "g" || unit === "ml") && value >= 10) {
    return String(Math.round(value / 5) * 5);
  }
  let whole = Math.floor(value);
  const rest = value - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) {
    if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
  }
  if (best[0] === 1) {
    whole += 1;
    best = FRACTIONS[0];
  }
  if (whole === 0 && !best[1]) return "¼";
  return (whole ? String(whole) : "") + best[1];
}

function findRecipe(id) {
  return RECIPES.find((r) => r.id === id);
}

function getServings(recipe) {
  return state.servings[recipe.id] ?? recipe.servings;
}

function getChecked(recipe) {
  if (!state.checked[recipe.id]) state.checked[recipe.id] = new Set();
  return state.checked[recipe.id];
}

function ingredientLine(recipe, ing) {
  const scale = getServings(recipe) / recipe.servings;
  const amount = ing.amount == null ? "" : formatAmount(ing.amount * scale, ing.unit);
  const qty = [amount, ing.unit].filter(Boolean).join(" ");
  return { qty: tx(qty), name: tx(ing.name) };
}

function icon(name) {
  const paths = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>'
  };
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

// ---------- Tajmeri ----------

const timers = new Map(); // key -> { label, end, total, done }

function timerKey(recipeId, stepIndex) {
  return `${recipeId}:${stepIndex}`;
}

function toggleTimer(recipe, stepIndex) {
  const key = timerKey(recipe.id, stepIndex);
  if (timers.has(key)) {
    timers.delete(key);
  } else {
    const step = recipe.steps[stepIndex];
    const total = step.timer * 60 * 1000;
    timers.set(key, { label: step.title, end: Date.now() + total, total, done: false });
    unlockAudio();
  }
  updateTimers();
}

function formatClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

let audioCtx;
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch {
    /* zvuk nije dostupan */
  }
}

function beep() {
  try {
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
    if (!audioCtx) return;
    for (let i = 0; i < 3; i++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = 880;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const start = audioCtx.currentTime + i * 0.5;
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.start(start);
      osc.stop(start + 0.4);
    }
  } catch {
    /* zvuk nije dostupan */
  }
}

function updateTimers() {
  const now = Date.now();
  for (const [key, tm] of timers) {
    if (!tm.done && now >= tm.end) {
      tm.done = true;
      beep();
    }
    document.querySelectorAll(`[data-timer="${key}"]`).forEach((el) => {
      el.classList.toggle("running", !tm.done);
      el.classList.toggle("done", tm.done);
      el.querySelector(".timer-text").textContent = tm.done ? t("timerDone") : formatClock(tm.end - now);
    });
  }
  // Dugmad za tajmere koji nisu pokrenuti
  document.querySelectorAll("[data-timer]").forEach((el) => {
    const key = el.dataset.timer;
    if (!timers.has(key)) {
      el.classList.remove("running", "done");
      el.querySelector(".timer-text").textContent = `${el.dataset.minutes} ${t("minutes")}`;
    }
  });
  // Traka sa aktivnim tajmerima na dnu ekrana
  const bar = document.getElementById("timer-bar");
  if (!bar) return;
  if (timers.size === 0) {
    bar.hidden = true;
    bar.innerHTML = "";
    return;
  }
  bar.hidden = false;
  bar.innerHTML = [...timers.entries()]
    .map(
      ([key, tm]) => `
      <button class="timer-chip ${tm.done ? "done" : ""}" data-action="stop-timer" data-key="${key}">
        ${icon("timer")}
        <span>${esc(tx(tm.label))}</span>
        <strong>${tm.done ? t("timerDone") : formatClock(tm.end - now)}</strong>
        ${icon("close")}
      </button>`
    )
    .join("");
}

setInterval(updateTimers, 500);

// ---------- Ekran neka ostane upaljen tokom kuvanja ----------

let wakeLock = null;
async function keepScreenOn(on) {
  try {
    if (on && !wakeLock && "wakeLock" in navigator) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => (wakeLock = null));
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    /* nije podržano */
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && location.hash.startsWith("#/kuvanje/")) keepScreenOn(true);
});

// ---------- Ekrani ----------

function renderHome() {
  const q = state.query.trim().toLowerCase();
  const list = RECIPES.filter((r) => {
    if (!q) return true;
    const hay = [r.title, r.description, ...(r.tags || []), ...r.ingredients.map((i) => i.name)].join(" ");
    return hay.toLowerCase().includes(q) || tx(hay).toLowerCase().includes(q);
  });

  app.innerHTML = `
    <header class="topbar">
      <h1>${t("myRecipes")}</h1>
      <button class="icon-btn" data-action="settings" aria-label="${t("settings")}">${icon("settings")}</button>
    </header>
    <main class="page">
      <label class="search">
        ${icon("search")}
        <input type="search" id="search" placeholder="${t("search")}" value="${esc(state.query)}" autocomplete="off">
      </label>
      <ul class="recipe-list">
        ${
          list.length
            ? list
                .map(
                  (r) => `
          <li>
            <a class="recipe-card" href="#/recept/${r.id}">
              <span class="emoji" aria-hidden="true">${r.emoji || "🍽️"}</span>
              <span class="card-body">
                <span class="card-title">${esc(tx(r.title))}</span>
                <span class="card-meta">
                  <span>${icon("clock")} ${r.minutes} ${t("minutes")}</span>
                  <span>${icon("user")} ${r.servings}</span>
                </span>
              </span>
            </a>
          </li>`
                )
                .join("")
            : `<li class="empty">${t("noResults")}</li>`
        }
      </ul>
    </main>
  `;

  const input = document.getElementById("search");
  input.addEventListener("input", () => {
    state.query = input.value;
    const pos = input.selectionStart;
    renderHome();
    const again = document.getElementById("search");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
}

function renderRecipe(recipe) {
  const servings = getServings(recipe);
  const checked = getChecked(recipe);

  let lastGroup = null;
  const ingredientsHtml = recipe.ingredients
    .map((ing, i) => {
      const { qty, name } = ingredientLine(recipe, ing);
      let head = "";
      if (ing.group && ing.group !== lastGroup) {
        lastGroup = ing.group;
        head = `<li class="group">${esc(tx(ing.group))}</li>`;
      }
      return `${head}
        <li>
          <button class="ingredient ${checked.has(i) ? "checked" : ""}" data-action="check" data-index="${i}">
            <span class="box">${icon("check")}</span>
            <span class="qty">${esc(qty)}</span>
            <span class="name">${esc(name)}</span>
          </button>
        </li>`;
    })
    .join("");

  const stepsHtml = recipe.steps
    .map(
      (s, i) => `
      <li class="step">
        <span class="num">${i + 1}</span>
        <div>
          <h3>${esc(tx(s.title))}</h3>
          <p>${esc(tx(s.text))}</p>
          ${s.timer ? timerButton(recipe, i) : ""}
        </div>
      </li>`
    )
    .join("");

  app.innerHTML = `
    <header class="topbar">
      <a class="icon-btn" href="#/" aria-label="${t("back")}">${icon("back")}</a>
      <span class="topbar-title">${esc(tx(recipe.title))}</span>
      <span class="icon-btn placeholder"></span>
    </header>
    <main class="page recipe">
      <div class="hero" aria-hidden="true">${recipe.emoji || "🍽️"}</div>
      <h1>${esc(tx(recipe.title))}</h1>
      <p class="lead">${esc(tx(recipe.description))}</p>
      <p class="card-meta">${icon("clock")} ${recipe.minutes} ${t("minutes")}</p>

      <section>
        <div class="section-head">
          <h2>${t("ingredients")}</h2>
          <div class="stepper" role="group" aria-label="${t("servings")}">
            <button data-action="servings" data-delta="-1" aria-label="-">−</button>
            <span><strong>${servings}</strong> ${icon("user")}</span>
            <button data-action="servings" data-delta="1" aria-label="+">+</button>
          </div>
        </div>
        <p class="hint">${t("tapToCheck")}</p>
        <ul class="ingredients">${ingredientsHtml}</ul>
      </section>

      <section>
        <h2>${t("steps")}</h2>
        <ol class="steps">${stepsHtml}</ol>
      </section>
    </main>
    <div class="bottom-action">
      <a class="primary-btn" href="#/kuvanje/${recipe.id}/1">${t("startCooking")}</a>
    </div>
  `;
  updateTimers();
}

function timerButton(recipe, stepIndex) {
  const key = timerKey(recipe.id, stepIndex);
  const minutes = recipe.steps[stepIndex].timer;
  return `
    <button class="timer-btn" data-action="timer" data-step="${stepIndex}" data-timer="${key}" data-minutes="${minutes}">
      ${icon("timer")}<span class="timer-text">${minutes} ${t("minutes")}</span>
    </button>`;
}

// Sastojci koji se koriste u koraku (polje "uses" u receptu).
function ingredientsForStep(recipe, step) {
  return (step.uses || []).map((i) => recipe.ingredients[i]).filter(Boolean);
}

function renderCooking(recipe, stepNumber) {
  const total = recipe.steps.length;

  if (stepNumber > total) {
    keepScreenOn(false);
    app.innerHTML = `
      <main class="cook finish">
        <div class="hero big" aria-hidden="true">${recipe.emoji || "🍽️"}</div>
        <h1>${t("enjoy")}</h1>
        <p class="lead">${t("enjoyText")}</p>
        <a class="primary-btn" href="#/recept/${recipe.id}">${t("backToRecipe")}</a>
      </main>`;
    return;
  }

  keepScreenOn(true);
  const index = stepNumber - 1;
  const step = recipe.steps[index];
  const used = ingredientsForStep(recipe, step);

  app.innerHTML = `
    <header class="topbar">
      <a class="icon-btn" href="#/recept/${recipe.id}" aria-label="${t("close")}">${icon("close")}</a>
      <span class="topbar-title">${t("step")} ${stepNumber} ${t("of")} ${total}</span>
      <span class="icon-btn placeholder"></span>
    </header>
    <div class="progress"><span style="width:${(stepNumber / total) * 100}%"></span></div>
    <main class="cook">
      <h1>${esc(tx(step.title))}</h1>
      <p class="cook-text">${esc(tx(step.text))}</p>
      ${step.timer ? `<div class="cook-timer">${timerButton(recipe, index)}</div>` : ""}
      ${
        used.length
          ? `<div class="cook-ingredients">
              <h2>${t("ingredientsForStep")}</h2>
              <ul>
                ${used
                  .map((ing) => {
                    const { qty, name } = ingredientLine(recipe, ing);
                    return `<li><span class="qty">${esc(qty)}</span> ${esc(name)}</li>`;
                  })
                  .join("")}
              </ul>
            </div>`
          : ""
      }
    </main>
    <nav class="cook-nav">
      ${
        stepNumber > 1
          ? `<a class="secondary-btn" href="#/kuvanje/${recipe.id}/${stepNumber - 1}">${t("prev")}</a>`
          : `<span></span>`
      }
      <a class="primary-btn" href="#/kuvanje/${recipe.id}/${stepNumber + 1}">${stepNumber === total ? t("finish") : t("next")}</a>
    </nav>
  `;
  updateTimers();
}

function openSettings() {
  const sheet = document.createElement("div");
  sheet.className = "sheet-backdrop";
  sheet.innerHTML = `
    <div class="sheet" role="dialog" aria-label="${t("settings")}">
      <div class="sheet-head">
        <h2>${t("settings")}</h2>
        <button class="icon-btn" data-action="close-sheet" aria-label="${t("close")}">${icon("close")}</button>
      </div>
      <p class="label">${t("language")}</p>
      <div class="segmented">
        <button data-action="script" data-value="latin" class="${getScript() === "latin" ? "active" : ""}">Latinica</button>
        <button data-action="script" data-value="cyrillic" class="${getScript() === "cyrillic" ? "active" : ""}">Ћирилица</button>
      </div>
    </div>`;
  document.body.appendChild(sheet);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) sheet.remove();
  });
}

// ---------- Navigacija ----------

function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  window.scrollTo(0, 0);
  if (parts[0] === "recept" && findRecipe(parts[1])) {
    keepScreenOn(false);
    renderRecipe(findRecipe(parts[1]));
  } else if (parts[0] === "kuvanje" && findRecipe(parts[1])) {
    const n = Math.max(1, parseInt(parts[2], 10) || 1);
    renderCooking(findRecipe(parts[1]), n);
  } else {
    keepScreenOn(false);
    renderHome();
  }
  document.documentElement.lang = getScript() === "cyrillic" ? "sr-Cyrl" : "sr-Latn";
  document.title = t("appName");
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const recipe = findRecipe(parts[1]);

  if (action === "settings") openSettings();
  if (action === "close-sheet") el.closest(".sheet-backdrop").remove();
  if (action === "script") {
    setScript(el.dataset.value);
    save("script", el.dataset.value);
    document.querySelector(".sheet-backdrop")?.remove();
    route();
    openSettings();
  }
  if (action === "servings" && recipe) {
    const next = Math.min(20, Math.max(1, getServings(recipe) + Number(el.dataset.delta)));
    state.servings[recipe.id] = next;
    renderRecipe(recipe);
  }
  if (action === "check" && recipe) {
    const set = getChecked(recipe);
    const i = Number(el.dataset.index);
    set.has(i) ? set.delete(i) : set.add(i);
    el.classList.toggle("checked", set.has(i));
  }
  if (action === "timer" && recipe) toggleTimer(recipe, Number(el.dataset.step));
  if (action === "stop-timer") {
    timers.delete(el.dataset.key);
    updateTimers();
  }
});

window.addEventListener("hashchange", route);
route();

// ---------- Rad bez interneta ----------

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
