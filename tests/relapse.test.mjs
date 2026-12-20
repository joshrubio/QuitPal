import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../www/js/engine.js';
import * as S from '../www/js/store.js';
import { sosReadings, withReadings } from '../www/js/wrapped.js';
import { relapseSpriteKey, packLeftGuess, relapseSummary, relapseMessages, resumeAt, previousStreak, relapseSosSlides, relapseDeck } from '../www/js/relapse.js';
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

import { relapsePattern, relapseWallet, relapseCards, RELAPSE_CARDS } from '../www/js/relapse.js';
import { VERSES } from '../www/js/verses.js';

test('comprar un paquete resta de la cartera, y fumar resta tiempo recuperado', () => {
  const s = fresh(30);
  const bal = E.balance(s, now), tb = E.timeBalance(s, now);
  S.beginRelapse(s, now - 3 * H, '', [], 4);
  S.logPack(s, now - 3 * H, 6, 20);
  const bal2 = E.balance(s, now);
  assert.ok(bal2 <= bal - 6 + 1e-9);
  assert.equal(E.relapseSpent(s), 6);
  assert.ok(E.timeBalance(s, now) <= tb - 4 * E.SMOKE_MIN_PER_CIG + 1e-6 || tb < 4 * E.SMOKE_MIN_PER_CIG);
  assert.ok(S.undoPack(s));
  assert.equal(E.relapseSpent(s), 0);
});

test('la cartera de la recaída mueve las metas y proyecta el ritmo actual', () => {
  const s = fresh(40);
  s.goals.push({ id: 'g1', name: 'Auriculares', price: 600, icon: '🎧' });
  S.beginRelapse(s, now - 2 * 86400000, '', [], 6);
  S.logCig(s, now - 3 * H);
  S.logCig(s, now - H);
  S.logPack(s, now - 86400000, 6, 20);
  const w = relapseWallet(s, now);
  assert.equal(w.buyCount, 1);
  assert.ok(w.goals.find(g => g.goal.id === 'g1').delayDays > 2);
  assert.ok(w.burn > 0 && w.keep.month === w.burn * 30);
  assert.ok(E.projectBalance(s, now, now + 10 * 86400000) < E.balance(s, now));
});

test('el patrón distingue tanteo, golpe, escalada y bajada', () => {
  const D = 86400000;
  let s = fresh(15);
  S.beginRelapse(s, now - 3 * H, '', [], 1);
  assert.equal(relapsePattern(s, now).kind, 'tanteo');

  s = fresh(15);
  S.beginRelapse(s, now - 5 * H, '', [], 18);
  assert.equal(relapsePattern(s, now).kind, 'golpe');

  s = fresh(15);
  S.beginRelapse(s, now - 3 * D, '', [], 2);
  for (let i = 0; i < 9; i++) S.logCig(s, now - 20 * H + i * H);
  assert.equal(relapsePattern(s, now).kind, 'escalada');

  s = fresh(15);
  S.beginRelapse(s, now - 3 * D, '', [], 16);
  S.logCig(s, now - 2 * H);
  S.logCig(s, now - 5 * H);
  const pt = relapsePattern(s, now);
  assert.equal(pt.trend, 'baja');
  assert.equal(pt.kind, 'golpe');
});

test('las fichas se desbloquean por tiempo, antojos, paquetes y patrón; la fe se puede ocultar', () => {
  const s = fresh(15);
  s.cravings = [];
  S.beginRelapse(s, now - 3 * H, '', [], 1);
  const ids = (faith) => relapseCards(s, relapseSummary(s, now), now, faith).filter(x => x.open).map(x => x.card.id);
  assert.ok(ids(true).includes('rc_f1') && ids(true).includes('rc_c1'));
  assert.ok(!ids(true).includes('rc_f2') && !ids(true).includes('rc_d1'));
  assert.ok(!ids(false).some(id => RELAPSE_CARDS.find(c => c.id === id).kind === 'fe'));
  S.logPack(s, now, 6, 20);
  assert.ok(ids(true).includes('rc_d1') && !ids(true).includes('rc_d1b'));
  assert.ok(ids(false).includes('rc_d1b') && !ids(false).includes('rc_d1'));
  const locked = relapseCards(s, relapseSummary(s, now), now, true).filter(x => !x.open);
  assert.ok(locked.every(x => x.hint));
});

