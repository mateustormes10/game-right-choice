import { loadEvents } from './eventDatabase.js';
import { initEventSystem, generateEvent } from './eventSystem.js';
import { applyEffects } from './moralitySystem.js';
import {
  player,
  meta,
  resetState,
  planNewDay,
  checkGameOver,
  finishEventAndMaybeAdvanceDay,
  saveGame,
  loadGame,
  hasSave,
  clearSave,
} from './state.js';
import {
  initUI,
  onStart,
  onRestart,
  renderHUD,
  renderEvent,
  showEventBox,
  showStart,
  showEnd,
  setStartLabel,
  renderEffectsFeedback,
  onCredits,
  onCreditsBack,
  showCredits,
  onToggleMusic,
  onVolumeChange,
  setMusicUI,
  getVolumeSliderValue01,
  renderAchievements,
  setLanguageUI,
  onLanguageChange,
  getLanguageSelection,
} from './ui.js';
import { setScene } from './sceneManager.js';
import { initGame } from './game.js';
import { initAudio, unlockAudio, setEnabled as setMusicEnabled, setVolume as setMusicVolume, getAudioState } from './audioManager.js';
import { getCookieJSON, setCookieJSON } from './utils.js';
import { initI18n, getLang, setLang, t, applyI18nToDocument, localizeEvent } from './i18n.js';

initUI();
const canvas = document.getElementById('gameCanvas');
const game = initGame(canvas);

let eventsLoaded = false;
let inEvent = false;
let currentEventRaw = null;
let currentChoiceHandler = null;

const ACH_COOKIE = 'right-choice.achievements.v1';
const ENDINGS = [
  { key: 'good', titleKey: 'ach.good' },
  { key: 'neutral', titleKey: 'ach.neutral' },
  { key: 'bad', titleKey: 'ach.bad' },
];

function loadAchievements() {
  const data = getCookieJSON(ACH_COOKIE, {});
  return data && typeof data === 'object' ? data : {};
}

function saveAchievements(ach) {
  setCookieJSON(ACH_COOKIE, ach, { days: 365, path: '/' });
}

function unlockEndingAchievement(endingKey) {
  const ach = loadAchievements();
  ach[endingKey] = true;
  saveAchievements(ach);
  renderAchievementsMenu();
}

function renderAchievementsMenu() {
  const ach = loadAchievements();
  renderAchievements(
    ENDINGS.map((e) => ({
      title: t(e.titleKey),
      achieved: Boolean(ach[e.key]),
    }))
  );
}

function refreshStaticText() {
  applyI18nToDocument(document);
  setStartLabel(hasSave() ? t('menu.continue') : t('menu.start'));

  const audioState = getAudioState();
  setMusicUI({ enabled: audioState.enabled, volume01: audioState.volume });

  renderAchievementsMenu();
}

function endingCopy(ending) {
  if (ending === 'good') return { title: t('ending.good.title'), text: t('ending.good.text') };
  if (ending === 'bad') return { title: t('ending.bad.title'), text: t('ending.bad.text') };
  return { title: t('ending.neutral.title'), text: t('ending.neutral.text') };
}

function setPausedForEvent(paused) {
  inEvent = Boolean(paused);
  game.setPaused(inEvent);
  showEventBox(inEvent);
}

function pauseForOverlay() {
  inEvent = false;
  game.setPaused(true);
  showEventBox(false);
}

function showNextEvent() {
  const status = checkGameOver();
  if (status.over) {
    pauseForOverlay();
    currentEventRaw = null;
    currentChoiceHandler = null;
    if (status.kind === 'ending' && status.ending) {
      unlockEndingAchievement(status.ending);
    }
    const copy = status.kind === 'ending' ? endingCopy(status.ending) : { title: t('gameover.title'), text: t('gameover.text') };
    showEnd(true, copy);
    setScene('end');
    return;
  }

  const evt = generateEvent();
  if (!evt) {
    // No events available: advance day to avoid lock.
    finishEventAndMaybeAdvanceDay();
    renderHUD(player);
    return showNextEvent();
  }

  setPausedForEvent(true);
  const localized = localizeEvent(evt);
  currentEventRaw = evt;
  currentChoiceHandler = (choice) => {
    const changed = applyEffects(choice.effects || {});
    renderHUD(player);
    renderEffectsFeedback(changed);
    saveGame();

    // resolve event and continue
    showEventBox(false);
    setPausedForEvent(false);

    currentEventRaw = null;
    currentChoiceHandler = null;

    finishEventAndMaybeAdvanceDay();
    renderHUD(player);

    // next tick: show the next event
    setTimeout(() => {
      showNextEvent();
    }, 220);
  };

  renderEvent(localized, currentChoiceHandler);
}

async function ensureEventsLoaded() {
  if (eventsLoaded) return;
  const events = await loadEvents();
  initEventSystem(events);
  eventsLoaded = true;
}

async function startOrContinue() {
  showEnd(false);

  await unlockAudio();

  const resumed = loadGame();
  if (!resumed) {
    resetState();
  }

  if (player.day <= 7 && meta.eventsRemainingToday <= 0) planNewDay();

  renderHUD(player);
  showStart(false);
  setScene('play');

  game.start();
  showNextEvent();
}

function restart() {
  clearSave();
  game.stop();
  resetState();
  renderHUD(player);
  showEnd(false);
  showEventBox(false);
  showStart(true);
  showCredits(false);
  setScene('start');
  setStartLabel(t('menu.start'));
  renderAchievementsMenu();
}

(async function boot() {
  initI18n();
  try {
    await ensureEventsLoaded();
  } catch (e) {
    showEnd(true, { title: 'Erro', text: String(e?.message || e) });
    return;
  }

  renderHUD(player);
  showStart(true);
  showEnd(false);

  // Audio prefs first (so refreshStaticText uses the right state)
  const audioPrefs = initAudio();

  setLanguageUI(getLang());
  refreshStaticText();

  // Audio UI
  setMusicUI({ enabled: audioPrefs.enabled, volume01: audioPrefs.volume });
  onToggleMusic(async () => {
    await unlockAudio();
    const current = getAudioState();
    setMusicEnabled(!current.enabled);
    setMusicUI({ enabled: !current.enabled, volume01: current.volume });
  });
  onVolumeChange(() => {
    const v = getVolumeSliderValue01();
    setMusicVolume(v);
    const current = getAudioState();
    setMusicUI({ enabled: current.enabled, volume01: v });
  });

  onLanguageChange(() => {
    const next = getLanguageSelection();
    setLang(next);
    refreshStaticText();

    if (inEvent && currentEventRaw && typeof currentChoiceHandler === 'function') {
      const localizedNow = localizeEvent(currentEventRaw);
      renderEvent(localizedNow, currentChoiceHandler);
    }
  });

  // Credits
  onCredits(() => {
    showCredits(true);
    showStart(false);
    setScene('credits');
  });
  onCreditsBack(() => {
    showCredits(false);
    showStart(true);
    setScene('start');
  });

  renderAchievementsMenu();

  setStartLabel(hasSave() ? t('menu.continue') : t('menu.start'));

  onStart(startOrContinue);
  onRestart(restart);
})();
