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
  const pattern = relapsePattern(state, now);
  const wallet = relapseWallet(state, now);
  return {
    pattern, wallet,
    start: r.start, lastAt: r.lastAt, total, estimated: (r.est || []).length, exact: total - (r.est || []).length, today, byDay, baseline,
    sinceStart, sinceLast, days: Math.floor(sinceStart / E.DAY) + 1,
    stage: stageOf(sinceStart),
    cost: cigCost(total, p), dayCost: cigCost(baseline, p),
    cravings, micro, prev, bestMs, ladder,
    co: E.coLeft(hrs), nic: E.nicotineLeft(hrs),
    triggers: (r.triggers || []).map(k => SLIP_TRIGGERS.find(t => t.k === k)).filter(Boolean),
    cap: r.cap || null,
  };
}

/** Cronología de la recaída activa (más reciente primero): cigarros (con su índice y si son estimados) y paquetes comprados. */
export function relapseEvents(state) {
  const r = state.relapse;
  if (!r) return [];
  const left = [...(r.est || [])];
  const out = r.cigs.map((t, idx) => {
    const i = left.indexOf(t);
    const est = i >= 0;
    if (est) left.splice(i, 1);
    return { kind: 'cig', idx, t, est };
  });
  (state.relapseBuys || []).forEach((b, idx) => { if (b.t >= r.start) out.push({ kind: 'pack', idx, t: b.t, price: b.price, size: b.size }); });
  return out.sort((a, b) => b.t - a.t || (a.kind === 'pack' ? -1 : 1));
}

/** Cigarros que probablemente te quedan en el paquete (comprados en esta recaída menos fumados desde la primera compra). */
export function packLeftGuess(state) {
  const r = state.relapse;
  if (!r) return 0;
  const buys = (state.relapseBuys || []).filter(b => b.t >= r.start).sort((a, b) => a.t - b.t);
  if (!buys.length) return 0;
  const bought = buys.reduce((a, b) => a + b.size, 0);
  const smoked = r.cigs.filter(t => t >= buys[0].t).length;
  return Math.max(0, bought - smoked);
}

/**
 * Sprite del personaje en recaída: r0 un momento, r1 unas horas, r2 unos días, r3 semanas;
 * si ya llevas un rato sin fumar, r4 (aguantando) a las 6 h y r5 (levantándose) a las 24 h.
 */
