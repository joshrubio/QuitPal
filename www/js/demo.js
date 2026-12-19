// Datos ficticios para explorar la app sin introducir los propios. Nunca se guardan.
import * as E from './engine.js';
import { defaultState } from './store.js';
import { slotsForDate } from './reflections.js';

export const DEMO_DAYS = [1, 3, 7, 21, 45, 66, 90];

export function demoState(days = 21, now = Date.now(), faith = true) {
  const s = defaultState();
  s.profile = { cigsPerDay: 20, packSize: 20, packPrice: 6, currency: '€', years: 10 };
  s.showFaith = faith;
  s.onboarded = true;
  s.quitAt = now - (days + 0.37) * E.DAY;
  const el = now - s.quitAt;

  const nCr = Math.floor(days * 1.3) + 1;
  for (let i = 0; i < nCr; i++) s.cravings.push({ t: s.quitAt + ((i + 1) / (nCr + 1)) * el, sec: 150 + ((i * 53) % 330) });
  s.breaths = Math.floor(nCr * 1.4);

  for (let i = 1; i <= Math.min(days, 12); i++) {
    const t = now - i * E.DAY;
    s.checkins[E.dateKey(t)] = { mood: 3 + ((i + days) % 3), t };
  }
  s.moods = [];
  for (let i = Math.min(days, 14); i >= 1; i--) {
    [[9, 3 + (i % 2)], [15, 3 + (i % 3 === 0 ? 1 : 0)], [21, 4]].forEach(([h, mood], j) => {
      const t = new Date(now - i * E.DAY).setHours(h, 10 + i, 0, 0);
      const stress = Math.max(1, Math.min(5, 4 - Math.floor((14 - i) / 5) + ((i + j) % 3 === 0 ? 1 : 0) - (j === 2 ? 1 : 0)));
      s.moods.push({ t, mood: Math.min(5, mood + (days - i > 7 ? 1 : 0)), stress, urge: stress >= 4 ? (i % 2 ? 2 : 1) : 0, src: [['trabajo', 'familia', 'cuerpo'][(i + j) % 3]], note: '', ctx: '', free: true });
    });
  }
  for (let i = 1; i <= Math.min(days, 6); i++) s.quests[E.dateKey(now - i * E.DAY)] = { ids: {}, done: 3, bonus: true };

  [0.06, 0.5, 0.92].forEach((f, j) => {
    const up = Math.min(3, Math.round((days / 30) * 3 * (0.4 + 0.6 * f)));
    const v = b => Math.max(1, Math.min(5, b + (j ? up : 0)));
    const t = s.quitAt + f * el;
    s.evals[E.dateKey(t)] = { breath: v(2), sleep: v(2), energy: v(2), taste: v(2), t };
  });

  if (days >= 20) {
    const ms = 8 * E.DAY;
    s.attempts.push({ start: s.quitAt - 9 * E.DAY, end: s.quitAt - E.DAY, ms, why: 'Salida con amigos', triggers: ['alcohol', 'amigos'] });
    s.xpBanked += E.milestoneXp(ms);
  }

  s.reasons = ['Respirar bien y subir escaleras sin ahogarme', 'Ahorrar para un viaje'];
  s.goals = [{ id: 'd1', name: 'Auriculares', price: 60, icon: '🎧' }, { id: 'd2', name: 'Escapada de fin de semana', price: 250, icon: '✈️' }];

  for (let d = 0; d < days; d++) {
    slotsForDate(new Date(s.quitAt + d * E.DAY), s.quitAt, faith).forEach(sl => {
      s.reflections[sl.key] = { t: sl.at, id: sl.id, kind: sl.kind };
    });
  }
  s.xpEvents = nCr * 15 + Object.keys(s.checkins).length * 15 + Object.keys(s.reflections).length * 8;
  E.milestoneState(s, now).done.forEach(m => { s.seen[m.id] = true; });
  E.newlyEarned(s, now).forEach(a => { s.earned[a.id] = now - Math.floor(Math.random() * Math.max(1, days)) * E.DAY; });
  return s;
}
