// Recepti koje korisnik doda sam. Čuvaju se samo na ovom telefonu.
import { RECIPES } from "./recipes.js";

const KEY = "myRecipes";

function readMine() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

let mine = readMine();

// Vraća true ako je čuvanje uspelo (može da ne uspe kad je memorija puna).
function writeMine(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    mine = list;
    return true;
  } catch {
    return false;
  }
}

// Sopstveni recepti prvi, najnoviji na vrhu.
export function allRecipes() {
  return [...mine, ...RECIPES];
}

export function findRecipe(id) {
  return allRecipes().find((r) => r.id === id);
}

export function saveRecipe(recipe) {
  const id = recipe.id || `moj-${Date.now().toString(36)}`;
  const item = { ...recipe, id, custom: true, updated: Date.now() };
  const list = mine.filter((r) => r.id !== id);
  list.unshift(item);
  return writeMine(list) ? item : null;
}

export function deleteRecipe(id) {
  return writeMine(mine.filter((r) => r.id !== id));
}
