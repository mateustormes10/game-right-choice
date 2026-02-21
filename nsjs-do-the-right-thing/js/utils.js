export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function randomInt(min, max) {
  const a = Math.ceil(min);
  const b = Math.floor(max);
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function pickRandom(array) {
  if (!array || array.length === 0) return null;
  return array[Math.floor(Math.random() * array.length)];
}

export function safeNumber(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

export function formatSigned(n) {
  if (!Number.isFinite(n)) return String(n);
  if (n > 0) return `+${n}`;
  return `${n}`;
}

export function setCookie(name, value, { days = 365, path = '/' } = {}) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  const safeValue = encodeURIComponent(String(value));
  document.cookie = `${encodeURIComponent(name)}=${safeValue}; Expires=${expires}; Path=${path}; SameSite=Lax`;
}

export function getCookie(name) {
  const encodedName = encodeURIComponent(name) + '=';
  const parts = (document.cookie || '').split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(encodedName)) {
      return decodeURIComponent(trimmed.slice(encodedName.length));
    }
  }
  return null;
}

export function setCookieJSON(name, obj, options) {
  setCookie(name, JSON.stringify(obj), options);
}

export function getCookieJSON(name, fallback = null) {
  try {
    const raw = getCookie(name);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
