import { clamp } from './utils.js';

export function initGame(canvas) {
  const ctx = canvas.getContext('2d');

  const state = {
    running: false,
    paused: false,
    keys: new Set(),
    player: { x: 0.5, y: 0.5, speed: 0.55 },
    lastT: 0,
  };

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      state.keys.add(k);
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    state.keys.delete(e.key.toLowerCase());
  }

  function resizeToCssPixels() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const w = Math.round(rect.width * dpr);
    const h = Math.round((rect.width * 9) / 16 * dpr);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function update(dt) {
    if (state.paused) return;

    const dx = (state.keys.has('arrowright') || state.keys.has('d') ? 1 : 0) - (state.keys.has('arrowleft') || state.keys.has('a') ? 1 : 0);
    const dy = (state.keys.has('arrowdown') || state.keys.has('s') ? 1 : 0) - (state.keys.has('arrowup') || state.keys.has('w') ? 1 : 0);

    const len = Math.hypot(dx, dy) || 1;
    const vx = (dx / len) * state.player.speed;
    const vy = (dy / len) * state.player.speed;

    state.player.x = clamp(state.player.x + vx * dt, 0.05, 0.95);
    state.player.y = clamp(state.player.y + vy * dt, 0.08, 0.92);
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;

    // transparent canvas (background image is behind)
    ctx.clearRect(0, 0, w, h);

    // player
    const px = state.player.x * w;
    const py = state.player.y * h;

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(6, Math.floor(w / 90)), 0, Math.PI * 2);
    ctx.fill();

    // outline
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function frame(t) {
    if (!state.running) return;
    resizeToCssPixels();

    const dtMs = state.lastT ? t - state.lastT : 16;
    state.lastT = t;
    const dt = Math.min(0.04, Math.max(0.008, dtMs / 1000));

    update(dt);
    draw();

    requestAnimationFrame(frame);
  }

  function start() {
    if (state.running) return;
    state.running = true;
    state.lastT = 0;
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    requestAnimationFrame(frame);
  }

  function stop() {
    state.running = false;
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }

  function setPaused(paused) {
    state.paused = Boolean(paused);
  }

  return { start, stop, setPaused };
}
