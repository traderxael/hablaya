import { test } from 'node:test';
import assert from 'node:assert/strict';
import { explainAnswer, sendRoleplayTurn, ROLEPLAY_SCENARIOS } from '../js/tutor.js';

test('el tutor offline explica sin llamar a un backend', async () => {
  const result = await explainAnswer({
    en: 'Good morning',
    es: 'Buenos días',
    userAnswer: 'Buenas noches',
    isCorrect: false,
    tip: ''
  });
  assert.equal(result.mode, 'offline');
  assert.match(result.text, /Good morning/);
  assert.match(result.text, /Buenas noches/);
});

test('el roleplay offline responde en el escenario de cafetería', async () => {
  const scenario = ROLEPLAY_SCENARIOS[0];
  const reply = await sendRoleplayTurn(
    scenario,
    [{ role: 'assistant', en: scenario.starterEn }],
    'Could I have a coffee to go, please?'
  );
  assert.equal(reply.mode, 'offline');
  assert.ok(reply.replyEn.length > 0);
});
