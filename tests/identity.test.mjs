import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../www/js/engine.js';
import { identityMessages, identityOfDay } from '../www/js/identity.js';
import { demoState } from '../www/js/demo.js';

const now = Date.now();

test('el panorama marca días libres, recaídas y futuro', () => {
  const s = demoState(41, now, true);
  const g = E.yearGrid(s, now);
  assert.equal(g.cells.length, 53 * 7);
  assert.ok(g.free >= 41 && g.slip === 1);
  assert.ok(g.cells.some(c => c.status === 'free' && c.level === 3));
  assert.ok(g.cells.every(c => c.status !== 'future' || c.ts >= new Date(now).setHours(0, 0, 0, 0)));
});

test('los mensajes de identidad usan datos reales y no inventan nada', () => {
  const s = demoState(41, now, true);
  const c = E.identityContext(s, now);
  assert.equal(c.attempts, 1);
  const msgs = identityMessages(c, true);
  assert.ok(msgs.length >= 12);
  assert.ok(msgs.every(m => m.text && !/undefined|NaN/.test(m.text)));
  assert.ok(identityMessages(c, false).every(m => m.kind !== 'fe'));
  assert.ok(identityOfDay(c, true, 5, 0));
});
