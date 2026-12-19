// Acompañamiento durante una recaída: resumen puro del estado y mensajes por etapa.
import * as E from './engine.js';
import { MILESTONES, SLIP_TRIGGERS } from './data.js';

const H = 3600000;

export const STAGES = [
  { id: 'momento', until: 3 * H, name: 'Un momento' },
  { id: 'horas', until: E.DAY, name: 'Unas horas' },
  { id: 'dias', until: 7 * E.DAY, name: 'Unos días' },
  { id: 'semanas', until: Infinity, name: 'Semanas' },
];

export const stageOf = ms => STAGES.find(s => ms < s.until);

const plural = (n, a, b) => (n === 1 ? a : b);

/** Cigarros de un día concreto (clave YYYY-MM-DD). */
export function cigsOnDay(relapse, key) {
  return relapse ? relapse.cigs.filter(t => E.dateKey(t) === key).length : 0;
}

/** Último intento terminado (la racha que se interrumpió con esta recaída). */
export function previousStreak(state) {
  const a = state.attempts[state.attempts.length - 1];
  if (!a) return null;
  const p = state.profile;
  const cost = p ? E.costOf(a.ms, p) : null;
  const done = MILESTONES.filter(m => m.min * E.MIN <= a.ms);
  return {
    ms: a.ms, days: Math.floor(a.ms / E.DAY), start: a.start, end: a.end,
    milestones: done.length,
    top: done.slice(-3).reverse(),
    cigs: cost ? Math.floor(cost.cigs) : 0,
    money: cost ? cost.money : 0,
    hours: cost ? cost.hours : 0,
  };
}

export function cigCost(n, profile) {
  if (!profile) return { money: 0, hours: 0, lifeMin: 0 };
  return {
    money: (n / profile.packSize) * profile.packPrice,
    hours: (n * E.SMOKE_MIN_PER_CIG) / 60,
    lifeMin: n * E.LIFE_MIN_PER_CIG,
  };
}

/** Resumen de la recaída activa, o null si no hay ninguna. */
export function relapseSummary(state, now) {
  const r = state.relapse;
  if (!r) return null;
  const p = state.profile;
  const total = r.cigs.length;
  const sinceStart = Math.max(0, now - r.start);
  const sinceLast = Math.max(0, now - r.lastAt);
  const baseline = p ? p.cigsPerDay : 20;
  const today = cigsOnDay(r, E.dateKey(now));
  const byDay = [];
  for (let i = 6; i >= 0; i--) {
    const t = now - i * E.DAY;
    byDay.push({ key: E.dateKey(t), ts: t, n: cigsOnDay(r, E.dateKey(t)) });
  }
  const cravings = state.cravings.filter(c => c.t >= r.start).length;
  const hrs = sinceLast / H;
  const micro = E.milestoneState({ quitAt: r.lastAt }, now);
  const prev = previousStreak(state);
  const bestMs = Math.max(sinceLast, ...state.attempts.map(a => a.ms), 0);
  const ladder = [
    { id: 'told', icon: '🗣️', label: 'Lo contaste', done: true, hint: 'Decirlo es el primer paso.' },
    { id: 'pause', icon: '⏳', label: 'Una pausa de 10 min ante un antojo', done: cravings >= 1, action: 'sos', hint: 'Usa SOS y deja pasar el antojo.' },
    { id: 'half', icon: '📉', label: 'Hoy, menos de la mitad de tu hábito', done: today < baseline / 2, hint: `${today} de tus ${baseline} habituales.` },
    { id: 'h12', icon: '🌗', label: '12 horas sin fumar', done: sinceLast >= 12 * H, hint: sinceLast >= 12 * H ? '' : `Faltan ${E.formatDuration(12 * H - sinceLast, true)}.` },
    { id: 'h24', icon: '🌅', label: '24 horas sin fumar', done: sinceLast >= E.DAY, hint: sinceLast >= E.DAY ? 'Puedes reanudar tu racha sin perder ni un minuto.' : `Faltan ${E.formatDuration(E.DAY - sinceLast, true)}.` },
  ];
  return {
    start: r.start, lastAt: r.lastAt, total, today, byDay, baseline,
    sinceStart, sinceLast, days: Math.floor(sinceStart / E.DAY) + 1,
    stage: stageOf(sinceStart),
    cost: cigCost(total, p), dayCost: cigCost(baseline, p),
    cravings, micro, prev, bestMs, ladder,
    co: E.coLeft(hrs), nic: E.nicotineLeft(hrs),
    triggers: (r.triggers || []).map(k => SLIP_TRIGGERS.find(t => t.k === k)).filter(Boolean),
    cap: r.cap || null,
  };
}

