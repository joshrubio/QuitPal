import { elapsedMs, milestoneXp } from './engine.js';

const KEY = 'qs_state_v1';

export function defaultState() {
  return {
    v: 1,
    profile: null,       // { cigsPerDay, packPrice, packSize, currency, years }
    quitAt: null,        // ms del último cigarrillo (inicio de la racha actual)
    attempts: [],        // intentos terminados: { start, end, ms, why }
    cravings: [],        // antojos vencidos: { t, sec }
    checkins: {},        // 'YYYY-MM-DD': { mood, t }
    quests: {},          // 'YYYY-MM-DD': { ids:{}, done:n, bonus:bool }
    earned: {},          // logro -> timestamp
    seen: {},            // hitos de salud ya celebrados en la racha actual
    xpEvents: 0,         // XP de antojos, check-ins, misiones y respiraciones
    xpBanked: 0,         // XP de hitos de rachas anteriores
    reasons: [],
    reflections: {},     // 'YYYY-MM-DD#hueco': { t, id, kind } reflexiones leídas
    showFaith: true,     // mostrar contenido de fe
    retro: false,        // ya abrió la retrospectiva
    goals: [],           // metas de compra: { id, name, price, icon, boughtAt? }
    evals: {},           // 'YYYY-MM-DD': { breath, sleep, energy, taste, t }
    breaths: 0,
    notif: false,
  };
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

export function get() { return state; }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* almacenamiento lleno o bloqueado */ }
}

export function update(fn) {
  fn(state);
  save();
  listeners.forEach(l => l(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function replaceAll(next) {
  state = { ...defaultState(), ...next };
  save();
  listeners.forEach(l => l(state));
}

/** Cierra la racha actual (recaída) conservando XP, logros y récord. */
export function endAttempt(s, now, why = '') {
  if (s.quitAt) {
    const ms = elapsedMs(s, now);
    s.attempts.push({ start: s.quitAt, end: now, ms, why });
    s.xpBanked += milestoneXp(ms);
  }
  s.quitAt = null;
  s.seen = {};
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}
