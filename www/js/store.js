import { elapsedMs, milestoneXp } from './engine.js';

const KEY = 'qs_state_v1';
const BK = 'qs_backup_v1';      // copia automática periódica
const BK_PRE = 'qs_backup_pre'; // copia justo antes de una acción destructiva
const BK_T = 'qs_backup_t';
const SIX_H = 6 * 3600 * 1000;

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
    healthAnn: {},       // fichas de salud ya avisadas en la racha actual
    healthRead: {},      // fichas de salud abiertas alguna vez
    lastSlip: null,      // última recaída: { at, triggers, why }
    xpEvents: 0,         // XP de antojos, check-ins, misiones y respiraciones
    xpBanked: 0,         // XP de hitos de rachas anteriores
    timeInvest: [],      // tiempo recuperado reinvertido: { t, cat, min }
    reasons: [],
    reflections: {},     // 'YYYY-MM-DD#hueco': { t, id, kind } reflexiones leídas
    showFaith: true,     // mostrar contenido de fe
    retro: false,        // ya abrió la retrospectiva
    goals: [],           // metas de compra: { id, name, price, icon, boughtAt? }
    wallet: [],          // premios pagados con dinero ahorrado: { id, t, name, icon, amount }
    evals: {},           // 'YYYY-MM-DD': { breath, sleep, energy, taste, t }
    breaths: 0,
    notif: false,
    sosSeen: [],         // ids de frases del SOS ya mostradas (para no repetirlas)
    onboarded: false,    // ya vio la presentación inicial
  };
}

let state = load();
let real = null; // estado real guardado mientras dura el modo ejemplo
const listeners = new Set();

function parseOk(raw) {
  try { const o = JSON.parse(raw); return o && typeof o === 'object' ? { ...defaultState(), ...o } : null; } catch { return null; }
}

function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { /* sin acceso */ }
  if (!raw) return defaultState();
  const ok = parseOk(raw);
  if (ok) return ok;
  for (const k of [BK, BK_PRE]) {
    try { const b = parseOk(localStorage.getItem(k)); if (b) return b; } catch { /* siguiente */ }
  }
  return defaultState();
}

/** Guarda una copia del estado guardado ahora mismo. force: ignora el intervalo de 6 h. */
function snapshot(key, force) {
  try {
    const prev = localStorage.getItem(KEY);
    if (!prev || !parseOk(prev)) return;
    if (key === BK) {
      const t = Number(localStorage.getItem(BK_T) || 0);
      if (!force && Date.now() - t < SIX_H) return;
      localStorage.setItem(BK_T, String(Date.now()));
    }
    if (key === BK_PRE) localStorage.setItem(BK_PRE + '_t', String(Date.now()));
    localStorage.setItem(key, prev);
  } catch { /* almacenamiento lleno */ }
}

/** Datos de la copia interna más reciente: { t, ms } o null. */
export function backupInfo() {
  try {
    const raw = localStorage.getItem(BK);
    const b = raw && parseOk(raw);
    return b ? { t: Math.max(Number(localStorage.getItem(BK_T) || 0), Number(localStorage.getItem(BK_PRE + '_t') || 0)) } : null;
  } catch { return null; }
}

/** Recupera la copia interna (la automática o, si no existe, la de antes de la última acción destructiva). */
export function restoreBackup() {
  if (real) return false;
  const tPre = Number(localStorage.getItem(BK_PRE + '_t') || 0), tAuto = Number(localStorage.getItem(BK_T) || 0);
  const order = tPre > tAuto ? [BK_PRE, BK] : [BK, BK_PRE];
  for (const k of order) {
    try {
      const b = parseOk(localStorage.getItem(k));
      if (b) { state = b; save(); listeners.forEach(l => l(state)); return true; }
    } catch { /* siguiente */ }
  }
  return false;
}

export function get() { return state; }

export function save() {
  if (real) return; // el modo ejemplo nunca se guarda
  snapshot(BK, false);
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

export function isDemo() { return !!real; }

/** Entra en el modo ejemplo con un estado ficticio; el estado real queda intacto y no se guarda nada. */
export function enterDemo(next) { if (!real) real = state; state = next; listeners.forEach(l => l(state)); }

export function exitDemo() { if (!real) return; state = real; real = null; listeners.forEach(l => l(state)); }

export function replaceAll(next) {
  if (real) return;
  snapshot(BK_PRE, true);
  state = { ...defaultState(), ...next };
  save();
  listeners.forEach(l => l(state));
}

/** Cierra la racha actual (recaída) conservando XP, logros y récord. */
export function endAttempt(s, now, why = '', triggers = []) {
  if (s.quitAt) {
    snapshot(BK_PRE, true);
    const ms = elapsedMs(s, now);
    s.attempts.push({ start: s.quitAt, end: now, ms, why, triggers });
    s.xpBanked += milestoneXp(ms);
  }
  s.quitAt = null;
  s.seen = {};
  s.healthAnn = {};
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}
