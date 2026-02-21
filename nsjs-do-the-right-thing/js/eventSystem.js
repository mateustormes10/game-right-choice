import { pickRandom } from './utils.js';
import { meta, player, hasFlag, markEventUsed, clearUsedEvents } from './state.js';

let allEvents = [];

export function initEventSystem(events) {
  allEvents = Array.isArray(events) ? events : [];
}

function meetsRequirements(requirements = {}) {
  const {
    minKarma,
    maxKarma,
    minMoney,
    maxMoney,
    minReputation,
    maxReputation,
    flagsAll,
    flagsAny,
  } = requirements;

  if (Number.isFinite(minKarma) && player.karma < minKarma) return false;
  if (Number.isFinite(maxKarma) && player.karma > maxKarma) return false;

  if (Number.isFinite(minMoney) && player.money < minMoney) return false;
  if (Number.isFinite(maxMoney) && player.money > maxMoney) return false;

  if (Number.isFinite(minReputation) && player.reputation < minReputation) return false;
  if (Number.isFinite(maxReputation) && player.reputation > maxReputation) return false;

  if (Array.isArray(flagsAll) && flagsAll.length > 0) {
    for (const f of flagsAll) {
      if (!hasFlag(f)) return false;
    }
  }

  if (Array.isArray(flagsAny) && flagsAny.length > 0) {
    let ok = false;
    for (const f of flagsAny) {
      if (hasFlag(f)) {
        ok = true;
        break;
      }
    }
    if (!ok) return false;
  }

  return true;
}

function isValidEvent(event) {
  const hasText = typeof event?.text === 'string' || (event?.text && typeof event.text === 'object');
  const hasChoices = Array.isArray(event?.choices) && event.choices.length > 0;
  if (!event || !event.id || !hasText || !hasChoices) return false;

  for (const c of event.choices) {
    const ok = typeof c?.text === 'string' || (c?.text && typeof c.text === 'object');
    if (!ok) return false;
  }

  return true;
}

function getEligibleEvents({ allowRepeats } = { allowRepeats: false }) {
  return allEvents
    .filter(isValidEvent)
    .filter((e) => meetsRequirements(e.requirements))
    .filter((e) => (allowRepeats ? true : !meta.usedEventIds.includes(e.id)));
}

export function generateEvent() {
  let eligible = getEligibleEvents({ allowRepeats: false });

  if (eligible.length === 0) {
    clearUsedEvents();
    eligible = getEligibleEvents({ allowRepeats: false });
  }

  if (eligible.length === 0) {
    eligible = getEligibleEvents({ allowRepeats: true });
  }

  const picked = pickRandom(eligible);
  if (!picked) return null;

  markEventUsed(picked.id);
  return picked;
}
