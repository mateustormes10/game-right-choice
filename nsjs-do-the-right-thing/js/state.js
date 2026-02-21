import { clamp, randomInt, safeNumber } from './utils.js';

const STORAGE_KEY = 'right-choice.save.v1';

export const DEFAULT_PLAYER = Object.freeze({
  health: 100,
  money: 50,
  karma: 0,
  reputation: 0,
  day: 1,
});

export let player = structuredClone(DEFAULT_PLAYER);

export const meta = {
  eventsRemainingToday: 0,
  eventsPlannedToday: 0,
  usedEventIds: [],
  flags: {},
};

export function resetState() {
  player = structuredClone(DEFAULT_PLAYER);
  meta.eventsRemainingToday = 0;
  meta.eventsPlannedToday = 0;
  meta.usedEventIds = [];
  meta.flags = {};
  planNewDay();
}

export function planNewDay() {
  const count = randomInt(1, 3);
  meta.eventsPlannedToday = count;
  meta.eventsRemainingToday = count;
}

export function markEventUsed(eventId) {
  if (!meta.usedEventIds.includes(eventId)) meta.usedEventIds.push(eventId);
}

export function clearUsedEvents() {
  meta.usedEventIds = [];
}

export function hasFlag(flagKey) {
  return Boolean(meta.flags?.[flagKey]);
}

export function setFlag(flagKey, value = true) {
  meta.flags = meta.flags || {};
  meta.flags[flagKey] = value;
}

export function updatePlayer(effects = {}) {
  const changed = {};

  for (const [key, raw] of Object.entries(effects)) {
    if (key === 'flags' && raw && typeof raw === 'object') continue;

    const delta = safeNumber(raw, 0);
    if (!Object.prototype.hasOwnProperty.call(player, key)) continue;

    const before = player[key];
    player[key] = safeNumber(before, 0) + delta;

    if (key === 'health') player.health = clamp(player.health, 0, 100);

    if (player[key] !== before) changed[key] = { before, after: player[key], delta };
  }

  if (effects.flags && typeof effects.flags === 'object') {
    for (const [flagKey, flagValue] of Object.entries(effects.flags)) {
      setFlag(flagKey, flagValue);
      changed[`flag:${flagKey}`] = { before: null, after: flagValue, delta: null };
    }
  }

  return changed;
}

export function finishEventAndMaybeAdvanceDay() {
  meta.eventsRemainingToday = Math.max(0, meta.eventsRemainingToday - 1);

  if (meta.eventsRemainingToday > 0) return;

  player.day += 1;
  if (player.day <= 7) planNewDay();
}

export function getEndingType() {
  if (player.karma > 50) return 'good';
  if (player.karma < -20) return 'bad';
  return 'neutral';
}

export function checkGameOver() {
  if (player.health <= 0) {
    return { over: true, kind: 'dead' };
  }

  if (player.day > 7) {
    return { over: true, kind: 'ending', ending: getEndingType() };
  }

  return { over: false };
}

export function exportSave() {
  return {
    version: 1,
    savedAt: Date.now(),
    player,
    meta,
  };
}

export function saveGame() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exportSave()));
  } catch {
    // ignore
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return false;

    if (parsed.player) {
      player = { ...structuredClone(DEFAULT_PLAYER), ...parsed.player };
      player.health = clamp(safeNumber(player.health, 100), 0, 100);
      player.money = safeNumber(player.money, 50);
      player.karma = safeNumber(player.karma, 0);
      player.reputation = safeNumber(player.reputation, 0);
      player.day = safeNumber(player.day, 1);
    }

    if (parsed.meta) {
      meta.eventsRemainingToday = safeNumber(parsed.meta.eventsRemainingToday, 0);
      meta.eventsPlannedToday = safeNumber(parsed.meta.eventsPlannedToday, 0);
      meta.usedEventIds = Array.isArray(parsed.meta.usedEventIds) ? parsed.meta.usedEventIds : [];
      meta.flags = parsed.meta.flags && typeof parsed.meta.flags === 'object' ? parsed.meta.flags : {};
    }

    if (player.day <= 7 && meta.eventsRemainingToday <= 0) planNewDay();

    return true;
  } catch {
    return false;
  }
}

export function hasSave() {
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
