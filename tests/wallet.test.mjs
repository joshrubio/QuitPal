import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../www/js/engine.js';
import { walletLog } from '../www/js/wallet.js';
import { wrappedSlides, phraseDeck } from '../www/js/wrapped.js';
import { demoState } from '../www/js/demo.js';

const now = Date.now();

test('los premios descuentan dinero y el tiempo reinvertido descuenta tiempo', () => {
  const s = demoState(41, now, true);
  const b0 = E.balance(s, now), t0 = E.timeBalance(s, now);
  s.wallet = [{ id: 'w1', t: now - 1000, name: 'Cine', icon: '🎬', amount: 10 }];
  s.timeInvest.push({ t: now - 500, cat: 'move', min: 30, name: 'Paseo' });
  assert.ok(Math.abs(E.balance(s, now) - (b0 - 10)) < 1e-6);
  assert.ok(Math.abs(E.timeBalance(s, now) - Math.max(0, t0 - 30)) < 1e-6);
  assert.ok(E.timeBalance(s, now) >= 0);
});

test('el historial junta metas, premios y tiempo, del más reciente al más antiguo', () => {
  const s = demoState(41, now, true);
  s.goals = [{ id: 'g1', name: 'Auriculares', price: 20, icon: '🎧', boughtAt: now - 3000 }];
  s.wallet = [{ id: 'w1', t: now - 2000, name: 'Cine', icon: '🎬', amount: 10 }];
  s.timeInvest = [{ t: now - 1000, cat: 'learn', min: 60 }];
  const log = walletLog(s);
  assert.deepEqual(log.map(x => x.kind), ['time', 'treat', 'goal']);
});

test('el SOS recuerda lo que el usuario se ha dado, solo si hay algo', () => {
  const s = demoState(41, now, true);
  s.goals = []; s.wallet = []; s.timeInvest = [];
  assert.ok(!wrappedSlides(s, now, phraseDeck(s, now)).some(x => x.id === 'cartera'));
  s.wallet = [{ id: 'w1', t: now - 2000, name: 'Cine', icon: '🎬', amount: 10 }];
  const sl = wrappedSlides(s, now, phraseDeck(s, now)).find(x => x.id === 'cartera');
  assert.ok(sl && sl.big === 1 && sl.items[0][1] === 'Cine');
});