export function relapseSpriteKey(sum) {
  if (sum.sinceLast >= E.DAY) return 'r5';
  if (sum.sinceLast >= 6 * H) return 'r4';
  return { momento: 'r0', horas: 'r1', dias: 'r2', semanas: 'r3' }[sum.stage.id];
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

/* ---------- patrón de la recaída: tanteo, golpe o escalada ---------- */

/**
 * Cómo está yendo el consumo. `start`: tanteo (poco), golpe (fuerte, cerca o por encima de tu hábito) o medio.
 * `trend`: sube / baja / igual (a partir del segundo día). `kind` resume lo más importante a mostrar.
 */
export function relapsePattern(state, now) {
  const r = state.relapse;
  if (!r) return null;
  const base = state.profile ? state.profile.cigsPerDay : 20;
  const since = now - r.start;
  const first = r.cigs.filter(t => t - r.start < E.DAY).length;
  const recent = r.cigs.filter(t => now - t < E.DAY).length;
  const rate = E.relapseRate(state, now);
  const start = first >= Math.max(3, 0.75 * base) ? 'golpe' : first <= Math.max(2, 0.3 * base) ? 'tanteo' : 'medio';
  let trend = null;
  if (since >= 2 * E.DAY) trend = recent >= first * 1.5 && recent - first >= 2 ? 'sube' : recent <= first * 0.6 ? 'baja' : 'igual';
  const kind = trend === 'sube' ? 'escalada' : start === 'golpe' ? 'golpe' : trend === 'baja' ? 'bajando' : start === 'tanteo' ? 'tanteo' : 'estable';
  return { kind, start, trend, first, recent, est: (r.est || []).length, rate, base, vsBase: base ? rate / base : 0, aboveHabit: rate > base };
}

export function patternMessage(pt, cur, cost) {
  const m = x => `${x.toFixed(x < 100 ? 2 : 0)} ${cur}`;
  const rate = pt.rate < 10 ? pt.rate.toFixed(1).replace('.0', '') : Math.round(pt.rate);
  switch (pt.kind) {
    case 'escalada':
      return { icon: '📈', title: 'Tu consumo está subiendo', text: `Pasaste de ${pt.first} cigarros en las primeras 24 h a ${pt.recent} en las últimas 24 h. No es un reproche: es una tendencia, y verla es lo que mejor la frena. A este ritmo (~${rate} al día) se van ${m(cost.month)} al mes.` };
    case 'golpe':
      return { icon: '💥', title: 'Empezaste con toda la fuerza', text: `${pt.first} cigarros en las primeras 24 h${pt.aboveHabit ? ', más que tu hábito de antes' : ''}. Es una reacción frecuente: tras dejarlo, el alivio se siente enorme y eso engancha. Aquí no hay culpa; sí hay una decisión: ¿seguimos así o recortamos hoy?` };
    case 'bajando':
      return { icon: '📉', title: 'Vas bajando', text: `Pasaste de ${pt.first} cigarros en las primeras 24 h a ${pt.recent} en las últimas. Eso es volver a ganar terreno: sigue por ahí hasta llegar a cero.` };
    case 'tanteo':
      return { icon: '🧪', title: 'Empezaste con poco', text: 'Empezar con «solo uno, lo controlo» es lo más habitual. La trampa es la escalada gradual: por eso QuitPal anota cada cigarro y te enseña tu tendencia. Si empieza a subir, lo verás aquí antes de que lo notes en el bolsillo.' };
    default:
      return { icon: '⚖️', title: 'Tu ritmo', text: `Vas a unos ${rate} cigarros al día frente a tus ${pt.base} de antes.` };
  }
}

/* ---------- cartera, metas y proyecciones durante la recaída ---------- */

/** Efecto de la recaída en tu dinero: cartera, compras, ritmo y cuánto se mueven las metas. */
export function relapseWallet(state, now) {
  const p = state.profile, r = state.relapse;
  if (!p || !r) return null;
  const daily = E.dailySaving(p);
  const spent = E.relapseSpent(state);
  const buys = (state.relapseBuys || []).filter(b => b.t >= r.start);
  const buySpent = buys.reduce((a, b) => a + b.price, 0);
  const lostDays = Math.max(0, (now - r.start) / E.DAY);
  const bal = E.balance(state, now);
  const burn = E.relapseBurn(state, now);
  const need = (price, b) => (daily > 0 ? Math.max(0, (price - b) / daily) : Infinity);
  const goals = state.goals.filter(g => !g.boughtAt).map(g => {
    const before = need(g.price, bal + spent + lostDays * daily);
    const after = need(g.price, bal);
    return { goal: g, delayDays: Number.isFinite(after - before) ? after - before : 0, afterDays: after };
  });
  return {
    balance: bal, spent, buys, buyCount: buys.length, buySpent, daily, burn, rate: E.relapseRate(state, now),
    keep: { month: burn * 30, year: burn * 365 },
    back: { month: daily * 30, year: daily * 365 },
    goals, goalDelayMax: Math.max(0, ...goals.map(g => g.delayDays)),
    timeLostMin: E.relapseCigsTotal(state) * E.SMOKE_MIN_PER_CIG,
  };
}

/* ---------- fichas desbloqueables ---------- */
const w = (t, v) => ({ t, v });

/** Condiciones: start_h/start_d (desde que empezó), last_h (desde el último cigarro), cravings, packs, cigs, pattern, prev_days. */
export const RELAPSE_CARDS = [
  { id: 'rc_f1', kind: 'fe', v: 'mi7_8', when: w('now'), title: 'Aunque caí, me levantaré',
    body: 'Miqueas no escribe «nunca caeré»: escribe «me levantaré». La caída forma parte del camino; lo que define la historia es el siguiente paso. Hoy no tienes que resolverlo todo, solo levantarte una vez más.',
    practice: 'Di en voz alta: «Me caí, pero esto no es el final». Después bebe un vaso de agua.' },
  { id: 'rc_m1', kind: 'mente', when: w('now'), title: 'Háblate como a un amigo', ev: 'limitada', src: 'Kelly, Zuroff, Foa y Gilbert, 2010',
    body: 'Tras una recaída, la autocrítica dura suele empujar a fumar más para calmar el malestar. La autocompasión (tratarte con la amabilidad que darías a un amigo) se ha asociado con mejores resultados al intentar reducir el tabaco.',
    practice: 'Escribe una frase como se la dirías a un amigo que acaba de pasar por esto, y léela como si fuera para ti.' },
  { id: 'rc_c1', kind: 'cuerpo', when: w('start_h', 2), title: 'Qué hace un cigarro en tu cuerpo', ev: 'solida', src: 'CDC · efectos del tabaco',
    body: 'En minutos, la nicotina acelera el pulso y sube la presión; el monóxido de carbono ocupa en la sangre el sitio del oxígeno y tarda unas 5 horas en reducirse a la mitad. Cada cigarro vuelve a empezar ese reloj.',
    practice: 'Mira el contador de arriba: cada hora sin fumar es una hora de limpieza.' },
  { id: 'rc_f8', kind: 'fe', v: 'sal103_12', when: w('start_h', 3), title: 'Él conoce nuestra condición',
    body: 'El salmista no dice que Dios se sorprende de que caigas: dice que «conoce nuestra hechura» y «se acuerda de que somos polvo». La compasión va primero; el cambio viene después.',
    practice: 'Hoy cámbiate la pregunta «¿cómo pude?» por «¿qué necesito ahora?».' },
  { id: 'rc_f2', kind: 'fe', v: 'sal145_14', when: w('start_h', 6), title: 'Sostiene a los que caen',
    body: 'Fíjate en el verbo: sostiene a los que caen, no a los que nunca cayeron. Tu recaída no te saca de ese grupo; te pone justo en él.',
    practice: 'Pide ayuda concreta para la próxima hora: una persona, un plan, una pausa de 10 minutos.' },
  { id: 'rc_m2', kind: 'mente', when: w('cravings', 1), title: 'Surfear el antojo', ev: 'prometedora', src: 'Bowen y Marlatt, 2009',
    body: 'Un antojo sube, llega a un pico y baja, como una ola. Observarlo sin pelear ni obedecerlo (notar dónde lo sientes, respirar) ayuda a que pase sin fumar. Ya lo hiciste una vez en esta recaída: eso cuenta.',
    practice: 'En el próximo antojo, ponle nombre («aquí viene la ola») y respira lento hasta que baje.' },
  { id: 'rc_f3', kind: 'fe', v: 'lc15_20', when: w('start_h', 24), title: 'El padre corrió',
    body: 'El hijo no volvió limpio ni con un discurso perfecto: volvió. Y el padre lo vio de lejos y corrió. Volver es un acto, no un mérito que haya que ganar antes.',
    practice: 'Decide cuál es tu «volver» más pequeño posible hoy: un cigarro menos, una pausa, abrir QuitPal.' },
  { id: 'rc_f6', kind: 'fe', v: 'lc22_32', when: w('start_h', 12), title: 'Rogué por ti',
    body: 'Jesús le dice a Pedro, que está a punto de fallarle: «He rogado por ti, que tu fe no falte; y tú, una vez vuelto, confirma a tus hermanos». Fallar no era el final: era el punto desde el que Pedro serviría a otros.',
    practice: 'Piensa en alguien a quien tu vuelta podría ayudar algún día. Hazlo por esa persona también.' },
  { id: 'rc_c2', kind: 'cuerpo', when: w('last_h', 12), title: 'A las 12 horas', ev: 'practica', src: 'Cálculo con vida media del CO ≈ 5 h',
    body: 'Después de 12 horas sin fumar, queda aproximadamente una quinta parte del monóxido de carbono de tu último cigarro y la nicotina casi ha desaparecido. Tu cuerpo ya está en modo reparación otra vez.',
    practice: 'Si ya llevas 12 h, el siguiente escalón son 24: tienes media tarea hecha.' },
  { id: 'rc_f7', kind: 'fe', v: 'sal37_23', when: w('start_d', 2), title: 'Cuando cayere, no quedará postrado',
    body: 'El texto no promete que no caerás; promete que no quedarás postrado, porque otra mano te sostiene. «Postrado» es quedarse en el suelo; «caer» es solo un momento.',
    practice: 'Levántate físicamente: sal a caminar 5 minutos. El cuerpo le enseña a la mente que ya no estás en el suelo.' },
  { id: 'rc_f4', kind: 'fe', v: 'is43_18', when: w('start_d', 3), title: 'Cosa nueva',
    body: '«No os acordéis de las cosas pasadas». No es negar lo que pasó, es no vivir allí. Hay un hoy en blanco y es tuyo.',
    practice: 'Escribe en una línea lo que aprendiste de esta recaída y cierra el cuaderno.' },
  { id: 'rc_f5', kind: 'fe', v: 'sal40_2', when: w('start_d', 7), title: 'Me sacó del pozo',
    body: 'Una semana o más es mucho tiempo en el pozo, y aun así el salmista no dice que salió solo: «me hizo sacar de un lago de miseria». Pedir que te saquen es parte de salir.',
    practice: 'Cuéntaselo hoy a una persona de confianza. Lo que se dice en voz alta pesa menos.' },
  { id: 'rc_a1', kind: 'ayuda', when: w('start_d', 7), title: 'Cuando llevas semanas', ev: 'solida', src: 'Cochrane, revisiones sobre tratamiento del tabaquismo',
    body: 'Si llevas semanas fumando otra vez, no tienes que hacerlo solo con fuerza de voluntad. La medicación para dejar de fumar (parches, chicles, vareniclina, citisina) y el apoyo de un profesional aumentan claramente las probabilidades de conseguirlo.',
    practice: 'Pide cita con tu médico o farmacéutico y cuéntale lo que te pasó la última vez.' },
  { id: 'rc_l1', kind: 'logro', when: w('prev_days', 3), title: 'Tu cuerpo recuerda', ev: 'practica', src: 'QuitPal: tu personaje conserva el 40 % de tu mejor racha',
    body: 'Tu última racha sigue contando: en QuitPal tu personaje conserva una parte de tu mejor racha y tu XP, tus logros y tu récord no se tocan. Volver no es empezar de cero: es empezar con ventaja.',
    practice: 'Mira cuántos hitos alcanzaste en tu última racha y ponte como meta superar el siguiente.' },
  { id: 'rc_d1', kind: 'dinero', v: 'is55_2', when: w('packs', 1), faith: true, title: '¿Por qué gastáis el dinero?',
    body: 'Isaías pregunta lo que a veces cuesta preguntarse: ¿por qué gastar dinero y trabajo en lo que no sacia? Un paquete cuesta lo mismo que cuesta, pero además sale de lo que ya habías ahorrado para tus metas.',
    practice: 'Mira tu cartera y tus metas en la pantalla: la cuenta honesta ayuda más que la culpa.' },
  { id: 'rc_d1b', kind: 'dinero', when: w('packs', 1), faith: false, title: 'Un paquete no es solo su precio',
    body: 'Un paquete cuesta su precio, pero además sale de lo que ya habías ahorrado y retrasa tus metas (cada día fumando es un día sin ahorrar). El primer cigarro es el más barato; el paquete es el que decide el siguiente mes.',
    practice: 'Si no vas a fumar el paquete hoy, decide ahora qué harás con él: dárselo a alguien o tirarlo.' },
  { id: 'rc_d2', kind: 'dinero', v: 'lc14_28', when: w('packs', 2), faith: true, title: 'Calcula los gastos',
    body: '«¿Quién, queriendo edificar una torre, no cuenta primero los gastos?». Tus metas son esa torre. Cada paquete es un ladrillo que no pones y un día que se aleja la fecha.',
    practice: 'Abre la tarjeta de metas y mira la fecha más cercana: ¿qué la acerca o la aleja hoy?' },
  { id: 'rc_d3', kind: 'dinero', v: 'hag1_6', when: w('cigs', 10), faith: true, title: 'Jornal en trapo horadado',
    body: 'Hageo describe a quien trabaja y su dinero «se va a un saco roto». Fumar es un saco con agujeros: entra el esfuerzo, sale en humo y no sacia. «Pensad bien sobre vuestros caminos»: mirar los números es hacer justo eso.',
    practice: 'Calcula lo que cuesta tu ritmo de hoy en un año. Esa cifra es lo que se va por el agujero.' },
  { id: 'rc_d3b', kind: 'dinero', when: w('cigs', 10), faith: false, title: 'La cuenta que no se ve', ev: 'practica',
    body: 'Cada cigarro parece barato; la cuenta se ve al sumar: dinero, tiempo (~10 minutos por cigarro) y vida (estimación de ~11 minutos por cigarro). QuitPal suma todo para que lo veas de un golpe.',
    practice: 'Lee tu balance y elige una cifra que quieras recuperar primero: dinero, tiempo o salud.' },
  { id: 'rc_p1', kind: 'fe', v: 'co1_6_12', when: w('pattern', ['escalada']), faith: true, title: 'No me dejaré dominar',
    body: '«Todo me es lícito, mas no todo conviene; yo no me dejaré dominar de nada». Cuando el consumo sube sin que lo hayas decidido, algo te está dominando. La buena noticia: verlo ya es dejar de estar a ciegas.',
    practice: 'Pon un tope para hoy, más bajo que ayer, y anótalo.' },
  { id: 'rc_p1b', kind: 'mente', when: w('pattern', ['escalada']), faith: false, title: 'Cuando «controlo» empieza a subir', ev: 'practica',
    body: 'Es frecuente empezar con pocos cigarros y subir sin notarlo: cada uno refuerza el hábito y la sensación de control se desinfla. Mirar tu propia tendencia con datos la hace visible, y verla ya la frena.',
    practice: 'Pon un tope para hoy, más bajo que ayer, y anótalo.' },
  { id: 'rc_p2', kind: 'mente', when: w('pattern', ['tanteo']), title: 'El «solo uno»', ev: 'moderada', src: 'Brandon et al., 1990',
    body: 'Un desliz aumenta mucho el riesgo de recaída completa, pero no la hace inevitable: lo que más lo decide es lo que haces en las horas siguientes. «Solo uno» rara vez se queda en uno si no hay un plan.',
    practice: 'Define ahora tu tope de hoy y la hora a la que volverás a mirar tu contador.' },
  { id: 'rc_p3', kind: 'mente', when: w('pattern', ['golpe']), title: 'Empezar fuerte', ev: 'limitada',
    body: 'Tras unos días sin fumar, el primer cigarro da un alivio muy marcado, y ese contraste es potente para el sistema de recompensa. Por eso muchas recaídas empiezan fuertes. No dice nada de tu voluntad: dice cómo funciona la nicotina.',
    practice: 'Pospón el siguiente cigarro 10 minutos con SOS; si pasa, pospón el siguiente otros 10.' },
];

/** Condición de desbloqueo ya cumplida y, si no, un texto de pista (o null si la ficha debe seguir oculta). */
function cardGate(c, sum, state, now) {
  const { t, v } = c.when;
  const sH = sum.sinceStart / H, lH = sum.sinceLast / H;
  const prevDays = sum.prev ? sum.prev.days : 0;
  const hours = n => (n >= 24 ? `${Math.round(n / 24)} ${n / 24 === 1 ? 'día' : 'días'}` : `${n} h`);
  switch (t) {
    case 'now': return { open: true };
    case 'start_h': return { open: sH >= v, hint: `Se abre cuando lleves ${hours(v)} en esta etapa` };
    case 'start_d': return { open: sH >= v * 24, hint: `Se abre cuando lleves ${v} días en esta etapa` };
    case 'last_h': return { open: lH >= v, hint: `Se abre con ${v} h sin fumar` };
    case 'cravings': return { open: sum.cravings >= v, hint: 'Se abre con tu primer antojo vencido (SOS)' };
    case 'packs': return { open: sum.wallet && sum.wallet.buyCount >= v, hint: null };
    case 'cigs': return { open: sum.total >= v, hint: null };
    case 'pattern': return { open: v.includes(sum.pattern.kind), hint: null };
    case 'prev_days': return { open: prevDays >= v, hint: null };
    default: return { open: false, hint: null };
  }
}

/** Fichas visibles ahora: abiertas (con marca de leída) y bloqueadas con pista. Las de fe solo con la fe activada. */
export function relapseCards(state, sum, now, faith) {
  const out = [];
  for (const c of RELAPSE_CARDS) {
    if (c.faith === true && !faith) continue;
    if (c.faith === false && faith) continue;
    if (c.kind === 'fe' && !faith) continue;
    const g = cardGate(c, sum, state, now);
    if (!g.open && !g.hint) continue;
    out.push({ card: c, open: g.open, hint: g.hint, read: !!(state.relapseRead || {})[c.id] });
  }
  return out;
}
