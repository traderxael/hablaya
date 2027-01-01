// HablaYa — Persistencia local (localStorage) + Repetición espaciada SM-2

export const STORAGE_KEY = 'hablaya_state_v1';
export const CORRUPT_BACKUP_KEY = 'hablaya_state_v1_corrupt';

const MAX_CUSTOM_CARDS = 200;
const MAX_TEXT = 240;
const MAX_ERROR_BANK = 24;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayISO() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const MAX_HEARTS = 5;
const HEART_REGEN_MS = 20 * 60 * 1000; // 1 corazón cada 20 min

let storageIssue = null;
let persistBlocked = false;

function getLocalStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch {
    storageIssue = 'Este navegador bloquea el almacenamiento local. El progreso no se guardará al cerrar.';
  }
  return null;
}

export function getStorageIssue() {
  return storageIssue;
}

export function clearStorageIssue() {
  storageIssue = null;
}

export function isPersistBlocked() {
  return persistBlocked;
}

function asFiniteNumber(value, fallback, min = -Infinity, max = Infinity) {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function asBoolean(value, fallback) {
  return typeof value === 'boolean' ? value : fallback;
}

function asTrimmedString(value, max = MAX_TEXT) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).trim().slice(0, max);
}

function sanitizeWeeklyXp(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (!ISO_DATE.test(key)) continue;
    const xp = asFiniteNumber(value, NaN, 0, 1_000_000);
    if (Number.isFinite(xp)) out[key] = xp;
  }
  return out;
}

function sanitizeCompletedLessons(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (!key || typeof key !== 'string' || key.length > 64) continue;
    if (!value || typeof value !== 'object') continue;
    out[key] = {
      bestScore: asFiniteNumber(value.bestScore, 0, 0, 100),
      times: asFiniteNumber(value.times, 1, 1, 100_000)
    };
  }
  return out;
}

function sanitizeCardProgress(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (!key || typeof key !== 'string' || key.length > 80) continue;
    if (!value || typeof value !== 'object') continue;
    out[key] = {
      reps: asFiniteNumber(value.reps, 0, 0, 10_000),
      interval: asFiniteNumber(value.interval, 0, 0, 10_000),
      ease: asFiniteNumber(value.ease, 2.5, 1.3, 3.5),
      due: asFiniteNumber(value.due, 0, 0, Number.MAX_SAFE_INTEGER)
    };
  }
  return out;
}

function sanitizeCustomCard(card) {
  if (!card || typeof card !== 'object') return null;
  const en = asTrimmedString(card.en);
  const es = asTrimmedString(card.es);
  if (!en || !es) return null;
  const id = asTrimmedString(card.id, 80) || `custom-${Date.now()}`;
  return {
    id,
    lessonId: 'custom',
    en,
    es,
    ipa: asTrimmedString(card.ipa, 80),
    ph: asTrimmedString(card.ph, 80),
    exampleEn: asTrimmedString(card.exampleEn),
    exampleEs: asTrimmedString(card.exampleEs),
    tip: asTrimmedString(card.tip),
    isCustom: true
  };
}

function sanitizeCustomCards(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const cards = [];
  for (const item of raw) {
    const card = sanitizeCustomCard(item);
    if (!card || seen.has(card.id)) continue;
    seen.add(card.id);
    cards.push(card);
    if (cards.length >= MAX_CUSTOM_CARDS) break;
  }
  return cards;
}

function sanitizeErrorBank(raw) {
  if (!Array.isArray(raw)) return [];
  const ids = [];
  for (const item of raw) {
    const id = asTrimmedString(item, 80);
    if (!id || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length >= MAX_ERROR_BANK) break;
  }
  return ids;
}

function sanitizeSettings(raw, base) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const theme = src.theme === 'dark' ? 'dark' : 'light';
  const speechRate = asFiniteNumber(src.speechRate, base.speechRate, 0.55, 1.25);
  return {
    theme,
    soundEffects: asBoolean(src.soundEffects, base.soundEffects),
    speechRate,
    voiceURI: asTrimmedString(src.voiceURI, 200),
    showPhonetics: asBoolean(src.showPhonetics, base.showPhonetics)
  };
}

export function defaultState() {
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastStudyDate: null,
    dailyGoal: 50,
    hearts: MAX_HEARTS,
    heartsUpdatedAt: Date.now(),
    weeklyXp: {}, // { 'YYYY-MM-DD': number }
    completedLessons: {}, // { [lessonId]: { bestScore: 0..100, times: number } }
    cardProgress: {}, // { [cardId]: { reps, interval, ease, due } }
    customCards: [], // user-added flashcards
    errorBank: [], // array of vocab ids to review
    totalAnswered: 0,
    totalCorrect: 0,
    totalReviews: 0,
    settings: {
      theme: 'light',
      soundEffects: true,
      speechRate: 0.9,
      voiceURI: '',
      showPhonetics: true
    }
  };
}

