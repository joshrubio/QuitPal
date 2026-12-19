import { MENTE } from './reflections.js';
import { MILESTONES, PHASES, ACHIEVEMENTS, LEVEL_NAMES, STAGES, QUESTS, EVAL_METRICS, DOMAINS } from './data.js';

export const MIN = 60000;
export const DAY = 86400000;
export const LIFE_MIN_PER_CIG = 11; // estimación comúnmente citada (Shaw et al.); orientativa

export function dateKey(ts) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function elapsedMs(state, now) {
  return state.quitAt ? Math.max(0, now - state.quitAt) : 0;
}

export function attemptsMs(state) {
  return state.attempts.reduce((a, t) => a + t.ms, 0);
}

export function lifetimeMs(state, now) {
  return attemptsMs(state) + elapsedMs(state, now);
}

export function phaseFor(days) {
  return PHASES.find(p => days >= p.from && days < p.to) || PHASES[PHASES.length - 1];
}

export function stageFor(days) {
  let s = STAGES[0];
  for (const st of STAGES) if (days >= st.fromDays) s = st;
  return s;
}

/** 0..1 de salud pulmonar visual (escala logarítmica, rápida al principio). */
export function lungHealth(days) {
  return Math.min(1, Math.log10(1 + Math.max(0, days)) / Math.log10(1 + 365));
}

export function milestoneState(state, now) {
  const el = elapsedMs(state, now) / MIN;
  const done = MILESTONES.filter(m => m.min <= el);
  const next = MILESTONES.find(m => m.min > el) || null;
  const prev = done.length ? done[done.length - 1] : null;
  return { done, next, prev, el };
}

export function nextProgress(state, now) {
  const { next, prev, el } = milestoneState(state, now);
  if (!next) return { pct: 1, remainingMs: 0 };
  const from = prev ? prev.min : 0;
  return { pct: (el - from) / (next.min - from), remainingMs: (next.min - el) * MIN };
}

export function cigsAvoided(ms, profile) {
  return (ms / DAY) * profile.cigsPerDay;
}

export function moneySaved(ms, profile) {
  return (cigsAvoided(ms, profile) / profile.packSize) * profile.packPrice;
}

/**
 * Paquetes que habrías tenido que comprar en `ms` sin fumar. `left` = cigarros que quedaban en el paquete al dejarlo:
 * con el paquete terminado (0), el primer cigarro que no fumas ya es un paquete entero que no compras.
 */
export function packsAvoided(ms, profile, left = 0) {
  const cigs = cigsAvoided(ms, profile) - Math.max(0, left);
  return cigs <= 1e-9 ? 0 : Math.ceil(cigs / profile.packSize - 1e-9);
}

/** Tramos libres de tabaco con el sobrante de paquete con el que empezó cada uno. */
function freeSpans(state, now) {
  const spans = (state.attempts || []).map(a => ({ ms: a.ms, left: a.packLeft || 0 }));
  if (state.quitAt) spans.push({ ms: elapsedMs(state, now), left: state.packLeft || 0 });
  return spans;
}

/** Paquetes sin comprar en total (compras en bloque, como en la vida real). */
export function savedPacks(state, now) {
  const p = state.profile;
  return p ? freeSpans(state, now).reduce((a, x) => a + packsAvoided(x.ms, p, x.left), 0) : 0;
}

/** Dinero ahorrado por paquetes enteros no comprados: lo que percibes en el bolsillo. */
export function savedMoney(state, now) {
  return state.profile ? savedPacks(state, now) * state.profile.packPrice : 0;
}

export function lifeRegainedMin(ms, profile) {
  return cigsAvoided(ms, profile) * LIFE_MIN_PER_CIG;
}

/** Fracción de la nicotina previa que queda en sangre (vida media ~2 h). */
export function nicotineLeft(hours) {
  return Math.pow(0.5, hours / 2);
}

/** Fracción del monóxido de carbono previo que queda (vida media ~5 h en reposo). */
export function coLeft(hours) {
  return Math.pow(0.5, hours / 5);
}

/** Intensidad orientativa 0–100 del deseo físico por día desde el último cigarro. */
export function physicalCraving(d) {
  if (d < 0) return 0;
  if (d <= 2.5) return 55 + 45 * (d / 2.5);
  if (d >= 21) return 0;
  return 100 * Math.pow(1 - (d - 2.5) / 18.5, 1.6);
}

