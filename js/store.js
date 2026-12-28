// HablaYa — Persistencia local (localStorage) + Repetición espaciada SM-2

const STORAGE_KEY = 'hablaya_state_v1';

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

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {})
      },
      weeklyXp: parsed.weeklyXp || {},
      completedLessons: parsed.completedLessons || {},
      cardProgress: parsed.cardProgress || {},
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      errorBank: Array.isArray(parsed.errorBank) ? parsed.errorBank : [],
      hearts: typeof parsed.hearts === 'number' ? Math.max(0, Math.min(MAX_HEARTS, parsed.hearts)) : MAX_HEARTS,
      heartsUpdatedAt: typeof parsed.heartsUpdatedAt === 'number' ? parsed.heartsUpdatedAt : Date.now()
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function resetState() {
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}

export function getTodayXp(state) {
  return state.weeklyXp[todayISO()] || 0;
}

export function getActiveStreak(state) {
  if (!state.lastStudyDate) return 0;
  const today = todayISO();
  const yesterday = getYesterdayISO();
  if (state.lastStudyDate === today || state.lastStudyDate === yesterday) {
    return state.streak;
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
  const gain = Math.max(0, Math.round(amount));

  state.xp += gain;
  state.weeklyXp[today] = (state.weeklyXp[today] || 0) + gain;

  if (state.lastStudyDate !== today) {
    if (state.lastStudyDate === yesterday) {
      state.streak = Math.max(1, state.streak + 1);
    } else {
      state.streak = 1;
    }
    state.lastStudyDate = today;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  }
  saveState(state);
}

export function recordAnswer(state, vocabId, isCorrect) {
  state.totalAnswered += 1;
  if (isCorrect) {
    state.totalCorrect += 1;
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
      xp: state.weeklyXp[iso] || 0,
      isToday: i === 0
    });
  }
  return list;
}
