// Path of Starglade (星穹流放) — Resilient localStorage Persistence

export const SAVE_KEY = 'poe2_starglade_save_v1';
export const SAVE_VERSION = 1;

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Normalizes state into a clean JSON-safe snapshot (converting Sets to Arrays, dropping transient buffs).
 */
function serializeState(state) {
  const allocated = state.allocatedPassives instanceof Set
    ? Array.from(state.allocatedPassives)
    : Array.isArray(state.allocatedPassives)
      ? [...state.allocatedPassives]
      : [];

  return {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    classId: state.classId || 'vesk',
    level: Math.max(1, Math.floor(state.level || 1)),
    xp: Math.max(0, Math.floor(state.xp || 0)),
    gold: Math.max(0, Math.floor(state.gold || 0)),
    passivePoints: Math.max(0, Math.floor(state.passivePoints || 0)),
    allocatedPassives: allocated,
    equipment: state.equipment || {},
    inventory: Array.isArray(state.inventory) ? state.inventory : [],
    stash: Array.isArray(state.stash?.tabs) ? state.stash : undefined,
    currencies: state.currencies || {},
    skillSlots: Array.isArray(state.skillSlots) ? state.skillSlots : [],
    ownedActiveSkills: Array.isArray(state.ownedActiveSkills) ? state.ownedActiveSkills : [],
    ownedSupportGems: Array.isArray(state.ownedSupportGems) ? state.ownedSupportGems : [],
    waystones: Array.isArray(state.waystones) ? state.waystones : [],
    highestWaystoneTier: Math.max(1, Math.floor(state.highestWaystoneTier || 1)),
    totalKills: Math.max(0, Math.floor(state.totalKills || 0)),
    bossKills: Math.max(0, Math.floor(state.bossKills || 0)),
    flasks: Array.isArray(state.flasks) ? state.flasks : undefined,
  };
}

export function saveProgress(state) {
  const storage = getStorage();
  if (!storage || !state) return false;
  try {
    const payload = serializeState(state);
    storage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch (err) {
    console.warn('[PoE2 Save] Failed to save progress:', err);
    return false;
  }
}

export function loadProgress() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== SAVE_VERSION) {
      return null;
    }
    if (!parsed.classId) return null;
    parsed.buffs = [];
    return parsed;
  } catch (err) {
    console.warn('[PoE2 Save] Failed to load progress:', err);
    return null;
  }
}

export function hasSavedProgress() {
  return loadProgress() !== null;
}

export function getSaveSummary() {
  const data = loadProgress();
  if (!data) return null;
  return {
    classId: data.classId,
    level: data.level,
    highestWaystoneTier: data.highestWaystoneTier || 1,
    totalKills: data.totalKills || 0,
    savedAt: data.savedAt || 0,
  };
}

export function clearProgress() {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}
