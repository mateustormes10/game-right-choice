const STORAGE_KEY = 'right-choice.lang.v1';

const DICT = {
  en: {
    'hud.health': 'Health',
    'hud.money': 'Money',
    'hud.karma': 'Karma',
    'hud.reputation': 'Reputation',
    'hud.day': 'Day',

    'menu.start': 'Start',
    'menu.continue': 'Continue',
    'menu.credits': 'Credits',
    'menu.language': 'Language',
    'menu.music': 'Music',
    'menu.musicOn': 'On',
    'menu.musicOff': 'Off',
    'menu.volume': 'Volume',
    'menu.achievements': 'Achievements (Endings)',

    'pause.title': 'Paused',
    'pause.subtitle': 'Game is paused.',
    'pause.continue': 'Continue',
    'pause.menu': 'Back to Menu',
    'pause.restart': 'Restart Questions',

    'credits.title': 'Credits',
    'credits.dev': 'Developer:',
    'credits.jam': 'Game Jam:',
    'credits.back': 'Back',

    'end.restart': 'Restart',

    'achievement.locked': '—',
    'achievement.unlocked': 'Unlocked',

    'ending.good.title': 'Good Ending — The city breathes',
    'ending.good.text': 'You paid the price for difficult choices. Still, something changed: people trust, small gestures turn into a chain, and the city begins to heal.',
    'ending.neutral.title': 'Neutral Ending — Nothing truly changes',
    'ending.neutral.text': 'You survived. Sometimes you did the right thing, sometimes you didn’t. The city moves on — the same as always.',
    'ending.bad.title': 'Bad Ending — The city rots',
    'ending.bad.text': 'You always found a way to win now. In the end, the world looked like your choices: cold, suspicious, and violent.',

    'gameover.title': 'Game Over',
    'gameover.text': 'You didn’t make it. Some decisions have a price the body can’t pay.',

    'ach.good': 'Good Ending — The city prospers',
    'ach.neutral': 'Neutral Ending — You made it',
    'ach.bad': 'Bad Ending — Chaos',
  },
  es: {
    'hud.health': 'Salud',
    'hud.money': 'Dinero',
    'hud.karma': 'Karma',
    'hud.reputation': 'Reputación',
    'hud.day': 'Día',

    'menu.start': 'Iniciar',
    'menu.continue': 'Continuar',
    'menu.credits': 'Créditos',
    'menu.language': 'Idioma',
    'menu.music': 'Música',
    'menu.musicOn': 'Activada',
    'menu.musicOff': 'Desactivada',
    'menu.volume': 'Volumen',
    'menu.achievements': 'Logros (Finales)',

    'pause.title': 'Pausado',
    'pause.subtitle': 'El juego está en pausa.',
    'pause.continue': 'Continuar',
    'pause.menu': 'Volver al menú',
    'pause.restart': 'Reiniciar preguntas',

    'credits.title': 'Créditos',
    'credits.dev': 'Desarrollador:',
    'credits.jam': 'Game Jam:',
    'credits.back': 'Volver',

    'end.restart': 'Reiniciar',

    'achievement.locked': '—',
    'achievement.unlocked': 'Desbloqueado',

    'ending.good.title': 'Final Bueno — La ciudad respira',
    'ending.good.text': 'Pagaste caro por decisiones difíciles. Aun así, algo cambió: la gente confía, los pequeños gestos se vuelven cadena y la ciudad empieza a sanar.',
    'ending.neutral.title': 'Final Neutro — Nada cambia de verdad',
    'ending.neutral.text': 'Sobreviviste. A veces hiciste lo correcto, a veces no. La ciudad sigue — igual que siempre.',
    'ending.bad.title': 'Final Malo — La ciudad se pudre',
    'ending.bad.text': 'Siempre encontraste una forma de ganar ahora. Al final, el mundo se pareció a tus elecciones: frío, desconfiado y violento.',

    'gameover.title': 'Game Over',
    'gameover.text': 'No lo lograste. Algunas decisiones tienen un precio que el cuerpo no puede pagar.',

    'ach.good': 'Final Bueno — La ciudad prospera',
    'ach.neutral': 'Final Neutro — Lo lograste',
    'ach.bad': 'Final Malo — Caos',
  },
  pt: {
    'hud.health': 'Vida',
    'hud.money': 'Dinheiro',
    'hud.karma': 'Karma',
    'hud.reputation': 'Reputação',
    'hud.day': 'Dia',

    'menu.start': 'Iniciar',
    'menu.continue': 'Continuar',
    'menu.credits': 'Créditos',
    'menu.language': 'Idioma',
    'menu.music': 'Música',
    'menu.musicOn': 'Ligada',
    'menu.musicOff': 'Desligada',
    'menu.volume': 'Volume',
    'menu.achievements': 'Achievements (Finais)',

    'pause.title': 'Pausado',
    'pause.subtitle': 'O jogo está pausado.',
    'pause.continue': 'Continuar',
    'pause.menu': 'Voltar ao menu',
    'pause.restart': 'Reiniciar perguntas',

    'credits.title': 'Créditos',
    'credits.dev': 'Desenvolvedor:',
    'credits.jam': 'Game Jam:',
    'credits.back': 'Voltar',

    'end.restart': 'Recomeçar',

    'achievement.locked': '—',
    'achievement.unlocked': 'Desbloqueado',

    'ending.good.title': 'Final Bom — A cidade respira',
    'ending.good.text': 'Você pagou caro por escolhas difíceis. Mesmo assim, algo mudou: pessoas confiam, pequenos gestos viram corrente, e a cidade começa a se curar.',
    'ending.neutral.title': 'Final Neutro — Nada muda de verdade',
    'ending.neutral.text': 'Você sobreviveu. Às vezes fez o certo, às vezes não. A cidade segue em frente — do mesmo jeito que sempre foi.',
    'ending.bad.title': 'Final Ruim — A cidade apodrece',
    'ending.bad.text': 'Você sempre encontrou um jeito de ganhar agora. No fim, o mundo ficou parecido com as suas escolhas: frio, desconfiado e violento.',

    'gameover.title': 'Game Over',
    'gameover.text': 'Você não resistiu. Algumas decisões têm um preço que o corpo não paga.',

    'ach.good': 'Final Bom — A cidade prospera',
    'ach.neutral': 'Final Neutro — Sobreviveu',
    'ach.bad': 'Final Ruim — Caos',
  },
};

