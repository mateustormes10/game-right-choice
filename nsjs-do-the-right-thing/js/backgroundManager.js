const BG_FILES = {
  default: 'backgroundRightChoice.png',
  happy: 'playerHappy.png',
  sad: 'playerSad.png',
};

export function setBackground(kind) {
  const file = BG_FILES[kind] || BG_FILES.default;
  const gameEl = document.getElementById('game');
  if (!gameEl) return;

  const url = new URL(`../assets/images/${file}`, import.meta.url).toString();
  gameEl.style.setProperty('--bg-image', `url("${url}")`);
}

export function backgroundForMorality(karmaDelta) {
  const n = Number(karmaDelta);
  if (!Number.isFinite(n) || n === 0) return 'default';
  return n > 0 ? 'happy' : 'sad';
}

export function backgroundForReputation(reputation) {
  const n = Number(reputation);
  if (!Number.isFinite(n)) return 'default';
  if (n >= 10) return 'happy';
  if (n <= -10) return 'sad';
  return 'default';
}
