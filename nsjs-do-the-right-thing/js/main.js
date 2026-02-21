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
  showPause,
  onPauseContinue,
  onPauseMenu,
  onPauseRestart,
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
import { setBackground, backgroundForMorality, backgroundForReputation } from './backgroundManager.js';

initUI();
const canvas = document.getElementById('gameCanvas');
const game = initGame(canvas);

let eventsLoaded = false;
let inEvent = false;
let currentEventRaw = null;
let currentChoiceHandler = null;
let pauseOpen = false;
let pausedFromEvent = false;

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

function setDefaultBackground() {
  setBackground('default');
}

function setBackgroundFromMoralityDelta(karmaDelta) {
  setBackground(backgroundForMorality(karmaDelta));
}

function setBackgroundFromReputation() {
  setBackground(backgroundForReputation(player.reputation));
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
    setBackgroundFromReputation();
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
    const karmaDelta = choice?.effects?.karma ?? 0;
    setBackgroundFromMoralityDelta(karmaDelta);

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
  showCredits(false);
  showPause(false);

  await unlockAudio();

  const resumed = loadGame();
  if (!resumed) {
    resetState();
  }

  if (player.day <= 7 && meta.eventsRemainingToday <= 0) planNewDay();

  renderHUD(player);
  showStart(false);
  setScene('play');

  // entering gameplay uses default background until a choice changes it
  setDefaultBackground();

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
  showPause(false);
  setScene('start');
  setStartLabel(t('menu.start'));
  setDefaultBackground();
  renderAchievementsMenu();
}

function openPause() {
  if (pauseOpen) return;
  pauseOpen = true;
  pausedFromEvent = inEvent;
  game.setPaused(true);
  showEventBox(false);
  showPause(true);
  setScene('pause');
}

function closePause() {
  if (!pauseOpen) return;
  pauseOpen = false;
  showPause(false);

  if (pausedFromEvent) {
    // return to decision state
    setPausedForEvent(true);
    setScene('play');
  } else {
    game.setPaused(false);
    setScene('play');
  }
}

function backToMenuFromPause() {
  pauseOpen = false;
  showPause(false);
  showEnd(false);
  showCredits(false);
  showEventBox(false);
  game.setPaused(true);
  game.stop();

  showStart(true);
  setScene('start');
  setStartLabel(hasSave() ? t('menu.continue') : t('menu.start'));
  setDefaultBackground();
}

function restartQuestionsFromPause() {
  pauseOpen = false;
  showPause(false);
  clearSave();
  resetState();
  renderHUD(player);
  showEnd(false);
  showCredits(false);
  showStart(false);
  showEventBox(false);
  setScene('play');
  setDefaultBackground();
  game.start();
  showNextEvent();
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
  showCredits(false);
  showPause(false);

  setDefaultBackground();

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
    setDefaultBackground();
    setScene('credits');
  });
  onCreditsBack(() => {
    showCredits(false);
    showStart(true);
    setDefaultBackground();
    setScene('start');
  });

  // Pause menu actions
  onPauseContinue(() => {
    closePause();
  });
  onPauseMenu(() => {
    backToMenuFromPause();
  });
  onPauseRestart(() => {
    restartQuestionsFromPause();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    // If credits open, Esc acts like back
    const creditsVisible = !document.getElementById('creditsScreen')?.classList.contains('hidden');
    if (creditsVisible) {
      showCredits(false);
      showStart(true);
      setDefaultBackground();
      setScene('start');
      return;
    }

    // If we're on start screen or end screen, ignore
    const startVisible = !document.getElementById('startScreen')?.classList.contains('hidden');
    const endVisible = !document.getElementById('endScreen')?.classList.contains('hidden');
    if (startVisible || endVisible) return;

    e.preventDefault();
    if (!pauseOpen) openPause();
    else closePause();
  }, { passive: false });

  renderAchievementsMenu();

  setStartLabel(hasSave() ? t('menu.continue') : t('menu.start'));

  onStart(startOrContinue);
  onRestart(restart);
})();