/** Hay algo que reanudar sin perder tiempo: el contador vuelve a su último cigarro. */
export function resumeAt(state, now, at) {
  const r = state.relapse;
  if (!r) return null;
  const lo = r.lastAt, hi = now;
  return Math.min(hi, Math.max(lo, at == null ? lo : at));
}

/* ---------- mensajes por etapa ---------- */
const fmtMoney = (n, cur) => `${n.toFixed(n < 100 ? 2 : 0)} ${cur}`;

/**
 * Mensajes para la etapa actual. Sin reproches: muestran el balance real y la vía de vuelta.
 * Cada uno: { kind, text, cite? }.
 */
export function relapseMessages(state, sum, faith) {
  const cur = state.profile ? state.profile.currency : '€';
  const prev = sum.prev;
  const out = [];
  const best = Math.floor(sum.bestMs / E.DAY);
  const kept = prev && prev.days >= 1
    ? `Tu última racha fue de ${prev.days} ${plural(prev.days, 'día', 'días')} y sigue siendo tuya: tu XP, tus logros y tu récord no se tocan.`
    : 'Tu XP, tus logros y tu récord no se tocan.';

  if (sum.stage.id === 'momento') {
    out.push({ kind: 'ahora', text: 'Un cigarro es un momento, no el final del camino. Lo que decidas en la próxima hora pesa más que lo que acaba de pasar.' });
    out.push({ kind: 'mente', text: 'Lo que más empuja a seguir fumando tras un desliz es el pensamiento «ya lo he echado todo a perder». Es una trampa conocida (el efecto de violación de la abstinencia): un cigarro no borra lo que construiste.', cite: 'Marlatt y Gordon, 1985 · prevención de recaídas' });
    out.push({ kind: 'cuerpo', text: 'La calma que da el cigarro suele ser el alivio de la abstinencia que la nicotina anterior había creado. Tu cuerpo no necesita el siguiente: necesita que pasen unos minutos.', cite: 'Parrott, 2003' });
  } else if (sum.stage.id === 'horas') {
    out.push({ kind: 'cuerpo', text: `Cada cigarro devuelve monóxido de carbono a tu sangre (se reduce a la mitad en unas 5 horas) y acelera el pulso durante un rato. Desde el último llevas ${E.formatDuration(sum.sinceLast, true)}: tu cuerpo ya está limpiando.` });
    out.push({ kind: 'balance', text: `Hasta ahora son ${sum.total} ${plural(sum.total, 'cigarro', 'cigarros')}: unos ${fmtMoney(sum.cost.money, cur)} y ${sum.cost.hours.toFixed(1)} h de tu tiempo. Es el balance real, sin juicio. ${kept}` });
    out.push({ kind: 'ahora', text: 'No hace falta prometer «para siempre». Hace falta el siguiente antojo: 10 minutos, SOS y respirar. Si falla, otros 10.' });
  } else if (sum.stage.id === 'dias') {
    out.push({ kind: 'balance', text: `Llevas ${sum.days} ${plural(sum.days, 'día', 'días')} y ${sum.total} cigarros: unos ${fmtMoney(sum.cost.money, cur)}, ${sum.cost.hours.toFixed(0)} h de tu tiempo y ${E.formatLife(sum.cost.lifeMin)} de vida (estimación). A cambio no recibes nada: el alivio es solo la abstinencia que el propio cigarro crea.` });
    out.push({ kind: 'cuerpo', text: 'La parte física del deseo baja a partir de los 2–3 días sin fumar: volver es más llevadero de lo que el antojo te dice ahora.' });
    out.push({ kind: 'mente', text: `${kept} El cuerpo recuerda: vuelves con ventaja.` });
  } else {
    out.push({ kind: 'ahora', text: `Han pasado ${Math.floor(sum.sinceStart / (7 * E.DAY))} ${plural(Math.floor(sum.sinceStart / (7 * E.DAY)), 'semana', 'semanas')} y sigues abriendo QuitPal. Eso dice que una parte de ti quiere volver, y esa parte tiene razón.` });
    out.push({ kind: 'balance', text: `Fumando estos días: ${sum.total} cigarros, unos ${fmtMoney(sum.cost.money, cur)} y ${sum.cost.hours.toFixed(0)} h. ${kept}` });
    out.push({ kind: 'ayuda', text: 'Si llevas semanas atascado, vale la pena hablar con un médico o farmacéutico: la medicación para dejar de fumar (parches, vareniclina, citisina) aumenta claramente las probabilidades de conseguirlo.', cite: 'Cochrane, revisiones sobre tratamiento del tabaquismo' });
  }

  if (best >= 1 && sum.stage.id !== 'dias') out.push({ kind: 'logro', text: `Tu mejor racha: ${best} ${plural(best, 'día', 'días')}. Ya sabes que puedes.` });
  if (faith) {
    out.push({ kind: 'fe', text: 'Porque siete veces cae el justo, y se vuelve a levantar.', cite: 'Proverbios 24:16 · Reina-Valera 1909' });
  }
  return out;
}

