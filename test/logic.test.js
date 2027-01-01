import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  nextCardIndexAfterReview,
  shouldRenderTab,
  shouldApplyExplainResult,
  isHablayaCacheName,
  staleHablayaCaches,
  isSensitiveRequest
} from '../js/logic.js';

test('escapeHtml neutraliza marcado en texto de usuario', () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert(1)">`),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'
  );
});

test('el filtro Por repasar no salta la siguiente tarjeta al calificar', () => {
  // Estaba en el índice 1 de 4; la tarjeta sale de la lista y quedan 3.
  assert.equal(
    nextCardIndexAfterReview({
      cardIndex: 1,
      previousLength: 4,
      nextLength: 3,
      gradedCardStillPresent: false
    }),
    1
  );
});

test('si la tarjeta sigue en la lista, avanza a la siguiente', () => {
  assert.equal(
    nextCardIndexAfterReview({
      cardIndex: 1,
      previousLength: 4,
      nextLength: 4,
      gradedCardStillPresent: true
    }),
    2
  );
});

test('al calificar la última tarjeta pendiente vuelve al inicio', () => {
  assert.equal(
    nextCardIndexAfterReview({
      cardIndex: 2,
      previousLength: 3,
      nextLength: 2,
      gradedCardStillPresent: false
    }),
    0
  );
});

test('una respuesta asíncrona no se aplica si la sesión ya avanzó', () => {
  const session = {
    token: 7,
    index: 5,
    feedback: null,
    summaryAwarded: true
  };
  assert.equal(
    shouldApplyExplainResult(session, { sessionToken: 7, stepIndex: 4 }),
    false
  );
});

test('una explicación tardía sí se aplica si sigue el mismo paso', () => {
  const session = {
    token: 3,
    index: 2,
    feedback: { ok: true },
    summaryAwarded: false
  };
  assert.equal(
    shouldApplyExplainResult(session, { sessionToken: 3, stepIndex: 2 }),
    true
  );
});

test('no se re-renderiza Hablar si el usuario cambió de pestaña', () => {
  assert.equal(shouldRenderTab('home', 'speak'), false);
  assert.equal(shouldRenderTab('speak', 'speak'), true);
});

test('solo se consideran cachés propias de HablaYa', () => {
  assert.equal(isHablayaCacheName('hablaya-v5'), true);
  assert.equal(isHablayaCacheName('otra-pwa-v1'), false);
  assert.deepEqual(
    staleHablayaCaches(['hablaya-v4', 'hablaya-v5', 'otra-pwa-v1'], 'hablaya-v5'),
    ['hablaya-v4']
  );
});

test('las rutas de API se tratan como sensibles para el service worker', () => {
  assert.equal(isSensitiveRequest('https://traderxael.github.io/hablaya/api/tutor'), true);
  assert.equal(isSensitiveRequest('https://traderxael.github.io/hablaya/js/app.js'), false);
});
