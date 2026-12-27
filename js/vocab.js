// HablaYa — cargador de vocabulario CEFR (A1–B1).
// Módulo ES sin paso de compilación. Funciona en el navegador (fetch) y en Node (fs).
//
//   import { getLevel, getUnits } from './js/vocab.js';
//   const a1 = await getLevel('A1');   // { level, count, source, units, entries }
//   const units = await getUnits('A1'); // [{ id, title, topic, words: [entry, ...] }]

export const LEVELS = ['A1', 'A2', 'B1'];

const DATA_URL = new URL('../data/', import.meta.url);
const cache = new Map();

function normalizeLevel(level) {
  const lv = String(level || '').trim().toUpperCase();
  if (!LEVELS.includes(lv)) {
    throw new Error(`Nivel no soportado: "${level}". Usa uno de: ${LEVELS.join(', ')}`);
  }
  return lv;
}

async function loadJson(url) {
  if (url.protocol === 'file:') {
    const { readFile } = await import('node:fs/promises');
    return JSON.parse(await readFile(url, 'utf8'));
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo cargar ${url} (${res.status})`);
  return res.json();
}

/** Devuelve el archivo completo de un nivel: { level, count, source, units, entries }. */
export function getLevel(level) {
  const lv = normalizeLevel(level);
  if (!cache.has(lv)) {
    const url = new URL(`vocab-${lv.toLowerCase()}.json`, DATA_URL);
    const p = loadJson(url).catch((err) => {
      cache.delete(lv);
      throw err;
    });
    cache.set(lv, p);
  }
  return cache.get(lv);
}

/** Devuelve las unidades del nivel con sus palabras ya resueltas (en orden del camino). */
export async function getUnits(level) {
  const data = await getLevel(level);
  const byId = new Map(data.entries.map((e) => [e.id, e]));
  return data.units.map((u) => ({
    id: u.id,
    title: u.title,
    topic: u.topic,
    words: u.ids.map((id) => byId.get(id)),
  }));
}
