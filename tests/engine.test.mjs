import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../www/js/engine.js';
import { MILESTONES, ACHIEVEMENTS } from '../www/js/data.js';

const T0 = 1.7e12;
const base = () => ({
  profile: { cigsPerDay: 20, packPrice: 6, packSize: 20, currency: '€' },
  quitAt: T0, attempts: [], cravings: [], checkins: {}, quests: {}, earned: {}, seen: {},
  xpEvents: 0, xpBanked: 0, reasons: [], breaths: 0, goals: [], evals: {},
});

test('los hitos están ordenados y con ids únicos', () => {
  for (let i = 1; i < MILESTONES.length; i++) assert.ok(MILESTONES[i].min > MILESTONES[i - 1].min, MILESTONES[i].id);
  assert.equal(new Set(MILESTONES.map(m => m.id)).size, MILESTONES.length);
  assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, ACHIEVEMENTS.length);
});

test('hay hitos densos en las primeras 24 h y en la primera semana', () => {
  assert.ok(MILESTONES.filter(m => m.min <= 1440).length >= 10);
  assert.ok(MILESTONES.filter(m => m.min <= 7 * 1440).length >= 18);
});

test('siguiente hito y progreso', () => {
  const s = base();
  const now = T0 + 15 * E.MIN;
  const { next, prev } = E.milestoneState(s, now);
  assert.equal(next.id, 'm20');
  assert.equal(prev.id, 'm10');
  const p = E.nextProgress(s, now);
  assert.ok(Math.abs(p.pct - 0.5) < 1e-9);
  assert.equal(p.remainingMs, 5 * E.MIN);
});

test('ahorro y cigarrillos evitados', () => {
  const p = base().profile;
  assert.equal(E.cigsAvoided(E.DAY, p), 20);
  assert.equal(E.moneySaved(E.DAY, p), 6);
  assert.equal(E.lifeRegainedMin(E.DAY, p), 220);
});

test('modelos fisiológicos decrecen', () => {
  assert.ok(Math.abs(E.nicotineLeft(2) - 0.5) < 1e-9);
  assert.ok(E.coLeft(12) < 0.2);
  assert.ok(E.physicalCraving(2.5) === 100);
  assert.equal(E.physicalCraving(21), 0);
  assert.ok(E.psychCraving(66) < E.psychCraving(10));
});

test('fases', () => {
  assert.equal(E.phaseFor(1).id, 'pico');
  assert.equal(E.phaseFor(5).id, 'cierre');
  assert.equal(E.phaseFor(10).id, 'caida');
  assert.equal(E.phaseFor(30).id, 'recons');
  assert.equal(E.phaseFor(100).id, 'libre');
});

test('niveles crecen con el XP', () => {
  assert.equal(E.levelFromXp(0).level, 1);
  assert.ok(E.levelFromXp(5000).level > E.levelFromXp(500).level);
  const l = E.levelFromXp(300);
  assert.ok(l.pct >= 0 && l.pct < 1);
});

test('racha de check-ins', () => {
  const now = Date.UTC(2026, 0, 10, 12);
  const c = {};
  for (let i = 0; i < 4; i++) c[E.dateKey(now - i * E.DAY)] = { mood: 3 };
  assert.equal(E.checkinStreak(c, now), 4);
  delete c[E.dateKey(now)];
  assert.equal(E.checkinStreak(c, now), 3);
});

test('logros nuevos y recaída conservando récord', () => {
  const s = base();
  s.attempts = [{ ms: 3 * E.DAY }];
  s.cravings = Array.from({ length: 5 }, () => ({}));
  const ids = E.newlyEarned(s, T0 + 2 * E.DAY).map(a => a.id);
  assert.ok(ids.includes('c5'));
  assert.ok(ids.includes('rs1'));
  assert.ok(!ids.includes('rs2'));
  const later = E.newlyEarned(s, T0 + 4 * E.DAY).map(a => a.id);
  assert.ok(later.includes('rs2'));
});

test('XP total incluye hitos, eventos y logros', () => {
  const s = base();
  s.xpEvents = 10; s.xpBanked = 5; s.earned = { c1: 1 };
  const xp = E.totalXp(s, T0 + 20 * E.MIN);
  assert.equal(xp, 5 + 10 + 10 + 20 + 20);
});

test('misiones diarias: tres distintas', () => {
  const q = E.dailyQuests(0, base(), T0 + 3 * E.DAY);
  assert.equal(q.length, 3);
  assert.equal(new Set(q.map(x => x.id)).size, 3);
});

test('dinero: saldo, proyección y fecha para una meta', () => {
  const s = base();
  const now = T0 + 10 * E.DAY;
  assert.equal(E.dailySaving(s.profile), 6);
  assert.equal(E.balance(s, now), 60);
  assert.equal(E.projectBalance(s, now, now + 5 * E.DAY), 90);
  assert.equal(E.dateForAmount(s, now, 120), now + 10 * E.DAY);
  assert.equal(E.dateForAmount(s, now, 30), now);
  s.goals = [{ id: 'a', name: 'x', price: 30, boughtAt: now }, { id: 'b', name: 'y', price: 90 }, { id: 'c', name: 'z', price: 60 }];
  assert.equal(E.spentTotal(s), 30);
  assert.equal(E.balance(s, now), 30);
  const plan = E.goalPlan(s, now);
  assert.equal(plan.length, 2);
  assert.equal(plan[1].cum, 150);
  assert.equal(plan[1].seq, now + 20 * E.DAY);
});

test('autoevaluación: delta y logros', () => {
  const s = base();
  s.evals = {
    '2026-01-01': { t: 1, breath: 2, sleep: 2, energy: 2, taste: 3 },
    '2026-01-08': { t: 2, breath: 4, sleep: 3, energy: 3, taste: 4 },
  };
  assert.equal(E.evalDelta(s, 'breath'), 2);
  const ids = E.newlyEarned(s, T0 + E.DAY).map(a => a.id);
  assert.ok(ids.includes('ev1') && ids.includes('evup') && ids.includes('evall'));
});

test('retrospectiva: reparte fumando y libre', () => {
  const s = base();
  s.profile.years = 2;
  s.attempts = [{ start: T0 - 100 * E.DAY, end: T0 - 90 * E.DAY, ms: 10 * E.DAY }];
  const now = T0 + 30 * E.DAY;
  const b = E.periodBreakdown(s, now - 365 * E.DAY, now, now);
  assert.equal(Math.round(b.free / E.DAY), 40);
  assert.equal(Math.round(b.smoking / E.DAY), 325);
  assert.equal(Math.round(b.lost.cigs), 325 * 20);
  assert.equal(Math.round(b.gained.money), 40 * 6);
  // antes de empezar a fumar no cuenta
  const far = E.periodBreakdown(s, now - 5000 * E.DAY, now, now);
  assert.ok(far.total < 5000 * E.DAY);
  assert.equal(E.periodBreakdown(s, now + E.DAY, now + 2 * E.DAY, now), null);
  assert.equal(Math.round(E.smokingHistoryCost(s).cigs), 2 * 365 * 20);
});