export function sanitizeState(parsed) {
  const base = defaultState();
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return base;
  }

  const lastStudyDate =
    typeof parsed.lastStudyDate === 'string' && ISO_DATE.test(parsed.lastStudyDate)
      ? parsed.lastStudyDate
      : null;

  const dailyGoalRaw = asFiniteNumber(parsed.dailyGoal, 50, 1, 500);
  const dailyGoal = [20, 50, 100].includes(dailyGoalRaw) ? dailyGoalRaw : 50;

  return {
    xp: asFiniteNumber(parsed.xp, 0, 0, 10_000_000),
    streak: asFiniteNumber(parsed.streak, 0, 0, 100_000),
    bestStreak: asFiniteNumber(parsed.bestStreak, 0, 0, 100_000),
    lastStudyDate,
    dailyGoal,
    hearts: asFiniteNumber(parsed.hearts, MAX_HEARTS, 0, MAX_HEARTS),
    heartsUpdatedAt: asFiniteNumber(parsed.heartsUpdatedAt, Date.now(), 0, Number.MAX_SAFE_INTEGER),
    weeklyXp: sanitizeWeeklyXp(parsed.weeklyXp),
    completedLessons: sanitizeCompletedLessons(parsed.completedLessons),
    cardProgress: sanitizeCardProgress(parsed.cardProgress),
    customCards: sanitizeCustomCards(parsed.customCards),
    errorBank: sanitizeErrorBank(parsed.errorBank),
    totalAnswered: asFiniteNumber(parsed.totalAnswered, 0, 0, 10_000_000),
    totalCorrect: asFiniteNumber(parsed.totalCorrect, 0, 0, 10_000_000),
    totalReviews: asFiniteNumber(parsed.totalReviews, 0, 0, 10_000_000),
    settings: sanitizeSettings(parsed.settings, base.settings)
  };
}

function backupCorruptRaw(raw) {
  const storage = getLocalStorage();
  if (!storage || typeof raw !== 'string') return;
  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw.slice(0, 200_000));
  } catch {
    // Backup is best-effort; the original key is left untouched until reset.
  }
}

export function loadState() {
  persistBlocked = false;
  storageIssue = null;
  const storage = getLocalStorage();
  if (!storage) {
    storageIssue =
      storageIssue ||
      'Este navegador bloquea el almacenamiento local. El progreso no se guardará al cerrar.';
    return defaultState();
  }

  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    storageIssue = 'No se pudo leer el progreso guardado. Puedes seguir estudiando, pero los cambios podrían no persistir.';
    persistBlocked = true;
    return defaultState();
  }

  if (!raw) return defaultState();

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('invalid-state');
    }
    return sanitizeState(parsed);
  } catch {
    backupCorruptRaw(raw);
    persistBlocked = true;
    storageIssue =
      'El progreso guardado está dañado y no se sobrescribió. Puedes seguir practicando en esta sesión o reiniciar el progreso desde Ajustes.';
    return defaultState();
  }
}

export function saveState(state) {
  if (persistBlocked) {
    storageIssue =
      storageIssue ||
      'El progreso no se está guardando porque los datos anteriores están dañados. Reinicia el progreso para volver a guardar.';
    return false;
  }
  const storage = getLocalStorage();
  if (!storage) {
    storageIssue =
      'Este navegador bloquea el almacenamiento local. El progreso no se guardará al cerrar.';
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
    if (storageIssue && storageIssue.includes('guardar')) storageIssue = null;
    return true;
  } catch {
    storageIssue =
      'No se pudo guardar el progreso (almacenamiento lleno o modo privado). Los cambios de esta sesión podrían perderse.';
    return false;
  }
}

export function resetState() {
  persistBlocked = false;
  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.removeItem(CORRUPT_BACKUP_KEY);
    } catch {
      // Ignore backup cleanup failures.
    }
  }
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}

export function getTodayXp(state) {
  return asFiniteNumber(state?.weeklyXp?.[todayISO()], 0, 0, 1_000_000);
}

export function getActiveStreak(state) {
  if (!state.lastStudyDate) return 0;
  const today = todayISO();
  const yesterday = getYesterdayISO();
  if (state.lastStudyDate === today || state.lastStudyDate === yesterday) {
    return asFiniteNumber(state.streak, 0, 0, 100_000);
  }
  return 0;
}

export function getHearts(state) {
  const now = Date.now();
  let hearts = typeof state.hearts === 'number' ? state.hearts : MAX_HEARTS;
  let updated = typeof state.heartsUpdatedAt === 'number' ? state.heartsUpdatedAt : now;

  if (hearts < MAX_HEARTS) {
    const elapsed = Math.max(0, now - updated);
    const gained = Math.floor(elapsed / HEART_REGEN_MS);
    if (gained > 0) {
      hearts = Math.min(MAX_HEARTS, hearts + gained);
      updated = hearts === MAX_HEARTS ? now : updated + gained * HEART_REGEN_MS;
      state.hearts = hearts;
      state.heartsUpdatedAt = updated;
      saveState(state);
    }
  }
  return hearts;
}

