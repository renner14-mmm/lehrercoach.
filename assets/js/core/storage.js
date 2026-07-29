import { APP_CONFIG } from "../config.js";

export function createDefaultState() {
  return {
    version: APP_CONFIG.version,
    lessons: [],
    todos: [],
    appointments: [],
    reviews: []
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return { ...createDefaultState(), ...parsed, version: APP_CONFIG.version };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(APP_CONFIG.storageKey);
  return createDefaultState();
}
