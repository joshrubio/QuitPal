import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../www/js/engine.js';
import * as S from '../www/js/store.js';
import { relapseSummary, relapseMessages, resumeAt, previousStreak, relapseSosSlides, relapseDeck } from '../www/js/relapse.js';
import { demoState } from '../www/js/demo.js';
import { ACHIEVEMENTS } from '../www/js/data.js';

const H = 3600000;
const now = Date.now();
const fresh = days => demoState(days, now, true);

test('registrar una recaída cierra la racha y abre el modo recaída sin perder XP ni récord', () => {
  const s = fresh(10);
  const xpBefore = E.totalXp(s, now);
  const ms = E.elapsedMs(s, now);
  S.beginRelapse(s, now, 'fiesta', ['alcohol'], 2);
  assert.equal(s.quitAt, null);
  assert.equal(s.relapse.cigs.length, 2);
  assert.equal(s.attempts.at(-1).ms, ms);
  assert.equal(E.totalXp(s, now), xpBefore);
});

test('anotar y deshacer cigarros mueve el último cigarro y nunca deja la recaída vacía', () => {
  const s = fresh(5);
  S.beginRelapse(s, now - 5 * H, '', [], 1);
  S.logCig(s, now - 2 * H);
  assert.equal(s.relapse.lastAt, now - 2 * H);
  assert.ok(S.undoCig(s));
  assert.equal(s.relapse.lastAt, now - 5 * H);
  assert.equal(S.undoCig(s), false);
  assert.equal(s.relapse.cigs.length, 1);
});

test('el resumen cuenta cigarros, costes y el contador desde el último cigarro', () => {
  const s = fresh(8);
  S.beginRelapse(s, now - 30 * H, '', ['estres'], 3);
  S.logCig(s, now - 3 * H);
  const r = relapseSummary(s, now);
  assert.equal(r.total, 4);
  assert.equal(r.sinceLast, 3 * H);
  assert.equal(r.stage.id, 'dias');
  assert.ok(r.cost.money > 0 && r.cost.hours > 0 && r.cost.lifeMin > 0);
  assert.ok(Math.abs(r.co - E.coLeft(3)) < 1e-9);
  assert.equal(r.micro.el, 180);
  assert.equal(r.prev.days, 7);
  assert.ok(r.prev.milestones > 3);
  assert.equal(r.ladder.find(l => l.id === 'told').done, true);
  assert.equal(r.ladder.find(l => l.id === 'h12').done, false);
});

test('los escalones del camino de vuelta se completan solos con el tiempo y con antojos vencidos', () => {
  const s = fresh(8);
  s.cravings = [];
  S.beginRelapse(s, now - 26 * H, '', [], 1);
  let r = relapseSummary(s, now);
  assert.equal(r.ladder.find(l => l.id === 'h24').done, true);
  assert.equal(r.ladder.find(l => l.id === 'pause').done, false);
  s.cravings.push({ t: now - H, sec: 600 });
  r = relapseSummary(s, now);
  assert.equal(r.ladder.find(l => l.id === 'pause').done, true);
  assert.equal(E.relapseCravings(s), 1);
});

test('volver a dejarlo reanuda el contador desde el último cigarro y no pierde tiempo', () => {
  const s = fresh(8);
  S.beginRelapse(s, now - 40 * H, '', [], 1);
  S.logCig(s, now - 6 * H);
  assert.ok(S.resumeFromRelapse(s, now, null));
  assert.equal(s.quitAt, now - 6 * H);
  assert.equal(s.relapse, null);
  assert.equal(s.relapses.length, 1);
  assert.equal(s.relapses[0].cigs, 2);
});

test('la hora de reanudación se limita entre el último cigarro y ahora', () => {
  const s = fresh(3);
  S.beginRelapse(s, now - 10 * H, '', [], 1);
  assert.equal(resumeAt(s, now, now - 99 * H), now - 10 * H);
  assert.equal(resumeAt(s, now, now + 99 * H), now);
  assert.equal(resumeAt(s, now, now - 4 * H), now - 4 * H);
});

test('los mensajes cambian por etapa, incluyen datos reales y respetan el interruptor de fe', () => {
  const stages = [[0.5, 'momento'], [10, 'horas'], [60, 'dias'], [400, 'semanas']];
  for (const [h, id] of stages) {
    const s = fresh(12);
    S.beginRelapse(s, now - h * H, '', [], 3);
    const sum = relapseSummary(s, now);
    assert.equal(sum.stage.id, id);
    const withFaith = relapseMessages(s, sum, true), noFaith = relapseMessages(s, sum, false);
    assert.ok(noFaith.length >= 3 && withFaith.length === noFaith.length + 1);
    assert.ok(noFaith.every(m => m.kind !== 'fe'));
    assert.ok(noFaith.every(m => !/culpa|fracas|vergüenza/i.test(m.text)));
  }
});

test('el panorama marca como recaída los días con cigarros anotados', () => {
  const s = fresh(20);
  S.beginRelapse(s, now - 2 * 86400000, '', [], 1);
  const g = E.yearGrid(s, now);
  assert.ok(g.slip >= 1);
});

test('el SOS durante la recaída ofrece pausa, última racha y herramientas', () => {
  const s = fresh(9);
  S.beginRelapse(s, now - H, '', [], 1);
  s.reasons.push('Mi familia');
  const slides = relapseSosSlides(s, now, relapseDeck(s));
  assert.equal(slides[0].id, 'frase');
  assert.ok(slides.some(x => x.id === 'ultima'));
  assert.ok(slides.some(x => x.id === 'razones'));
  assert.equal(slides.at(-1).tools, true);
});

test('los logros de vuelta se obtienen al antojo vencido en recaída y al retomar', () => {
  const s = fresh(9);
  s.cravings = [];
  S.beginRelapse(s, now - 3 * H, '', [], 1);
  s.cravings.push({ t: now - H, sec: 300 });
  assert.ok(E.newlyEarned(s, now).some(a => a.id === 'rp1'));
  S.resumeFromRelapse(s, now, null);
  assert.ok(E.newlyEarned(s, now).some(a => a.id === 'ret1'));
  assert.ok(ACHIEVEMENTS.filter(a => a.cat === 'Vuelta').length >= 4);
});

test('previousStreak es null sin intentos previos', () => {
  const s = fresh(2);
  assert.equal(previousStreak(s), null);
});
