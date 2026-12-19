import test from 'node:test';
import assert from 'node:assert/strict';
import { HEALTH, reached, upcoming, AREAS } from '../www/js/health.js';
import { VOICES } from '../www/js/voices.js';
import { EXTRA, reflectionFor } from '../www/js/reflections.js';
import * as E from '../www/js/engine.js';
import { defaultState } from '../www/js/store.js';

test('hechos de salud: ids únicos, área válida y texto completo', () => {
  const ids = new Set([...HEALTH, ...VOICES].map(x => x.id));
  assert.equal(ids.size, HEALTH.length + VOICES.length);
  for (const h of HEALTH) { assert.ok(AREAS[h.area], h.id); assert.ok(h.title && h.body && h.practice && h.src, h.id); }
});

test('voces: los relatos reales llevan enlace a los CDC y las experiencias frecuentes se declaran como tales', () => {
  for (const v of VOICES) {
    if (v.src.startsWith('Relato real')) assert.match(v.url, /^https:\/\/(www\.)?cdc\.gov\//, v.id);
    else if (v.src.startsWith('Encuesta')) assert.match(v.url, /^https:\/\/pubmed\./, v.id);
    else assert.match(v.src, /Experiencia frecuente/, v.id);
  }
});

test('reached/upcoming dependen del tiempo sin fumar', () => {
  assert.ok(reached(60000).every(h => h.min === 0));
  assert.equal(reached(1e12).length, HEALTH.length);
  assert.equal(upcoming(1e12), null);
  assert.ok(upcoming(0).min >= 0);
});

test('las reflexiones de salud y voces entran en la rotación sin repetirse', () => {
  const seen = new Set();
  for (let d = 14; d < 14 + 2 * 3 * EXTRA.length; d++) { const r = reflectionFor(d, 0, true); if (r.kind === 'salud' || r.kind === 'voz') seen.add(r.id); }
  assert.equal(seen.size, EXTRA.length);
});

test('contador de tiempo: 10 min por cigarrillo, pasado vs recuperado', () => {
  const now = Date.now();
  const s = defaultState();
  s.profile = { cigsPerDay: 20, packPrice: 5, packSize: 20, currency: '€', years: 10 };
  s.quitAt = now - 5 * E.DAY;
  s.timeInvest = [{ t: now, cat: 'move', min: 60 }, { t: now, cat: 'learn', min: 30 }];
  const t = E.timeStats(s, now);
  assert.equal(E.SMOKE_MIN_PER_CIG, 10);
  assert.equal(Math.round(t.freedMin), 5 * 20 * 10);
  assert.equal(Math.round(t.pastMin), 10 * 365 * 20 * 10);
  assert.equal(t.investMin, 90); assert.equal(t.investCats, 2);
  const st = E.stats(s, now);
  assert.equal(st.investMin, 90);
});