/** Intensidad orientativa 0–100 del deseo psicológico (hábito/gatillos). */
export function psychCraving(d) {
  if (d < 0) return 0;
  return 78 * Math.exp(-d / 32);
}

export function levelFromXp(xp) {
  // Nivel n requiere 40·(n-1)^1.6 XP acumulados. Nivel 1 = 0 XP.
  let n = 1;
  while (xpForLevel(n + 1) <= xp) n++;
  const cur = xpForLevel(n), nxt = xpForLevel(n + 1);
  return { level: n, cur, next: nxt, pct: (xp - cur) / (nxt - cur), name: levelName(n) };
}

export function xpForLevel(n) {
  return n <= 1 ? 0 : Math.round(40 * Math.pow(n - 1, 1.6));
}

export function levelName(n) {
  let name = LEVEL_NAMES[0][1];
  for (const [from, nm] of LEVEL_NAMES) if (n >= from) name = nm;
  return name;
}

export function milestoneXp(ms) {
  const min = ms / MIN;
  return MILESTONES.filter(m => m.min <= min).reduce((a, m) => a + m.xp, 0);
}

export function earnedAchXp(state) {
  return ACHIEVEMENTS.filter(a => state.earned[a.id]).reduce((a, x) => a + x.xp, 0);
}

export function totalXp(state, now) {
  return state.xpBanked + milestoneXp(elapsedMs(state, now)) + state.xpEvents + earnedAchXp(state);
}

export function xpMultiplier(state, now) {
  return phaseFor(elapsedMs(state, now) / DAY).xpMult;
}

/** Días consecutivos con check-in terminando hoy (o ayer, si hoy aún no lo hizo). */
export function checkinStreak(checkins, now) {
  let streak = 0;
  let t = now;
  if (!checkins[dateKey(t)]) t -= DAY;
  while (checkins[dateKey(t)]) { streak++; t -= DAY; }
  return streak;
}

export function dailyQuests(day, state, now) {
  // día de racha (0..) determina la rotación; sin quitAt, se usa el día del calendario.
  const idx = state.quitAt ? Math.floor(elapsedMs(state, now) / DAY) : Math.floor(now / DAY);
  const pick = (arr, off) => arr[(idx + off) % arr.length];
  return [pick(QUESTS.cuerpo, 0), pick(QUESTS.mente, 1), pick(QUESTS.ritual, 2)];
}

export function perfectDays(state) {
  return Object.values(state.quests).filter(q => q && q.done >= 3).length;
}

/* ---------- evolución del personaje ---------- */
const hill = (d, half, k) => d <= 0 ? 0 : Math.pow(d, k) / (Math.pow(d, k) + Math.pow(half, k));

/** Días "efectivos": el cuerpo recuerda parte de tu mejor racha anterior tras una recaída. */
export function effectiveDays(state, now) {
  const cur = elapsedMs(state, now) / DAY;
  const best = state.attempts.reduce((a, t) => Math.max(a, t.ms), 0) / DAY;
  return Math.max(cur, 0.4 * best);
}

export function questDomainCounts(state) {
  const dom = {};
  QUESTS_BY_ID();
  for (const day of Object.values(state.quests)) {
    for (const id of Object.keys((day && day.ids) || {})) {
      const d = _qdom[id];
      if (d) dom[d] = (dom[d] || 0) + 1;
    }
  }
  return dom;
}
let _qdom = null;
function QUESTS_BY_ID() {
  if (_qdom) return;
  _qdom = {};
  Object.values(QUESTS).flat().forEach(q => { _qdom[q.id] = q.dom; });
}

/** Puntuación 0..1 de cada dimensión del personaje. */
export function domainScores(state, now) {
  const d = effectiveDays(state, now);
  const qc = questDomainCounts(state);
  const out = {};
  for (const dm of DOMAINS) {
    const base = hill(d, dm.half, dm.k);
    const bonus = Math.min(dm.qw, (qc[dm.id] || 0) * 0.01);
    out[dm.id] = Math.max(0, Math.min(1, base * (1 - dm.qw * 0.5) + bonus + (base > 0 ? dm.qw * 0.5 * base : 0)));
  }
  return out;
}

/* ---------- dinero ---------- */
export function dailySaving(p) { return (p.cigsPerDay / p.packSize) * p.packPrice; }

export function spentTotal(state) {
  return state.goals.filter(g => g.boughtAt).reduce((a, g) => a + g.price, 0) + treatsSpent(state) + relapseSpent(state);
}

