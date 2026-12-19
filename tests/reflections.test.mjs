import test from 'node:test';
import assert from 'node:assert/strict';
import { FE, MENTE, EVIDENCE, slotCount, reflectionFor, slotsForDate, upcomingSlots } from '../www/js/reflections.js';
import { VERSES } from '../www/js/verses.js';

test('toda reflexión de fe tiene pasaje con texto, y toda de mente tiene evidencia válida', () => {
  for (const f of FE) { assert.ok(VERSES[f.v] && VERSES[f.v].text.length > 20, f.id); assert.ok(f.title && f.body && f.practice, f.id); }
  for (const m of MENTE) { assert.ok(EVIDENCE[m.ev], m.id); assert.ok(m.title && m.body && m.practice, m.id); }
  assert.equal(new Set([...FE, ...MENTE].map(x => x.id)).size, FE.length + MENTE.length);
});

test('3 reflexiones al día los primeros 21 días, 2 hasta el día 42 y 1 después', () => {
  assert.equal(slotCount(0), 3); assert.equal(slotCount(20), 3);
  assert.equal(slotCount(21), 2); assert.equal(slotCount(41), 2);
  assert.equal(slotCount(42), 1); assert.equal(slotCount(200), 1);
});

test('las reflexiones de los primeros 14 días no se repiten', () => {
  const seen = new Set();
  for (let d = 0; d < 14; d++) for (let s = 0; s < slotCount(d); s++) {
    const r = reflectionFor(d, s, true);
    assert.ok(!seen.has(r.id), `${d}/${s} ${r.id}`); seen.add(r.id);
  }
  assert.equal(seen.size, 42);
});

test('rotación posterior siempre devuelve contenido', () => {
  for (let d = 14; d < 500; d++) assert.ok(reflectionFor(d, 0, true).title);
  for (let d = 0; d < 60; d++) for (let s = 0; s < slotCount(d); s++) assert.notEqual(reflectionFor(d, s, false).kind, 'fe');
});

test('planificación: huecos futuros tras dejar de fumar', () => {
  const quit = new Date(2026, 0, 10, 15, 0).getTime(); // 15:00: el hueco de las 8:30 y el de las 14:00 ya pasaron
  const day0 = slotsForDate(new Date(2026, 0, 10), quit);
  assert.equal(day0.length, 1);
  assert.equal(new Date(day0[0].at).getHours(), 21);
  const up = upcomingSlots(quit, 7, quit);
  assert.ok(up.length >= 1 + 3 * 6 - 1);
  assert.ok(up.every(s => s.at > quit));
});

test('los primeros 90 días no repiten ninguna reflexión (con y sin fe)', () => {
  const seen = new Set();
  for (let d = 0; d < 90; d++) for (let s = 0; s < slotCount(d); s++) {
    const r = reflectionFor(d, s, true);
    assert.ok(!seen.has(r.id), `fe ${d}/${s} ${r.id}`); seen.add(r.id);
  }
  assert.equal(seen.size, 153);
  const w = new Set();
  for (let d = 0; d < 40; d++) for (let k = 0; k < slotCount(d); k++) { const r = reflectionFor(d, k, false); assert.notEqual(r.kind, 'fe'); assert.ok(!w.has(r.id), 'sin fe ' + d + '/' + k); w.add(r.id); }
});

test('ventana de 14 días sin repetición tras el día 90', () => {
  for (let d = 90; d < 400; d++) {
    const w = new Set();
    for (let k = 0; k < 14; k++) { const id = reflectionFor(d + k, 0, true).id; assert.ok(!w.has(id), `día ${d + k}`); w.add(id); }
  }
});

test('tras una recaída vuelve la cadencia alta con contenido de regreso', () => {
  const at = [{ ms: 5 * 86400000 }];
  assert.equal(reflectionFor(0, 0, true, at).id, 'm50');
  assert.equal(slotCount(0), 3);
  const seen = new Set();
  for (let d = 0; d < 30; d++) for (let s = 0; s < slotCount(d); s++) { const r = reflectionFor(d, s, true, at); assert.ok(r.title); seen.add(r.id); }
  assert.ok(seen.size > 60);
});