export function getMinutesUntilNextHeart(state) {
  const hearts = getHearts(state);
  if (hearts >= MAX_HEARTS) return 0;
  const elapsed = Math.max(0, Date.now() - (state.heartsUpdatedAt || Date.now()));
  const remainingMs = Math.max(0, HEART_REGEN_MS - (elapsed % HEART_REGEN_MS));
  return Math.max(1, Math.ceil(remainingMs / 60000));
}

export function loseHeart(state) {
  const current = getHearts(state);
  if (current <= 0) return 0;
  if (current === MAX_HEARTS) {
    state.heartsUpdatedAt = Date.now();
  }
  state.hearts = Math.max(0, current - 1);
  saveState(state);
  return state.hearts;
}

export function refillHearts(state, amount = MAX_HEARTS) {
  const current = getHearts(state);
  state.hearts = Math.min(MAX_HEARTS, current + amount);
  state.heartsUpdatedAt = Date.now();
  saveState(state);
  return state.hearts;
}

export function recordXp(state, amount) {
  const today = todayISO();
  const yesterday = getYesterdayISO();
  const gain = Math.max(0, Math.round(asFiniteNumber(amount, 0, 0, 10_000)));

  state.xp = asFiniteNumber(state.xp, 0, 0, 10_000_000) + gain;
  state.weeklyXp[today] = asFiniteNumber(state.weeklyXp[today], 0, 0, 1_000_000) + gain;

  if (state.lastStudyDate !== today) {
    if (state.lastStudyDate === yesterday) {
      state.streak = Math.max(1, asFiniteNumber(state.streak, 0, 0, 100_000) + 1);
    } else {
      state.streak = 1;
    }
    state.lastStudyDate = today;
    state.bestStreak = Math.max(asFiniteNumber(state.bestStreak, 0, 0, 100_000), state.streak);
  }
  saveState(state);
}

export function recordAnswer(state, vocabId, isCorrect) {
  state.totalAnswered = asFiniteNumber(state.totalAnswered, 0, 0, 10_000_000) + 1;
  if (isCorrect) {
    state.totalCorrect = asFiniteNumber(state.totalCorrect, 0, 0, 10_000_000) + 1;
    state.errorBank = state.errorBank.filter((id) => id !== vocabId);
  } else if (vocabId && !state.errorBank.includes(vocabId)) {
    state.errorBank.push(vocabId);
    if (state.errorBank.length > 24) state.errorBank.shift();
  }
  saveState(state);
}

export function markLessonCompleted(state, lessonId, accuracy) {
  if (!lessonId) return;
  const prev = state.completedLessons[lessonId];
  state.completedLessons[lessonId] = {
    bestScore: prev ? Math.max(prev.bestScore, accuracy) : accuracy,
    times: prev ? prev.times + 1 : 1
  };
  saveState(state);
}

// SM-2 inspired spaced repetition scheduling
export function reviewCard(state, cardId, quality) {
  // quality: 0 = again, 1 = hard, 2 = good, 3 = easy
  const now = Date.now();
  const prev = state.cardProgress[cardId] || {
    reps: 0,
    interval: 0,
    ease: 2.5,
    due: 0
  };

  let { reps, interval, ease } = prev;
  if (quality === 0) {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    prev.due = now + 60 * 1000; // 1 min
  } else if (quality === 1) {
    reps = Math.max(1, reps);
    interval = Math.max(0.5, interval ? interval * 1.2 : 0.5);
    ease = Math.max(1.3, ease - 0.1);
    prev.due = now + 10 * 60 * 1000; // 10 min
  } else if (quality === 2) {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
    prev.due = now + interval * 24 * 60 * 60 * 1000;
  } else {
    reps += 1;
    ease = Math.min(3.0, ease + 0.15);
    interval = reps === 1 ? 4 : Math.round(Math.max(4, interval) * ease * 1.25);
    prev.due = now + interval * 24 * 60 * 60 * 1000;
  }

  state.cardProgress[cardId] = { reps, interval, ease, due: prev.due };
  state.totalReviews += 1;
  recordXp(state, quality === 0 ? 1 : 3);
  saveState(state);
}

export function getLast7Days(state) {
  const names = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const today = new Date();
  const list = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${day}`;
    list.push({
      iso,
      label: names[d.getDay()],
      xp: asFiniteNumber(state.weeklyXp[iso], 0, 0, 1_000_000),
      isToday: i === 0
    });
  }
  return list;
}