test('todas las fichas con pasaje apuntan a un versículo existente y están completas', () => {
  for (const c of RELAPSE_CARDS) {
    if (c.v) assert.ok(VERSES[c.v], c.id);
    assert.ok(c.title && c.body && c.practice, c.id);
    if (c.kind === 'fe') assert.ok(c.v, c.id);
  }
  assert.equal(new Set(RELAPSE_CARDS.map(c => c.id)).size, RELAPSE_CARDS.length);
});

test('el ahorro cuenta paquetes enteros: con el paquete terminado, el primer paquete no comprado ya es ahorro', () => {
  const p = { cigsPerDay: 20, packSize: 20, packPrice: 6, currency: '€', years: 10 };
  assert.equal(E.packsAvoided(0, p, 0), 0);
  assert.equal(E.packsAvoided(60000, p, 0), 1);
  assert.equal(E.packsAvoided(E.DAY, p, 0), 1);
  assert.equal(E.packsAvoided(E.DAY + 60000, p, 0), 2);
  assert.equal(E.packsAvoided(E.DAY * 0.5, p, 15), 0);
  assert.equal(E.packsAvoided(E.DAY * 0.9, p, 15), 1);
  const s = fresh(0);
  s.quitAt = now - 2 * H;
  s.packLeft = 0;
  assert.equal(E.savedMoney(s, now), 6);
  s.packLeft = 10;
  assert.equal(E.savedMoney(s, now), 0);
});

test('el sobrante de paquete se guarda por racha y se reanuda con el de la recaída', () => {
  const s = fresh(10);
  s.packLeft = 5;
  S.beginRelapse(s, now - 10 * H, '', [], 1);
  assert.equal(s.attempts.at(-1).packLeft, 5);
  assert.equal(s.packLeft, 0);
  S.logPack(s, now - 10 * H, 6, 20);
  S.logCig(s, now - 8 * H);
  assert.equal(packLeftGuess(s), 18);
  S.resumeFromRelapse(s, now, null, 18);
  assert.equal(s.packLeft, 18);
  assert.equal(E.savedMoney(s, now) > 0, true);
});

test('el sprite de recaída cambia con la etapa y con el tiempo sin fumar', () => {
  const key = (startH, lastH) => { const s = fresh(10); S.beginRelapse(s, now - startH * H, '', [], 1); s.relapse.lastAt = now - lastH * H; return relapseSpriteKey(relapseSummary(s, now)); };
  assert.equal(key(1, 0.5), 'r0');
  assert.equal(key(10, 2), 'r1');
  assert.equal(key(60, 2), 'r2');
  assert.equal(key(400, 2), 'r3');
  assert.equal(key(60, 7), 'r4');
  assert.equal(key(60, 25), 'r5');
});

test('lecturas del SOS: tres por apertura, sin repetir hasta agotar el mazo y respetando la fe', () => {
  const s = fresh(10); s.showFaith = true;
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    const r = sosReadings(s, now);
    assert.equal(r.slides.length, 3);
    r.slides.forEach(sl => { assert.ok(!seen.has(sl.id), 'repetida ' + sl.id); seen.add(sl.id); assert.ok(sl.read.title && sl.read.body); });
    s.sosRead = r.ids;
  }
  assert.ok(sosReadings(s, now).slides.some(sl => sl.read.verse));
  s.showFaith = false;
  assert.ok(sosReadings(s, now).slides.every(sl => !sl.read.verse));
  const merged = withReadings([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'z', tools: true }], sosReadings(s, now).slides);
  assert.equal(merged.length, 8);
  assert.equal(merged[merged.length - 1].id, 'z');
});

