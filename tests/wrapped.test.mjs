import test from 'node:test';
import assert from 'node:assert/strict';
import { wrappedSlides, phraseDeck, sosPhrases } from '../www/js/wrapped.js';
import { demoState, DEMO_DAYS } from '../www/js/demo.js';
import { defaultState } from '../www/js/store.js';

test('el Wrapped se genera con datos de ejemplo en cualquier etapa', () => {
  const now = Date.now();
  for (const d of DEMO_DAYS) {
    const sl = wrappedSlides(demoState(d, now), now);
    assert.ok(sl.length >= 8, `día ${d}`);
    assert.equal(sl[sl.length - 1].tools, true);
    assert.ok(sl[sl.length - 1].quote);
    sl.slice(0, -1).forEach(x => assert.ok(x.kicker && (x.big !== undefined || x.quote), `${d} ${x.id}`));
  }
});

test('el Wrapped funciona recién empezado y sin datos', () => {
  const now = Date.now();
  const s = defaultState();
  s.profile = { cigsPerDay: 10, packSize: 20, packPrice: 5, currency: '€', years: 2 };
  s.quitAt = now - 5 * 60000;
  const sl = wrappedSlides(s, now);
  assert.equal(sl.find(x => x.id === 'antojos').big, '0');
  assert.ok(!sl.some(x => x.id === 'razones'));
});

test('el modo ejemplo no toca lo real', async () => {
  const S = await import('../www/js/store.js');
  const before = JSON.stringify(S.get());
  S.enterDemo(demoState(21));
  assert.ok(S.isDemo());
  S.update(st => { st.cravings.push({ t: 1, sec: 1 }); });
  S.exitDemo();
  assert.equal(JSON.stringify(S.get()), before);
});

test('las frases del SOS solo usan datos reales', async () => {
  const now = Date.now();
  const s = defaultState();
  s.profile = { cigsPerDay: 20, packSize: 20, packPrice: 6, currency: '€', years: 10 };
  s.quitAt = now - 30 * 60000;
  const nuevo = sosPhrases(s, now).map(x => x.text).join('|');
  assert.ok(!/esta semana|NaN|undefined/.test(nuevo));
  assert.ok(/primer antojo/.test(nuevo));
  const d = demoState(21, now);
  const t = sosPhrases(d, now).map(x => x.text).join('|');
  assert.ok(/tan lejos \(21 días\)/.test(t));
  assert.ok(/esta semana/.test(t));
  assert.ok(!/NaN|undefined/.test(t));
  assert.ok(sosPhrases(d, now).length >= 90);
});

test('las frases del SOS no se repiten entre pulsaciones hasta agotar la lista', () => {
  const now = Date.now();
  const s = demoState(30, now);
  const shown = [];
  let size = 0;
  for (let press = 0; press < 5; press++) {
    const deck = phraseDeck(s, now);
    size = deck.size;
    const sl = wrappedSlides(s, now, deck);
    sl.forEach(x => { if (x.quote && x.id !== 'identidad') shown.push(x.quote); if (x.phrase) shown.push(x.phrase); });
    for (let i = 0; i < 3; i++) shown.push(sl[sl.length - 1].nextPhrase());
    s.sosSeen = deck.ids();
  }
  assert.equal(new Set(shown).size, shown.length, 'hay frases repetidas');
  assert.ok(size >= 90);
});

test('al agotar la lista el mazo se reinicia sin repetir las últimas 10', () => {
  const now = Date.now();
  const s = demoState(30, now);
  let deck = phraseDeck(s, now);
  const all = [];
  for (let i = 0; i < deck.size; i++) all.push(deck.draw('any'));
  assert.equal(new Set(all).size, deck.size);
  s.sosSeen = deck.ids();
  deck = phraseDeck(s, now);
  const next = Array.from({ length: 10 }, () => deck.draw());
  assert.equal(new Set([...next, ...all.slice(-10)]).size, 20);
});
