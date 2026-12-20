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
    packLeft: 0,         // cigarros que quedaban en el paquete al empezar la racha actual (0 = paquete terminado)
    attempts: [],        // intentos terminados: { start, end, ms, why }
    cravings: [],        // antojos vencidos: { t, sec }
    checkins: {},        // 'YYYY-MM-DD': { mood, t }
    moods: [],           // registros de ánimo: { t, mood 1-5, stress 1-5, urge 0-2, src:[], note, ctx, free }
    quests: {},          // 'YYYY-MM-DD': { ids:{}, done:n, bonus:bool }
    earned: {},          // logro -> timestamp
    seen: {},            // hitos de salud ya celebrados en la racha actual
    healthAnn: {},       // fichas de salud ya avisadas en la racha actual
    healthRead: {},      // fichas de salud abiertas alguna vez
    lastSlip: null,      // última recaída: { at, triggers, why }
    relapse: null,       // recaída en curso: { start, cigs:[ts], est:[ts estimados], lastAt, triggers, why, cap }
    relapses: [],        // recaídas ya superadas: { start, lastAt, end, cigs }
    relapseBuys: [],     // paquetes comprados en recaídas: { t, price, size } (salen de la cartera)
    relapseRead: {},     // fichas del modo recaída leídas: id -> timestamp
    xpEvents: 0,         // XP de antojos, check-ins, misiones y respiraciones
    xpBanked: 0,         // XP de hitos de rachas anteriores
    timeInvest: [],      // tiempo recuperado reinvertido: { t, cat, min }
    reasons: [],
    reflections: {},     // 'YYYY-MM-DD#hueco': { t, id, kind } reflexiones leídas
    showFaith: true,     // mostrar contenido de fe
    fxOff: false,        // apagar las partículas del personaje (ahorro de batería)
    retro: false,        // ya abrió la retrospectiva
    goals: [],           // metas de compra: { id, name, price, icon, boughtAt? }
    wallet: [],          // premios pagados con dinero ahorrado: { id, t, name, icon, amount }
    evals: {},           // 'YYYY-MM-DD': { breath, sleep, energy, taste, t }
    breaths: 0,
    notif: false,
    sosRead: [],         // ids de lecturas del SOS ya mostradas (no se repiten hasta agotar el mazo)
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
    if (key === BK && !force && Date.now() - Number(localStorage.getItem(BK_T) || 0) < SIX_H) return;
    const prev = localStorage.getItem(KEY);
    if (!prev || !parseOk(prev)) return;
    if (key === BK) localStorage.setItem(BK_T, String(Date.now()));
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
    s.attempts.push({ start: s.quitAt, end: now, ms, why, triggers, packLeft: s.packLeft || 0 });
    s.xpBanked += milestoneXp(ms);
  }
  s.quitAt = null;
  s.packLeft = 0;
  s.seen = {};
  s.healthAnn = {};
}

/**
 * Abre el acompañamiento de recaída: cierra la racha en `at` (el primer cigarro).
 * Con `count` > 1 y `lastAt` > `at`, el primero y el último son exactos y los de en medio se reparten
 * a partes iguales y quedan marcados como estimados (`r.est`).
 */
export function beginRelapse(s, at, why = '', triggers = [], count = 1, lastAt = null) {
  endAttempt(s, at, why, triggers);
  const n = Math.max(1, Math.min(60, Math.floor(count) || 1));
  let cigs, est = [];
  if (n > 1 && lastAt && lastAt > at) {
    cigs = [at];
    for (let i = 1; i < n - 1; i++) { const t = Math.round(at + (lastAt - at) * i / (n - 1)); cigs.push(t); est.push(t); }
    cigs.push(lastAt);
  } else {
    cigs = Array.from({ length: n }, () => at);
    est = cigs.slice(1);
  }
  s.lastSlip = { at, triggers, why };
  s.relapse = { start: at, cigs, est, lastAt: cigs[cigs.length - 1], triggers, why, cap: null };
}