test('diario de ánimo: registro, check-in diario, estrés superado sin fumar y tendencia', () => {
  const s = fresh(10);
  s.moods = []; s.checkins = {};
  for (let d = 13; d >= 0; d--) {
    const t = now - d * 86400000;
    S.logMood(s, { t, mood: 3, stress: d > 6 || d % 2 ? 4 : 2, urge: d > 6 ? 2 : 0, src: ['trabajo'] });
    S.logMood(s, { t: t + 3600000, mood: 4, stress: 3, src: ['cuerpo'] });
  }
  assert.equal(Object.keys(s.checkins).length, 14);
  const m = E.moodStats(s, now);
  assert.equal(m.n, 28);
  assert.equal(m.series.length, 14);
  assert.ok(m.stressTrend < 0, 'el estrés baja');
  assert.ok(m.calm >= 7);
  assert.equal(m.sources[0].k, 'trabajo');
  assert.equal(E.stats(s, now).moodEntries, 28);
  assert.ok(m.urgeNow != null && m.urgeOld != null && m.urgeNow < m.urgeOld);
});

test('recordatorio de ánimo dentro de la app: solo de día, sin registro reciente y aplazable', () => {
  const s = fresh(10); s.moods = [];
  const at = h => new Date(2026, 5, 10, h, 0, 0).getTime();
  assert.equal(E.moodNudge(s, at(7)), null);
  assert.ok(E.moodNudge(s, at(10)));
  S.logMood(s, { t: at(10), mood: 3 });
  assert.equal(E.moodNudge(s, at(12)), null);
  assert.ok(E.moodNudge(s, at(15)));
  s.moodSnooze = at(17);
  assert.equal(E.moodNudge(s, at(16)), null);
  assert.equal(E.moodNudge(s, at(23)), null);
});

test('primero y último exactos; los de en medio se reparten y quedan estimados', () => {
  const s = fresh(5);
  S.beginRelapse(s, now - 10 * H, '', [], 5, now - 2 * H);
  const r = s.relapse;
  assert.equal(r.cigs.length, 5);
  assert.equal(r.cigs[0], now - 10 * H);
  assert.equal(r.lastAt, now - 2 * H);
  assert.equal(r.est.length, 3);
  assert.ok(!r.est.includes(r.cigs[0]) && !r.est.includes(r.cigs[4]));
  const sum = relapseSummary(s, now);
  assert.equal(sum.exact, 2);
  assert.equal(sum.estimated, 3);
  assert.equal(sum.sinceLast, 2 * H);
});

test('corregir la hora de un estimado lo vuelve exacto; quitar y anotar a otra hora mantienen el orden', () => {
  const s = fresh(5);
  S.beginRelapse(s, now - 10 * H, '', [], 4, now - 2 * H);
  const mid = s.relapse.cigs[1];
  assert.ok(S.editCig(s, 1, now - 9 * H));
  assert.equal(s.relapse.est.length, 1);
  assert.ok(!s.relapse.est.includes(now - 9 * H));
  S.logCig(s, now - 5 * H);
  assert.deepEqual(s.relapse.cigs, [...s.relapse.cigs].sort((a, b) => a - b));
  assert.equal(s.relapse.lastAt, now - 2 * H);
  assert.ok(S.removeCig(s, s.relapse.cigs.length - 1));
  assert.equal(s.relapse.lastAt, Math.max(...s.relapse.cigs));
  assert.notEqual(mid, undefined);
});

test('los paquetes se anotan con su hora, precio y tamaño, y se pueden quitar uno a uno', () => {
  const s = fresh(5);
  S.beginRelapse(s, now - 10 * H, '', [], 1);
  S.logPack(s, now - 4 * H, 6.5, 20);
  S.logPack(s, now - 8 * H, 5.9, 10);
  assert.deepEqual(s.relapseBuys.map(b => b.price), [5.9, 6.5]);
  assert.equal(E.relapseSpent(s), 12.4);
  assert.ok(S.removePack(s, 0));
  assert.equal(E.relapseSpent(s), 6.5);
});
