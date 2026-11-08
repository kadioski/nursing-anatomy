import test from 'node:test';
import assert from 'node:assert/strict';
import { bones } from '../src/data/bones.js';
import { systems } from '../src/data/systems.js';
import { questions } from '../src/data/questions.js';
import { calculateScore, readBestScore, saveBestScore } from '../src/features/quiz/quizUtils.js';

test('all educational structures have unique IDs and complete nursing content', () => {
  assert.equal(new Set(bones.map((bone) => bone.id)).size, bones.length);
  for (const bone of bones) {
    for (const field of ['id', 'name', 'common', 'region', 'location', 'function', 'nursing']) {
      assert.ok(bone[field]?.trim(), `${bone.id} is missing ${field}`);
    }
  }
  assert.equal(systems.length, 6);
  assert.equal(new Set(systems.map((system) => system.id)).size, systems.length);
  for (const system of systems) assert.ok(system.structures.length && system.nursing && system.overview);
});

test('quiz questions have valid, distinct choices and explanations', () => {
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
    assert.ok(question.explanation.trim());
  }
});

test('quiz scores only correct submitted answers, including answer index zero', () => {
  assert.equal(calculateScore([], questions), 0);
  assert.equal(calculateScore(questions.map((question) => question.answer), questions), questions.length);
  assert.equal(calculateScore(questions.map((question) => (question.answer + 1) % 4), questions), 0);
  assert.equal(calculateScore([questions[0].answer], questions), 1);
});

test('best score persists the highest completed percentage and tolerates unavailable storage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    } });
    assert.equal(readBestScore(), 0);
    saveBestScore(75);
    saveBestScore(25);
    assert.equal(readBestScore(), 75);
    saveBestScore(100);
    assert.equal(readBestScore(), 100);
    storage.set('anatomy-together-best', 'corrupted');
    assert.equal(readBestScore(), 0);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage disabled'); } });
    assert.equal(readBestScore(), 0);
    assert.doesNotThrow(() => saveBestScore(50));
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