/** Dinero gastado en paquetes durante recaídas (sale de lo ahorrado). */
export function relapseSpent(state) {
  return (state.relapseBuys || []).reduce((a, b) => a + b.price, 0);
}

/** Cigarros fumados en recaídas (activa y superadas). */
export function relapseCigsTotal(state) {
  return (state.relapses || []).reduce((a, r) => a + r.cigs, 0) + (state.relapse ? state.relapse.cigs.length : 0);
}

/** Ritmo actual de la recaída en cigarros/día (últimas 24 h; al principio, ventana mínima de 12 h para no exagerar). */
export function relapseRate(state, now) {
  const r = state.relapse;
  if (!r) return 0;
  const win = Math.min(DAY, Math.max(12 * 3600000, now - r.start));
  return r.cigs.filter(t => now - t <= win).length / (win / DAY);
}

/** Dinero/día que se va a este ritmo de recaída. */
export function relapseBurn(state, now) {
  const p = state.profile;
  return p ? (relapseRate(state, now) / p.packSize) * p.packPrice : 0;
}

export function treatsSpent(state) {
  return (state.wallet || []).reduce((a, w) => a + w.amount, 0);
}

/** Dinero disponible: todo lo ahorrado menos lo gastado en metas compradas. */
export function balance(state, now) {
  return state.profile ? savedMoney(state, now) - spentTotal(state) : 0;
}

export function projectBalance(state, now, ts) {
  if (!state.profile) return 0;
  const days = Math.max(0, (ts - now) / DAY);
  const b = balance(state, now);
  if (state.quitAt) return b + days * dailySaving(state.profile);
  return state.relapse ? b - days * relapseBurn(state, now) : b;
}

/** Fecha (ms) en la que habrá `amount` disponible, o null si no se ahorra nada. */
export function dateForAmount(state, now, amount) {
  const b = balance(state, now);
  if (b >= amount) return now;
  if (!state.profile || !state.quitAt) return null;
  const r = dailySaving(state.profile);
  if (!(r > 0)) return null;
  return now + ((amount - b) / r) * DAY;
}

/** Metas pendientes en orden: fecha individual y fecha acumulada si se compran una tras otra. */
export function goalPlan(state, now) {
  let cum = 0;
  return state.goals.filter(g => !g.boughtAt).map(g => {
    cum += g.price;
    return { goal: g, own: dateForAmount(state, now, g.price), seq: dateForAmount(state, now, cum), cum };
  });
}

/* ---------- retrospectiva: perdido vs ganado ---------- */
export const SMOKE_MIN_PER_CIG = 10; // minutos aproximados que se dedican a cada cigarrillo (pausa incluida), promedio orientativo

export function smokeFreeIntervals(state, now) {
  const iv = state.attempts.map(a => [a.start, a.end]);
  if (state.quitAt) iv.push([state.quitAt, now]);
  return iv;
}

/** Instante estimado en que empezó a fumar (primer intento menos los años declarados). */
export function smokingStart(state, now) {
  const iv = smokeFreeIntervals(state, now);
  if (!iv.length) return null;
  const firstQuit = Math.min(...iv.map(i => i[0]));
  return firstQuit - ((state.profile && state.profile.years) || 0) * 365 * DAY;
}

/** Coste de pasar `ms` fumando (o lo evitado si ese tiempo fue libre) con el hábito actual. */
export function costOf(ms, profile) {
  const cigs = (ms / DAY) * profile.cigsPerDay;
  return {
    cigs,
    money: (cigs / profile.packSize) * profile.packPrice,
    hours: (cigs * SMOKE_MIN_PER_CIG) / 60,
    lifeMin: cigs * LIFE_MIN_PER_CIG,
  };
}

/** Reparte un periodo en tiempo fumando y tiempo libre. Devuelve null si no hay datos en ese rango. */
export function periodBreakdown(state, from, to, now) {
  if (!state.profile) return null;
  const origin = smokingStart(state, now);
  if (origin === null) return null;
  const a = Math.max(from, origin), b = Math.min(to, now);
  if (b <= a) return null;
  let free = 0;
  for (const [s, e] of smokeFreeIntervals(state, now)) free += Math.max(0, Math.min(e, b) - Math.max(s, a));
  const total = b - a, smoking = total - free;
  return { from: a, to: b, total, free, smoking, lost: costOf(smoking, state.profile), gained: costOf(free, state.profile), wouldHave: costOf(total, state.profile) };
}

