import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getLevel, getUnits, LEVELS } from '../js/vocab.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFile(new URL(p, root), 'utf8');

function parseCsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line) continue;
    const cells = [];
    let cur = '', q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      else if (ch === ',' && !q) { cells.push(cur); cur = ''; }
      else cur += ch;
    }
    cells.push(cur);
    rows.push({ word: cells[0], type: cells[1], level: cells[2] });
  }
  return rows;
}

const source = parseCsv(await read('data/cefr/words.csv'));
const dropped = JSON.parse(await read('data/cefr/dropped-variants.json'));

test('la lista fuente completa tiene 9.984 palabras', () => {
  assert.equal(source.length, 9984);
});

for (const lv of LEVELS) {
  test(`${lv}: el conteo coincide con la fuente (menos variantes descartadas)`, async () => {
    const data = await getLevel(lv);
    const inSource = source.filter((r) => r.level === lv).length;
    const droppedHere = dropped.filter((d) => d.level === lv).length;
    assert.equal(data.entries.length, inSource - droppedHere);
    assert.equal(data.count, data.entries.length);
  });

  test(`${lv}: cada palabra fuente está en el archivo o en la lista de descartadas`, async () => {
    const data = await getLevel(lv);
    const key = (w, p) => `${w}\u0000${p}`;
    const have = new Set(data.entries.map((e) => key(e.word, e.pos)));
    const gone = new Set(dropped.map((d) => key(d.word, d.pos)));
    for (const r of source.filter((r) => r.level === lv)) {
      assert.ok(have.has(key(r.word, r.type)) || gone.has(key(r.word, r.type)), `falta ${r.word} (${r.type})`);
    }
  });

  test(`${lv}: cada entrada tiene word/pos/level/es y nivel correcto`, async () => {
    const data = await getLevel(lv);
    for (const e of data.entries) {
      for (const f of ['id', 'word', 'pos', 'level', 'es']) {
        assert.equal(typeof e[f], 'string', `${e.id}: ${f}`);
        assert.ok(e[f].trim().length > 0, `${e.id}: ${f} vacío`);
      }
      assert.equal(e.level, lv);
    }
  });

  test(`${lv}: las unidades cubren todas las palabras exactamente una vez`, async () => {
    const data = await getLevel(lv);
    const units = await getUnits(lv);
    const seen = new Set();
    for (const u of units) {
      assert.ok(u.words.length >= 10 && u.words.length <= 40, `${u.id}: ${u.words.length} palabras`);
      for (const w of u.words) {
        assert.ok(w, `${u.id}: id sin resolver`);
        assert.equal(w.unit, u.id);
        assert.ok(!seen.has(w.id), `repetida ${w.id}`);
        seen.add(w.id);
      }
    }
    assert.equal(seen.size, data.entries.length);
  });
}

test('los ids son únicos en todos los niveles', async () => {
  const ids = (await Promise.all(LEVELS.map(getLevel))).flatMap((d) => d.entries.map((e) => e.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test('getLevel rechaza niveles no soportados', () => {
  assert.throws(() => getLevel('C2'));
});