const insertSorted = (arr, t) => { let i = arr.length; while (i > 0 && arr[i - 1] > t) i--; arr.splice(i, 0, t); };
const dropOne = (arr, t) => { const i = arr.indexOf(t); if (i >= 0) arr.splice(i, 1); };
const refreshLast = r => { r.lastAt = r.cigs.length ? r.cigs[r.cigs.length - 1] : r.start; };

/** Anota un cigarro durante la recaída (exacto, salvo que se marque como estimado). */
export function logCig(s, at, estimated = false) {
  const r = s.relapse;
  if (!r) return;
  r.est = r.est || [];
  insertSorted(r.cigs, at);
  if (estimated) insertSorted(r.est, at);
  refreshLast(r);
}

/** Quita el último cigarro anotado (por si fue un error). Nunca deja la recaída sin cigarros. */
export function undoCig(s) {
  const r = s.relapse;
  if (!r || r.cigs.length <= 1) return false;
  dropOne(r.est = r.est || [], r.cigs.pop());
  refreshLast(r);
  return true;
}

/** Quita un cigarro concreto (índice en `cigs`, ordenados por hora). */
export function removeCig(s, idx) {
  const r = s.relapse;
  if (!r || r.cigs.length <= 1 || idx < 0 || idx >= r.cigs.length) return false;
  dropOne(r.est = r.est || [], r.cigs[idx]);
  r.cigs.splice(idx, 1);
  refreshLast(r);
  return true;
}

/** Corrige la hora de un cigarro: pasa a ser exacto. */
export function editCig(s, idx, at) {
  const r = s.relapse;
  if (!r || idx < 0 || idx >= r.cigs.length) return false;
  dropOne(r.est = r.est || [], r.cigs[idx]);
  r.cigs.splice(idx, 1);
  insertSorted(r.cigs, at);
  refreshLast(r);
  return true;
}

/** Anota la compra de un paquete: resta de la cartera y mueve las metas. */
export function logPack(s, at, price, size) {
  s.relapseBuys = s.relapseBuys || [];
  const b = { t: at, price: Math.max(0, +price || 0), size: Math.max(1, Math.floor(+size) || 20) };
  let i = s.relapseBuys.length;
  while (i > 0 && s.relapseBuys[i - 1].t > b.t) i--;
  s.relapseBuys.splice(i, 0, b);
}

export function undoPack(s) {
  return !!(s.relapseBuys && s.relapseBuys.length && s.relapseBuys.pop());
}

/** Quita una compra concreta (índice en `relapseBuys`). */
export function removePack(s, idx) {
  if (!s.relapseBuys || idx < 0 || idx >= s.relapseBuys.length) return false;
  s.relapseBuys.splice(idx, 1);
  return true;
}

/** Cierra la recaída y reanuda el contador en `at` (entre el último cigarro y ahora). No pierde tiempo. */
export function resumeFromRelapse(s, now, at, packLeft = 0) {
  const r = s.relapse;
  if (!r) return false;
  const t = Math.min(now, Math.max(r.lastAt, at == null ? r.lastAt : at));
  s.relapses.push({ start: r.start, lastAt: r.lastAt, end: t, cigs: r.cigs.length, est: (r.est || []).length });
  s.relapse = null;
  s.quitAt = t;
  s.packLeft = Math.max(0, Math.floor(+packLeft) || 0);
  s.seen = {};
  s.healthAnn = {};
  return true;
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}

/** Registra un momento de ánimo. El primero del día cuenta también como check-in diario. */
export function logMood(s, e) {
  const t = e.t || Date.now();
  const entry = { t, mood: e.mood, stress: e.stress || 0, urge: e.urge || 0, src: e.src || [], note: (e.note || '').slice(0, 200), ctx: e.ctx || '', free: !!s.quitAt };
  s.moods = (s.moods || []).concat(entry).slice(-2000);
  const k = new Date(t); const key = `${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, '0')}-${String(k.getDate()).padStart(2, '0')}`;
  if (!s.checkins[key]) s.checkins[key] = { mood: e.mood, t };
  return entry;
}