/** Contador de tiempo: lo que se llevó fumar (antes) frente a lo recuperado y lo reinvertido. Minutos. */
export function timeStats(state, now) {
  const p = state.profile;
  if (!p) return { pastMin: 0, freedMin: 0, investMin: 0, investCats: 0, dailyMin: 0, spentTotalMin: 0, byCat: {} };
  const hist = smokingHistoryCost(state);
  const pastMin = hist ? hist.hours * 60 : 0;
  const freedMin = cigsAvoided(lifetimeMs(state, now), p) * SMOKE_MIN_PER_CIG;
  const byCat = {};
  for (const x of state.timeInvest || []) byCat[x.cat] = (byCat[x.cat] || 0) + x.min;
  const investMin = Object.values(byCat).reduce((a, b) => a + b, 0);
  return { pastMin, freedMin, investMin, investCats: Object.keys(byCat).length, dailyMin: p.cigsPerDay * SMOKE_MIN_PER_CIG, byCat };
}

/** Tiempo recuperado que aún no se ha reinvertido (minutos). */
export function timeBalance(state, now) {
  const t = timeStats(state, now);
  return Math.max(0, t.freedMin - t.investMin - relapseCigsTotal(state) * SMOKE_MIN_PER_CIG);
}

export function yearComparison(profile) {
  return costOf(365 * DAY, profile);
}

/** Lo que costó fumar durante los años declarados antes de dejarlo. */
export function smokingHistoryCost(state) {
  const y = (state.profile && state.profile.years) || 0;
  return y > 0 ? costOf(y * 365 * DAY, state.profile) : null;
}

/* ---------- autoevaluación ---------- */
export function evalSeries(state, k) {
  return Object.entries(state.evals)
    .map(([key, e]) => ({ key, t: e.t, v: e[k] }))
    .filter(x => x.v)
    .sort((a, b) => a.t - b.t);
}

export function evalDelta(state, k) {
  const s = evalSeries(state, k);
  return s.length >= 2 ? s[s.length - 1].v - s[0].v : 0;
}

export function reflectionStats(state, now) {
  const recs = Object.entries(state.reflections || {});
  const days = new Set(recs.map(([k]) => k.split('#')[0]));
  let streak = 0, t = now;
  if (!days.has(dateKey(t))) t -= DAY;
  while (days.has(dateKey(t))) { streak++; t -= DAY; }
  const menteIds = new Set(recs.filter(([, r]) => r.kind === 'mente').map(([, r]) => r.id));
  return {
    reflRead: recs.length,
    reflFe: recs.filter(([, r]) => r.kind === 'fe').length,
    reflMente: recs.filter(([, r]) => r.kind === 'mente').length,
    reflStreak: streak,
    fortress: [...menteIds].filter(id => MENTE.some(m => m.id === id)).length / MENTE.length,
    reflSalud: recs.filter(([, r]) => r.kind === 'salud').length,
    reflVoz: recs.filter(([, r]) => r.kind === 'voz').length,
  };
}

/** Antojos vencidos durante una recaída (activa o ya superada). */
export function relapseCravings(state) {
  const wins = (state.relapses || []).map(r => [r.start, r.end]);
  if (state.relapse) wins.push([state.relapse.start, Infinity]);
  return state.cravings.filter(c => wins.some(([a, b]) => c.t >= a && c.t <= b)).length;
}

const avgOf = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const partOf = t => { const h = new Date(t).getHours(); return h < 6 ? 'madrugada' : h < 12 ? 'manana' : h < 20 ? 'tarde' : 'noche'; };