let lang = 'en';

function loadLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ['en', 'es', 'pt'].includes(stored)) lang = stored;
  } catch {
    // ignore
  }
}

function saveLang() {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export function initI18n() {
  loadLang();
  return { lang };
}

export function getLang() {
  return lang;
}

export function setLang(nextLang) {
  if (!['en', 'es', 'pt'].includes(nextLang)) return;
  lang = nextLang;
  saveLang();
}

export function t(key) {
  return DICT[lang]?.[key] ?? DICT.en?.[key] ?? key;
}

export function applyI18nToDocument(root = document) {
  const nodes = root.querySelectorAll('[data-i18n]');
  for (const el of nodes) {
    const k = el.getAttribute('data-i18n');
    if (!k) continue;
    el.textContent = t(k);
  }
}

export function localizeText(maybeMap) {
  if (typeof maybeMap === 'string') return maybeMap;
  if (!maybeMap || typeof maybeMap !== 'object') return '';
  return maybeMap[lang] ?? maybeMap.en ?? maybeMap.pt ?? maybeMap.es ?? '';
}

export function localizeEvent(event) {
  return {
    ...event,
    text: localizeText(event.text),
    choices: Array.isArray(event.choices)
      ? event.choices.map((c) => ({
          ...c,
          text: localizeText(c.text),
        }))
      : [],
  };
}
