import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const swSource = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

test('el service worker usa red primero y caché de respaldo', () => {
  assert.match(swSource, /fetch\(event\.request\)/);
  assert.match(swSource, /caches\.match\(event\.request\)/);
  assert.doesNotMatch(swSource, /if \(cached\) return cached/);
});

test('al activar solo borra cachés propias de HablaYa', () => {
  assert.match(swSource, /startsWith\(CACHE_PREFIX\)/);
  assert.match(swSource, /hablaya-/);
  assert.doesNotMatch(swSource, /keys\.filter\(\(key\) => key !== CACHE_NAME\)/);
});

test('no cachea rutas de API ni peticiones de otro origen', () => {
  assert.match(swSource, /url\.origin !== self\.location\.origin/);
  assert.match(swSource, /\/api\//);
});

test('el precache incluye los iconos PNG y logic.js', () => {
  assert.match(swSource, /icon-192\.png/);
  assert.match(swSource, /icon-512\.png/);
  assert.match(swSource, /apple-touch-icon\.png/);
  assert.match(swSource, /js\/logic\.js/);
});