/** Resumen del diario de ánimo y estrés: serie diaria, franjas del día, fuentes y momentos de estrés superados sin fumar. */
export function moodStats(state, now, days = 14) {
  const ms = state.moods || [];
  const byKey = {};
  ms.forEach(m => { (byKey[dateKey(m.t)] = byKey[dateKey(m.t)] || []).push(m); });
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const t = now - i * DAY, es = byKey[dateKey(t)] || [];
    series.push({ key: dateKey(t), t, n: es.length, mood: avgOf(es.map(m => m.mood)), stress: avgOf(es.filter(m => m.stress).map(m => m.stress)) });
  }
  const recent = ms.filter(m => m.t > now - 30 * DAY);
  const parts = {};
  recent.forEach(m => { const p = partOf(m.t); (parts[p] = parts[p] || []).push(m); });
  const byPart = Object.keys(parts).map(k => ({ k, n: parts[k].length, mood: avgOf(parts[k].map(m => m.mood)), stress: avgOf(parts[k].filter(m => m.stress).map(m => m.stress)) }));
  const src = {};
  recent.forEach(m => (m.src || []).forEach(k => { if (k !== 'bien') (src[k] = src[k] || []).push(m); }));
  const sources = Object.keys(src).map(k => ({ k, n: src[k].length, stress: avgOf(src[k].filter(m => m.stress).map(m => m.stress)) })).sort((a, b) => b.n - a.n);
  const calm = ms.filter(m => m.free && m.stress >= 4);
  const win = (a, b) => ms.filter(m => m.t > now - b * DAY && m.t <= now - a * DAY);
  const w1 = win(0, 7), w0 = win(7, 14);
  const trend = k => { const x = w1.filter(m => m[k]), y = w0.filter(m => m[k]); return x.length >= 3 && y.length >= 3 ? avgOf(x.map(m => m[k])) - avgOf(y.map(m => m[k])) : null; };
  const hi = ms.filter(m => m.stress >= 4), hiNow = hi.filter(m => m.t > now - 7 * DAY), hiOld = hi.filter(m => m.t <= now - 7 * DAY);
  const urgePct = a => (a.length >= 3 ? Math.round(a.filter(m => m.urge >= 2).length / a.length * 100) : null);
  return {
    n: ms.length, last: ms[ms.length - 1] || null, series, byPart, sources, calm: calm.length,
    mood7: avgOf(w1.map(m => m.mood)), stress7: avgOf(w1.filter(m => m.stress).map(m => m.stress)),
    moodTrend: trend('mood'), stressTrend: trend('stress'), urgeNow: urgePct(hiNow), urgeOld: urgePct(hiOld),
  };
}

/** Recordatorio dentro de la app: de 9 a 22 h, si hace más de 4 h del último registro de ánimo (y no se ha aplazado). */
export function moodNudge(state, now) {
  const h = new Date(now).getHours();
  if (!state.quitAt || h < 9 || h >= 22) return null;
  if ((state.moodSnooze || 0) > now) return null;
  const last = (state.moods || []).reduce((a, m) => Math.max(a, m.t), 0);
  if (last && now - last < 4 * 3600000) return null;
  const today = (state.moods || []).some(m => dateKey(m.t) === dateKey(now));
  if (!today) return h < 14 ? 'Buenos días: ¿cómo has amanecido? Un registro rápido y empiezas a ver tu mapa del día.' : 'Hoy aún no has registrado cómo estás. Dos toques bastan.';
  return h < 17 ? 'Pasaron unas horas desde tu último registro: ¿cómo va la tarde?' : '¿Cómo cierras el día? Un último registro y comparas con la mañana.';
}

export function stats(state, now) {
  const deltas = EVAL_METRICS.map(m => evalDelta(state, m.k));
  const main = ['breath', 'sleep', 'energy'].map(k => evalDelta(state, k));
  const life = lifetimeMs(state, now);
  const cur = elapsedMs(state, now);
  const best = state.attempts.reduce((a, t) => Math.max(a, t.ms), 0);
  return {
    cravings: state.cravings.length,
    checkins: Object.keys(state.checkins).length,
    moodEntries: (state.moods || []).length,
    calmStress: (state.moods || []).filter(m => m.free && m.stress >= 4).length,
    checkinStreak: checkinStreak(state.checkins, now),
    perfectDays: perfectDays(state),
    cigs: state.profile ? cigsAvoided(life, state.profile) : 0,
    money: state.profile ? savedMoney(state, now) : 0,
    lifeMin: state.profile ? lifeRegainedMin(life, state.profile) : 0,
    freedMin: timeStats(state, now).freedMin,
    investMin: timeStats(state, now).investMin,
    investCats: timeStats(state, now).investCats,
    reasons: state.reasons.length,
    breaths: state.breaths,
    attempts: state.attempts.length,
    returns: (state.relapses || []).length,
    relapseRead: Object.keys(state.relapseRead || {}).length,
    relapseCravings: relapseCravings(state),
    domains: domainScores(state, now),
    retro: !!state.retro,
    ...reflectionStats(state, now),
    evals: Object.keys(state.evals).length,
    maxDelta: Math.max(0, ...deltas),
    mainUp: main.every(d => d >= 1),
    goalsCreated: state.goals.length,
    goalsBought: state.goals.filter(g => g.boughtAt).length,
    treats: (state.wallet || []).length,
    currentMin: cur / MIN,
    bestPrevMin: best / MIN,
  };
}