/** Frases para el SOS durante una recaída. */
export const RELAPSE_PHRASES = [
  'Estás aquí pausando en plena recaída. Eso ya es distinto a ayer.',
  'El antojo dura 3–5 minutos. El siguiente cigarro no lo calma: lo reinicia.',
  'No tienes que ganar toda la guerra: solo estos 10 minutos.',
  'Cada pausa cuenta, aunque después fumes. La primera que aguantas es la que cambia la historia.',
  'Respira. Tu cuerpo ya sabe cómo hacerlo: lo hizo en tu última racha.',
  'Un cigarro menos hoy es un día más cerca de volver.',
  'No eres tu recaída. Eres quien está pausando ahora mismo.',
];

export function relapseDeck(state, rng = Math.random) {
  let seen = new Set(state.sosSeen || []);
  const pool = RELAPSE_PHRASES.map((text, i) => ({ id: `rl${i}`, text }));
  const draw = () => {
    let free = pool.filter(x => !seen.has(x.id));
    if (!free.length) { seen = new Set([...seen].filter(id => !id.startsWith('rl'))); free = pool; }
    const pick = free[Math.floor(rng() * free.length)];
    seen.add(pick.id);
    return pick.text;
  };
  return { draw, ids: () => [...seen].slice(-400), size: pool.length };
}

/** Diapositivas del SOS cuando hay una recaída activa. */
export function relapseSosSlides(state, now, deck) {
  const sum = relapseSummary(state, now);
  const slides = [];
  slides.push({ id: 'frase', theme: 'ink', kicker: 'Antes de nada', quote: deck.draw() });
  const h = Math.floor(sum.sinceLast / H), m = Math.floor((sum.sinceLast % H) / 60000);
  slides.push({
    id: 'sinfumar', theme: 'lime', kicker: 'Desde tu último cigarro',
    big: h >= 1 ? String(h) : String(m), unit: h >= 1 ? plural(h, 'hora', 'horas') : plural(m, 'minuto', 'minutos'),
    text: 'Cada minuto que pasa, tu cuerpo elimina nicotina y CO. Esto que sientes se va a ir.',
  });
  if (sum.prev && sum.prev.days >= 1) {
    slides.push({
      id: 'ultima', theme: 'yellow', kicker: 'Lo que ya sabes hacer',
      big: String(sum.prev.days), unit: plural(sum.prev.days, 'día sin fumar en tu última racha', 'días sin fumar en tu última racha'),
      items: [['🚭', String(sum.prev.cigs), 'cigarros evitados'], ['🏁', String(sum.prev.milestones), plural(sum.prev.milestones, 'hito alcanzado', 'hitos alcanzados')]],
      text: 'Lo hiciste una vez. Puedes hacerlo otra.',
    });
  }
  if (state.reasons.length) slides.push({ id: 'razones', theme: 'pink', kicker: 'Tus razones', big: '💚', unit: 'lo escribiste tú', items: state.reasons.slice(0, 3).map(r => ['·', r, '']), text: '' });
  slides.push({ id: 'respira', theme: 'ink', kicker: 'Ahora, respira', tools: true, quote: deck.draw(), nextPhrase: () => deck.draw() });
  return slides;
}

/** Avisos suaves durante una recaída (uno por la mañana, siete días). Sin culpa y sin urgencia. */
export const RELAPSE_NUDGES = [
  'Buenos días. Hoy puedes fumar menos que ayer, o nada. Tú eliges el primer paso; yo estoy aquí.',
  '¿Cómo vas? Si hoy toca un antojo, SOS te da 10 minutos y una respiración. Sin juicio.',
  'Tu contador desde el último cigarro sigue corriendo. Ábrelo y mira cuánto llevas.',
  'Volver no te cuesta ni un minuto: el contador se reanuda desde tu último cigarro.',
  'Una racha larga empieza por un día. ¿Probamos hoy?',
  'Recuerda por qué lo dejaste. Tus razones siguen ahí, y tú también.',
  'Aquí sigue tu accountability partner. Cuéntame cómo va el día.',
];
