import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(String(key), String(value));
    },
    removeItem(key) {
      data.delete(key);
    }
  };
}

const memory = createMemoryStorage();
globalThis.localStorage = memory;
globalThis.window = { localStorage: memory };

const {
  STORAGE_KEY,
  CORRUPT_BACKUP_KEY,
  loadState,
  saveState,
  resetState,
  sanitizeState,
  getStorageIssue,
  isPersistBlocked
} = await import('../js/store.js');

beforeEach(() => {
  memory.removeItem(STORAGE_KEY);
  memory.removeItem(CORRUPT_BACKUP_KEY);
  resetState();
  memory.removeItem(STORAGE_KEY);
});

test('sanitizeState convierte números y descarta HTML en campos de progreso', () => {
  const clean = sanitizeState({
    xp: '12<img>',
    streak: '3',
    dailyGoal: 50,
    weeklyXp: { '2027-01-01': '9', bad: 4 },
    completedLessons: {
      saludos: { bestScore: '88', times: 2 }
    },
    customCards: [
      { id: 'c1', en: '<b>Hi</b>', es: 'Hola' },
      { id: 'bad' }
    ],
    settings: { theme: 'dark', soundEffects: 'yes' }
  });

  assert.equal(clean.xp, 0);
  assert.equal(clean.streak, 3);
  assert.equal(clean.weeklyXp['2027-01-01'], 9);
  assert.equal(clean.weeklyXp.bad, undefined);
  assert.equal(clean.completedLessons.saludos.bestScore, 88);
  assert.equal(clean.customCards.length, 1);
  assert.equal(clean.customCards[0].en, '<b>Hi</b>');
  assert.equal(clean.settings.theme, 'dark');
  assert.equal(clean.settings.soundEffects, true);
});

test('loadState no borra datos corruptos y bloquea el guardado', () => {
  memory.setItem(STORAGE_KEY, '{esto no es json');
  const state = loadState();
  assert.equal(state.xp, 0);
  assert.equal(memory.getItem(STORAGE_KEY), '{esto no es json');
  assert.equal(memory.getItem(CORRUPT_BACKUP_KEY), '{esto no es json');
  assert.equal(isPersistBlocked(), true);
  assert.match(getStorageIssue() || '', /dañado/);

  state.xp = 40;
  assert.equal(saveState(state), false);
  assert.equal(memory.getItem(STORAGE_KEY), '{esto no es json');
});

test('resetState permite volver a guardar después de datos corruptos', () => {
  memory.setItem(STORAGE_KEY, 'null');
  loadState();
  const fresh = resetState();
  assert.equal(fresh.xp, 0);
  assert.equal(isPersistBlocked(), false);
  fresh.xp = 15;
  assert.equal(saveState(fresh), true);
  const reloaded = loadState();
  assert.equal(reloaded.xp, 15);
});

test('saveState informa si el almacenamiento falla', () => {
  const originalSet = memory.setItem.bind(memory);
  memory.setItem = () => {
    throw new Error('quota');
  };
  const state = loadState();
  state.xp = 5;
  assert.equal(saveState(state), false);
  assert.match(getStorageIssue() || '', /No se pudo guardar/);
  memory.setItem = originalSet;
});