/** Devuelve los logros recién cumplidos (no modifica el estado). */
export function newlyEarned(state, now) {
  if (!state.profile) return [];
  const s = stats(state, now);
  return ACHIEVEMENTS.filter(a => !state.earned[a.id] && a.test(s));
}

/** Hitos de salud recién alcanzados (no modifica el estado). */
export function newlySeen(state, now) {
  const { done } = milestoneState(state, now);
  return done.filter(m => !state.seen[m.id]);
}

export function formatDuration(ms, short = false) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  if (short) {
    if (d >= 1) return `${d} d ${h} h`;
    if (h >= 1) return `${h} h ${m} min`;
    if (m >= 1) return `${m} min ${p(sec)} s`;
    return `${sec} s`;
  }
  return { d, h, m, s: sec };
}

export function formatLife(min) {
  if (min < 60) return `${Math.floor(min)} min`;
  if (min < 1440) return `${(min / 60).toFixed(1).replace('.0', '')} h`;
  return `${(min / 1440).toFixed(1).replace('.0', '')} días`;
}

/* ---------- panorama del año y mensajes de identidad ---------- */

/** Hay cigarros anotados en una recaída (activa o ya superada) dentro de [from, to). */
function relapseCigsIn(state, from, to) {
  const r = state.relapse;
  return !!(r && r.cigs.some(t => t >= from && t < to));
}

/** Rejilla tipo GitHub: columnas = semanas (lunes a domingo), estado por día: free (nivel 1-4), slip, none, future. */
export function yearGrid(state, now, weeks = 53) {
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const dow = (today.getDay() + 6) % 7; // lunes = 0
  const first = new Date(today); first.setDate(first.getDate() - dow - (weeks - 1) * 7);
  const iv = smokeFreeIntervals(state, now);
  const cells = [];
  const tally = { free: 0, slip: 0 };
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(first); d.setDate(first.getDate() + i);
    const ds = d.getTime(), de = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const cell = { ts: ds, key: dateKey(ds), status: 'none', level: 0 };
    if (ds > today.getTime()) cell.status = 'future';
    else if (state.attempts.some(a => a.end >= ds && a.end < de) || relapseCigsIn(state, ds, de)) { cell.status = 'slip'; tally.slip++; }
    else {
      const hit = iv.find(([a, b]) => a < de && b > ds);
      if (hit) {
        const k = Math.max(0, Math.floor((ds - hit[0]) / DAY));
        cell.status = 'free'; cell.level = k < 7 ? 1 : k < 21 ? 2 : k < 66 ? 3 : 4; tally.free++;
      }
    }
    cells.push(cell);
  }
  const months = [];
  for (let w = 0; w < weeks; w++) {
    const d = new Date(cells[w * 7].ts);
    if (w === 0 || d.getMonth() !== new Date(cells[(w - 1) * 7].ts).getMonth()) months.push({ w, label: d.toLocaleDateString('es-ES', { month: 'short' }) });
  }
  return { cells, weeks, months, ...tally };
}

/** Datos para los mensajes de identidad de quien ya ha registrado recaídas. */
export function identityContext(state, now) {
  const p = state.profile;
  const cur = elapsedMs(state, now), life = lifetimeMs(state, now);
  const best = Math.max(cur, state.attempts.reduce((a, t) => Math.max(a, t.ms), 0));
  const last = state.attempts.length ? state.attempts[state.attempts.length - 1] : null;
  const { next } = milestoneState(state, now);
  const toYear = state.quitAt ? Math.max(0, Math.ceil((state.quitAt + 365 * DAY - now) / DAY)) : null;
  const projCigs = p ? Math.round(cigsAvoided(365 * DAY, p)) : 0;
  return {
    attempts: state.attempts.length,
    curDays: Math.floor(cur / DAY),
    bestDays: Math.floor(best / DAY),
    totalDays: Math.floor(life / DAY),
    toBest: Math.max(0, Math.ceil((best - cur) / DAY)),
    sinceSlip: last ? Math.floor((now - last.end) / DAY) : null,
    nextTitle: next ? next.title : null,
    nextAt: next && state.quitAt ? state.quitAt + next.min * 60000 : null,
    toYear,
    yearAt: state.quitAt ? state.quitAt + 365 * DAY : null,
    yearCigs: projCigs,
    yearMoney: p ? Math.round(moneySaved(365 * DAY, p)) : 0,
    currency: p ? p.currency : '€',
    cigsSoFar: p ? Math.floor(cigsAvoided(life, p)) : 0,
  };
}
