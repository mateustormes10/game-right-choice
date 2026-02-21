import { formatSigned } from './utils.js';
import { t } from './i18n.js';

const dom = {};

function setText(el, text) {
  if (!el) return;
  el.textContent = text;
}

function pulse(el) {
  if (!el) return;
  el.classList.remove('pulse');
  // force reflow
  void el.offsetWidth;
  el.classList.add('pulse');
}

function karmaToAccent(karma) {
  if (karma >= 20) return '#34d399'; // green
  if (karma <= -10) return '#fb7185'; // red
  return '#7dd3fc'; // neutral
}

export function initUI() {
  dom.health = document.getElementById('health');
  dom.money = document.getElementById('money');
  dom.karma = document.getElementById('karma');
  dom.reputation = document.getElementById('reputation');
  dom.day = document.getElementById('day');

  dom.eventBox = document.getElementById('eventBox');
  dom.eventText = document.getElementById('eventText');
  dom.choices = document.getElementById('choices');

  dom.startScreen = document.getElementById('startScreen');
  dom.startBtn = document.getElementById('startBtn');
  dom.creditsBtn = document.getElementById('creditsBtn');

  dom.musicToggle = document.getElementById('musicToggle');
  dom.volumeSlider = document.getElementById('volumeSlider');
  dom.volumeValue = document.getElementById('volumeValue');
  dom.languageSelect = document.getElementById('languageSelect');
  dom.achievementsList = document.getElementById('achievementsList');

  dom.creditsScreen = document.getElementById('creditsScreen');
  dom.creditsBackBtn = document.getElementById('creditsBackBtn');

  dom.pauseScreen = document.getElementById('pauseScreen');
  dom.pauseContinueBtn = document.getElementById('pauseContinueBtn');
  dom.pauseMenuBtn = document.getElementById('pauseMenuBtn');
  dom.pauseRestartBtn = document.getElementById('pauseRestartBtn');

  dom.endScreen = document.getElementById('endScreen');
  dom.endTitle = document.getElementById('endTitle');
  dom.endText = document.getElementById('endText');
  dom.restartBtn = document.getElementById('restartBtn');

  return dom;
}

export function setLanguageUI(lang) {
  if (dom.languageSelect) dom.languageSelect.value = lang;
}

export function onLanguageChange(handler) {
  dom.languageSelect?.addEventListener('change', handler);
}

export function getLanguageSelection() {
  return dom.languageSelect?.value;
}

export function setStartLabel(label) {
  setText(dom.startBtn, label);
}

export function onStart(handler) {
  dom.startBtn?.addEventListener('click', handler);
}

export function onCredits(handler) {
  dom.creditsBtn?.addEventListener('click', handler);
}

export function onCreditsBack(handler) {
  dom.creditsBackBtn?.addEventListener('click', handler);
}

export function showCredits(show) {
  dom.creditsScreen?.classList.toggle('hidden', !show);
}

export function showPause(show) {
  dom.pauseScreen?.classList.toggle('hidden', !show);
}

export function onPauseContinue(handler) {
  dom.pauseContinueBtn?.addEventListener('click', handler);
}

export function onPauseMenu(handler) {
  dom.pauseMenuBtn?.addEventListener('click', handler);
}

export function onPauseRestart(handler) {
  dom.pauseRestartBtn?.addEventListener('click', handler);
}

export function onToggleMusic(handler) {
  dom.musicToggle?.addEventListener('click', handler);
}

export function onVolumeChange(handler) {
  dom.volumeSlider?.addEventListener('input', handler);
}

export function setMusicUI({ enabled, volume01 }) {
  const on = Boolean(enabled);
  if (dom.musicToggle) {
    dom.musicToggle.setAttribute('aria-pressed', String(on));
    dom.musicToggle.textContent = on ? t('menu.musicOn') : t('menu.musicOff');
  }

  const pct = Math.round((Number(volume01) || 0) * 100);
  if (dom.volumeSlider) dom.volumeSlider.value = String(pct);
  if (dom.volumeValue) dom.volumeValue.textContent = `${pct}%`;
}

export function getVolumeSliderValue01() {
  const pct = Number(dom.volumeSlider?.value ?? 0);
  const clamped = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  return clamped / 100;
}

export function onRestart(handler) {
  dom.restartBtn?.addEventListener('click', handler);
}

export function renderHUD(player) {
  setText(dom.health, `${Math.round(player.health)}`);
  setText(dom.money, `${Math.round(player.money)}`);
  setText(dom.karma, `${Math.round(player.karma)}`);
  setText(dom.reputation, `${Math.round(player.reputation)}`);
  setText(dom.day, `${Math.round(player.day)}/7`);

  const accent = karmaToAccent(player.karma);
  document.documentElement.style.setProperty('--accent', accent);
}

export function showStart(show) {
  dom.startScreen?.classList.toggle('hidden', !show);
}

export function showEnd(show, { title = '', text = '' } = {}) {
  dom.endScreen?.classList.toggle('hidden', !show);
  if (show) {
    setText(dom.endTitle, title);
    setText(dom.endText, text);
  }
}

export function showEventBox(show) {
  dom.eventBox?.classList.toggle('hidden', !show);
  if (show) dom.eventBox?.classList.add('fade-in');
}

export function renderAchievements(items) {
  if (!dom.achievementsList) return;

  dom.achievementsList.innerHTML = '';

  for (const item of items) {
    const li = document.createElement('li');
    li.className = `achievement${item.achieved ? ' achieved' : ''}`;

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = item.title;

    const status = document.createElement('span');
    status.className = 'status';
    status.textContent = item.achieved ? t('achievement.unlocked') : t('achievement.locked');

    li.appendChild(name);
    li.appendChild(status);
    dom.achievementsList.appendChild(li);
  }
}

export function renderEvent(event, onPickChoice) {
  setText(dom.eventText, event.text);

  dom.choices.innerHTML = '';
  for (const choice of event.choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = choice.text;
    btn.addEventListener('click', () => onPickChoice(choice));
    dom.choices.appendChild(btn);
  }
}

export function renderEffectsFeedback(changed) {
  if (!changed) return;

  if (changed.health) pulse(dom.health);
  if (changed.money) pulse(dom.money);
  if (changed.karma) pulse(dom.karma);
  if (changed.reputation) pulse(dom.reputation);
}

export function describeChoiceEffects(effects = {}) {
  const parts = [];
  for (const [key, value] of Object.entries(effects)) {
    if (key === 'flags') continue;
    if (!Number.isFinite(value) || value === 0) continue;
    if (!['health', 'money', 'karma', 'reputation'].includes(key)) continue;

    const label = key === 'health' ? 'Vida' : key === 'money' ? 'Dinheiro' : key === 'karma' ? 'Karma' : 'Reputação';
    parts.push(`${label} ${formatSigned(value)}`);
  }
  return parts.join(' · ');
}
