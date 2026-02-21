const STORAGE_KEY = 'right-choice.audio.v1';

let audioEl = null;
let enabled = false;
let volume = 0.35;

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.enabled === 'boolean') enabled = parsed.enabled;
    if (Number.isFinite(parsed?.volume)) volume = Math.max(0, Math.min(1, parsed.volume));
  } catch {
    // ignore
  }
}

function savePrefs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled, volume }));
  } catch {
    // ignore
  }
}

function ensureAudioEl() {
  if (audioEl) return;
  audioEl = document.createElement('audio');
  audioEl.src = new URL('../assets/audio/musica-jogo.mp3', import.meta.url).toString();
  audioEl.loop = true;
  audioEl.preload = 'auto';
  audioEl.volume = volume;
}

async function startMusic() {
  ensureAudioEl();
  audioEl.volume = volume;
  try {
    await audioEl.play();
  } catch {
    // Autoplay restrictions or missing file.
  }
}

function stopMusic() {
  if (!audioEl) return;
  try {
    audioEl.pause();
  } catch {
    // ignore
  }
}

export function initAudio() {
  loadPrefs();
  return { enabled, volume };
}

export async function unlockAudio() {
  if (enabled) await startMusic();
}

export function setEnabled(nextEnabled) {
  enabled = Boolean(nextEnabled);
  savePrefs();

  if (!enabled) {
    stopMusic();
    return;
  }

  void startMusic();
}

export function setVolume(nextVolume01) {
  volume = Math.max(0, Math.min(1, Number(nextVolume01) || 0));
  savePrefs();

  if (audioEl) audioEl.volume = volume;
}

export function getAudioState() {
  return { enabled, volume };
}
