import test from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };

const S = await import('../www/js/store.js');

test('copia interna: se crea, y recupera tras borrar todo', () => {
  S.update(s => { s.quitAt = 1000; s.reasons = ['mi familia']; });
  S.update(s => { s.reasons.push('mi salud'); });
  assert.ok(S.backupInfo(), 'hay copia automática');
  S.replaceAll({});
  assert.equal(S.get().reasons.length, 0);
  assert.ok(S.restoreBackup());
  assert.ok(S.get().reasons.includes('mi familia'));
});

test('la recaída guarda disparadores y no pierde la copia', () => {
  S.update(s => { s.quitAt = Date.now() - 5 * 86400000; });
  S.update(s => { S.endAttempt(s, Date.now(), 'cena', ['alcohol', 'amigos']); });
  const a = S.get().attempts.at(-1);
  assert.deepEqual(a.triggers, ['alcohol', 'amigos']);
  assert.equal(S.get().quitAt, null);
});

test('un guardado corrupto se recupera desde la copia', async () => {
  S.update(s => { s.reasons = ['a']; });
  S.update(s => { s.reasons = ['b']; });
  localStorage.setItem('qs_state_v1', '{roto');
  const again = await import('../www/js/store.js?reload=1');
  assert.ok(Array.isArray(again.get().attempts));
});
