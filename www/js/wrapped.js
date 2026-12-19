// "Wrapped" del botón SOS: un repaso de lo que llevas conseguido y de lo que viene, para el momento del antojo.
// Funciones puras: reciben el estado y devuelven datos (sin tocar el DOM).
import * as E from './engine.js';
import { ACHIEVEMENTS, DOMAINS } from './data.js';
import { MENTE, FE, EXTRA } from './reflections.js';
import { VERSES } from './verses.js';
import { reached, upcoming, AREAS } from './health.js';
import { identityOfDay } from './identity.js';
import { walletLog } from './wallet.js';

const plural = (n, a, b) => (n === 1 ? a : b);
const fmtMoney = (n, cur) => `${n.toFixed(n < 100 ? 2 : 0)} ${cur}`;

/* ---------- frases ---------- */
// [etiqueta, texto]. Las etiquetas (any, time, crav, money, ach, future, refl, body) permiten elegir una afín a cada pantalla.
const STATIC = [
  // pensamiento y antojo
  ['any', 'Si lo dejas pasar ahora, solo habrá sido un pensamiento.'],
  ['any', 'El antojo no te da una orden: te hace una pregunta. Y la respuesta ya la sabes.'],
  ['crav', 'Esto dura 3–5 minutos. Tú ya has aguantado mucho más que eso.'],
  ['any', 'No tienes que ganar toda la vida. Solo estos diez minutos.'],
  ['any', '¿Apuestas diez minutos? Si cuando suene el cronómetro aún quieres, lo hablamos. Casi nunca llega a pasar.'],
  ['any', 'No es una prueba de fuerza: es una ola. Sube, llega al máximo y baja.'],
  ['any', 'Tu mente negocia porque sabe que estás ganando.'],
  ['any', 'Un cigarro no resuelve lo que sientes: solo lo aplaza media hora.'],
  ['any', 'Respira primero. Decide después. Casi siempre la decisión cambia.'],
  ['any', 'El «solo uno» no existe: es el mismo cebo de siempre con otro disfraz.'],
  ['any', 'Pensar en fumar no es fumar. Puedes tener el pensamiento y no seguirlo.'],
  ['any', 'Las ganas son un visitante: llegan, hacen ruido y se van. No tienes que invitarlas a quedarse.'],
  ['any', 'Este antojo no es una señal de que fallas: es tu cerebro reajustándose.'],
  ['any', 'No hace falta que dejes de querer. Basta con que no lo hagas durante diez minutos.'],
  ['any', 'Ponle nombre: «esto es un antojo». Nombrarlo le quita la mitad de la fuerza.'],
  ['crav', 'Cada antojo que pasa sin cigarro debilita el cable del hábito.'],
  ['any', 'No pasa nada por sentirlo. Lo que cuenta es lo que haces con ello.'],
  ['any', 'El cigarro prometía calma, pero lo que alivia es dejar de sentir la falta. Puedes llegar a esa calma sin él.'],
  ['any', 'Aguantar tres minutos más no cambia nada… salvo todo.'],
  ['any', 'Lo que sientes ahora lo has sentido antes y lo has superado.'],
  // retos
  ['any', 'Te reto a esperar a que termine la canción que más te guste.'],
  ['any', 'Reto de un minuto: bebe un vaso de agua despacio y vuelve a decidir.'],
  ['any', 'Reto: sal a la puerta, respira hondo tres veces y mira al cielo. Después, decide.'],
  ['any', 'Escribe a alguien «estoy teniendo un antojo». No hace falta que responda: ya has cambiado el rumbo.'],
  ['body', 'Reto: veinte sentadillas o un tramo de escaleras. El antojo baja mientras te mueves.'],
  ['any', '¿Eres capaz de aguantar cinco minutos más que el antojo? Siempre gana quien espera.'],
  ['any', 'Mastica algo crujiente o chicle: tu boca también tiene memoria, dale otra tarea.'],
  ['any', 'Dile al antojo: «te escucho, pero hoy no». Y sigue con lo que ibas a hacer.'],
  ['body', 'Reto: lávate la cara o las manos con agua fría. Nuevo contexto, nueva decisión.'],
  ['any', 'Cambia de habitación. El antojo depende mucho del lugar donde estás.'],
  ['any', 'Cuenta hacia atrás desde 100 de siete en siete. Tu mente no puede hacer dos cosas a la vez.'],
  ['any', 'Nombra cinco cosas que ves, cuatro que oyes y tres que sientes. Vuelves al presente.'],
  ['any', 'Ponte una canción que te levante el ánimo y no la pares hasta el final.'],
  ['any', 'Haz una cosa pequeña ahora: levántate, estírate, abre una ventana.'],
  ['any', 'Recoge algo de la casa durante cinco minutos. Mover las manos reordena la cabeza.'],
  ['money', 'Ve a ver cuánto dinero llevas ahorrado. Ese número no miente.'],
  ['any', 'No tienes que hacerlo solo: llama a alguien ahora mismo.'],
  ['any', 'Pedir ayuda en un antojo es de las decisiones más inteligentes que existen.'],
  // perspectiva y futuro
  ['future', 'Dentro de una semana te alegrarás de lo que decidas ahora.'],
  ['future', 'Tu yo de dentro de una semana te está mirando. ¿Qué decisión querrá que tomes?'],
  ['future', 'Dentro de un año no recordarás este antojo; sí recordarás si lo superaste.'],
  ['future', 'Piensa en la primera persona a quien le contarás que superaste este momento.'],
  ['future', 'Si hoy lo superas, mañana será un poco más fácil. Así funciona.'],
  ['future', 'Un día más sin fumar es un día menos de ganas futuras.'],
  ['future', 'Hay un tú que respira mejor esperándote al otro lado de este antojo.'],
  ['any', 'Cuando pase, vas a querer haber sido quien esperó.'],
  ['any', 'Lo difícil no es no fumar toda la vida: es no fumar ahora. Y ahora es solo esto.'],
  ['any', 'Cada vez que no cedes, tu cerebro aprende que puede vivir sin ello.'],
  ['any', 'Después de este momento tendrás una victoria más. Ninguna otra cosa te la da tan rápido.'],
  ['any', 'Este momento es un antojo que ya empezó a bajar.'],
  // identidad y ánimo
  ['any', 'Eres alguien que no fuma. Esto es solo ruido de fondo.'],
  ['any', 'Una persona que no fuma no está «aguantando»: simplemente no fuma.'],
  ['any', 'Cada «no» es un voto a favor de quién quieres ser.'],
  ['any', 'No eres tu hábito. Eres quien decide qué hacer con él.'],
  ['any', 'Quien fumaba aquí necesitaba el cigarro. Quien está aquí hoy ya no.'],
  ['any', 'Eres más fuerte que un pensamiento de tres minutos.'],
  ['any', 'Sentir ganas no es debilidad. Es biología. Tu fuerza es lo que haces después.'],
  ['any', 'Si hoy cuesta, igual cuenta. Los días difíciles también suman.'],
  ['any', 'Sé amable contigo: estás haciendo algo difícil y lo estás haciendo.'],
  ['any', 'Estás haciendo lo que mucha gente no se atreve a intentar.'],
  ['any', 'No necesitas ser perfecto: necesitas ser constante.'],
  ['any', 'Cada decisión empieza de cero. Esta puede ser la buena.'],
  ['any', 'La libertad no es no tener ganas: es poder elegir cuando las tienes.'],
  ['any', 'Llegar hasta aquí no fue casualidad. Fue una decisión repetida.'],
  ['any', 'No estás renunciando a nada: estás ganando respiración, tiempo y tranquilidad.'],
  // cuerpo
  ['body', 'Mientras lees esto, tu cuerpo sigue reparándose. No lo interrumpas.'],
  ['body', 'Tus pulmones llevan tiempo limpiándose. Cada día sin humo es un día más de reparación.'],
  ['body', 'El oxígeno que ganaste ya está haciendo su trabajo. No lo cambies por humo.'],
  ['body', 'Respira hondo: ¿notas cuánto aire cabe ahora? Eso es lo que estás protegiendo.'],
  ['body', 'Tu corazón trabaja menos desde que no fumas. Déjalo descansar.'],
  // dinero
  ['money', 'Cada cigarro que no compras es dinero que vuelve a ti.'],
  ['money', 'Piensa en lo que te vas a regalar con lo que ahorras.'],
  // humor suave
  ['any', 'Tu «yo» fumador acaba de enviar un mensaje. Tienes permiso para dejarlo en visto.'],
  ['any', 'Spoiler: el antojo termina antes de que termine tu bebida.'],
  ['any', 'El antojo tiene mal timing, como siempre. Dile que vuelva luego.'],
  ['any', 'Tu cerebro: «¿y si uno?». Tú: «¿y si no?».'],
  ['any', 'Los antojos son como las notificaciones: suenan, pero no tienes que abrirlas.'],
];

const FAITH_KEYS = ['fil4_13', 'co1_10_13', 'is41_10', 'stg4_7', 'mt26_41', 'lm3_22', 'sal46_1', 'fil4_6', 'sal103_12', 'co2_12_9'];

/**
 * Todas las frases disponibles ahora: fijas + plantillas con tus datos (solo existen si hay datos que las sostengan:
 * no dice «esta semana» si no hubo antojos esta semana). Devuelve [{ id, tag, text }].
 */
export function sosPhrases(s, now) {
  const p = s.profile;
  const el = E.elapsedMs(s, now), life = E.lifetimeMs(s, now);
  const d = Math.floor(el / E.DAY), hours = Math.floor(el / 3600000);
  const nTotal = s.cravings.length;
  const nWeek = s.cravings.filter(c => c.t > now - 7 * E.DAY).length;
  const cigs = p ? Math.floor(E.cigsAvoided(life, p)) : 0;
  const cur = p ? p.currency : '€';
  const money = p ? E.savedMoney(s, now) : 0;
  const year = p ? E.dailySaving(p) * 365 : 0;
  const best = s.attempts.reduce((a, t) => Math.max(a, t.ms), 0);
  const nextM = E.milestoneState(s, now).next;
  const earned = ACHIEVEMENTS.filter(a => s.earned[a.id]).length;
  const rs = E.reflectionStats(s, now);
  const nextCrav = ACHIEVEMENTS.filter(a => /^c\d+$/.test(a.id)).map(a => ({ a, n: +a.id.slice(1) })).find(x => x.n > nTotal);

  const out = STATIC.map(([tag, text], i) => ({ id: `s${i}`, tag, text }));
  const add = (id, tag, text) => out.push({ id, tag, text });

  if (d >= 1) add('t_far', 'time', `Habiendo llegado tan lejos (${d} ${plural(d, 'día', 'días')}), continuar es más fácil que retroceder.`);
  if (hours >= 1) add('t_clock', 'time', `Un cigarro reiniciaría el reloj: ${hours} ${plural(hours, 'hora', 'horas')} de trabajo de tu cuerpo por cinco minutos de humo.`);
  if (best > el && d >= 1) add('t_best', 'time', `Ya aguantaste ${E.formatDuration(best, true)} una vez. Hoy puedes superarlo.`);
  if (d >= 3 && p && p.years >= 1) add('t_years', 'time', `Llevas ${p.years} ${plural(p.years, 'año', 'años')} fumando y ${d} ${plural(d, 'día', 'días')} libre. Este momento decide a cuál de los dos te pareces.`);
  if (d >= 7) add('t_week', 'time', `${Math.floor(d / 7)} ${plural(Math.floor(d / 7), 'semana', 'semanas')} de trabajo. ¿De verdad quieres reiniciarlas por un cigarro?`);

  if (nWeek >= 1) add('c_week', 'crav', `Has hecho esto ya ${nWeek} ${plural(nWeek, 'vez', 'veces')} esta semana. Y siempre ha pasado.`);
  if (nTotal >= 3) add('c_total', 'crav', `Ya has vencido este mismo antojo ${nTotal} veces. Este es uno más.`);
  if (nTotal === 0) add('c_first', 'crav', 'Vencer el primer antojo es el más importante. Hoy puede ser el primero.');
  if (nextCrav && nTotal >= 1) { const k = nextCrav.n - nTotal; add('c_next', 'crav', `Te ${plural(k, 'falta', 'faltan')} ${k} ${plural(k, 'antojo', 'antojos')} para «${nextCrav.a.title}».`); }
  if (s.attempts.length >= 1) add('c_slips', 'crav', `Has vuelto a empezar ${s.attempts.length} ${plural(s.attempts.length, 'vez', 'veces')} y aquí sigues. Levantarse también es fuerza.`);

  if (cigs >= 5) add('m_cigs', 'money', `Llevas ${cigs.toLocaleString('es-ES')} cigarrillos que no han existido. Este sería el primero de vuelta.`);
  if (money >= 5) add('m_money', 'money', `Ya has ahorrado ${fmtMoney(money, cur)}. Un año así son ${fmtMoney(year, cur)}.`);

  if (earned >= 1) add('a_earned', 'ach', `Tienes ${earned} ${plural(earned, 'logro', 'logros')} ganados. Este momento puede sumar otro.`);
  if (p) {
    const T = E.timeStats(s, now);
    if (T.freedMin >= 30) add('x_time', 'time', `Cada cigarro se llevaba unos ${E.SMOKE_MIN_PER_CIG} minutos. Ya has recuperado ${E.formatLife(T.freedMin)}: no se los devuelvas.`);
    if (T.investMin >= 30) add('x_invest', 'time', `Ya has invertido ${E.formatLife(T.investMin)} de tu tiempo recuperado en cosas buenas para ti. Un cigarro no cabe ahí.`);
  }
  if (el >= 2 * 3600000) { const rc = reached(el)[0]; if (rc) add('x_body', 'body', `Tu cuerpo ya hizo esto: ${rc.title.toLowerCase()}. No lo pares ahora.`); }
  if (nextM) add('f_next', 'future', `Estás a ${E.formatDuration(nextM.min * 60000 - el, true)} de «${nextM.title}».`);
  if (rs.reflRead >= 3) add('r_read', 'refl', `Has leído ${rs.reflRead} reflexiones: ya sabes lo que te dirías a ti mismo ahora.`);
  if (s.reasons.length) add('r_reason', 'any', `Recuerda por qué empezaste: «${s.reasons[(d + nTotal) % s.reasons.length]}».`);

  if (s.showFaith) {
    FAITH_KEYS.forEach(k => { const v = VERSES[k]; if (v) add(`v_${k}`, 'refl', `«${v.text}» — ${v.ref}`); });
  }
  return out;
}

/**
 * Mazo de frases sin repetición: recuerda las ya mostradas (s.sosSeen) y no repite ninguna hasta agotarlas todas.
 * Al agotarse, reinicia pero sin repetir las últimas 10. `draw(tag)` prefiere frases de esa etiqueta.
 */
export function phraseDeck(s, now, rng = Math.random) {
  const pool = sosPhrases(s, now);
  let seen = new Set(s.sosSeen || []);
  const draw = tag => {
    let free = pool.filter(x => !seen.has(x.id));
    if (!free.length) { seen = new Set([...seen].slice(-10)); free = pool.filter(x => !seen.has(x.id)); }
    const pref = tag ? free.filter(x => x.tag === tag) : [];
    const from = pref.length ? pref : free;
    const pick = from[Math.floor(rng() * from.length)];
    seen.add(pick.id);
    return pick.text;
  };
  return { draw, ids: () => [...seen].slice(-400), size: pool.length };
}

/* ---------- pantallas ---------- */
export function wrappedSlides(s, now, deck = phraseDeck(s, now)) {
  const p = s.profile;
  const el = E.elapsedMs(s, now), days = el / E.DAY;
  const life = E.lifetimeMs(s, now);
  const lv = E.levelFromXp(E.totalXp(s, now));
  const cur = p ? p.currency : '€';
  const slides = [];

  slides.push({ id: 'frase', theme: 'ink', kicker: 'Antes de nada', quote: deck.draw('any') });

  const d = Math.floor(days);
  const hours = Math.floor(el / 3600000);
  const best = s.attempts.reduce((a, t) => Math.max(a, t.ms), 0);
  slides.push({
    id: 'tiempo', theme: 'lime', kicker: 'Tu tiempo libre',
    big: d >= 1 ? String(d) : String(hours),
    unit: d >= 1 ? plural(d, 'día sin fumar', 'días sin fumar') : plural(hours, 'hora sin fumar', 'horas sin fumar'),
    text: d >= 1 ? `Son ${hours.toLocaleString('es-ES')} horas seguidas.${best > el ? ` Tu mejor racha fue de ${E.formatDuration(best, true)}: vas a por ella.` : ''}`
      : 'Cada hora cuenta: tu cuerpo ya está eliminando la nicotina. Esto que sientes se va a ir.',
    phrase: deck.draw('time'),
  });

  const cigs = Math.floor(E.cigsAvoided(life, p));
  const money = E.savedMoney(s, now);
  slides.push({
    id: 'ahorro', theme: 'yellow', kicker: 'Lo que ya no pasó',
    big: cigs.toLocaleString('es-ES'), unit: plural(cigs, 'cigarrillo evitado', 'cigarrillos evitados'),
    items: [['💸', fmtMoney(money, cur), 'ahorrados'], ['❤️', E.formatLife(E.lifeRegainedMin(life, p)), 'de vida recuperada (est.)']],
    text: 'Cada cigarro que no fumas es dinero y tiempo que vuelven a ti.',
    phrase: deck.draw('money'),
  });

  const T = E.timeStats(s, now);
  if (p && T.freedMin >= 10) {
    const gone = T.pastMin > 0 ? ' Fumar se llevó ' + E.formatLife(T.pastMin) + ' en tus años de tabaco: vas ' + Math.min(100, Math.round(T.freedMin / T.pastMin * 100)) + ' % a recuperarlo.' : '';
    slides.push({
      id: 'tiempo2', theme: 'blue', kicker: 'Tu tiempo recuperado',
      big: E.formatLife(T.freedMin), unit: 'que ya no se van en humo',
      items: [['🚬', `~${E.SMOKE_MIN_PER_CIG} min`, 'por cada cigarrillo'], ['🌱', E.formatLife(T.investMin), T.investMin ? 'ya reinvertidas' : 'por reinvertir']],
      text: 'Ese tiempo es tuyo.' + gone,
      phrase: deck.draw('time'),
    });
  }

  const wl = walletLog(s);
  if (wl.length) {
    const money = wl.reduce((a, x) => a + (x.money || 0), 0), mins = wl.reduce((a, x) => a + (x.min || 0), 0);
    slides.push({
      id: 'cartera', theme: 'yellow', kicker: 'Lo que te has dado', big: wl.length, unit: plural(wl.length, 'cosa buena que ya es tuya', 'cosas buenas que ya son tuyas'),
      items: wl.slice(0, 4).map(x => [x.icon, x.title, x.kind === 'time' ? E.formatLife(x.min) : fmtMoney(x.money, cur)]),
      text: 'Con ' + [money > 0 ? fmtMoney(money, cur) : '', mins > 0 ? E.formatLife(mins) : ''].filter(Boolean).join(' y ') + ' que antes se iban en humo. Esto es lo que tienes a cambio.',
      phrase: deck.draw('any'),
    });
  }

  const rl = reached(el).filter(h => !h.quiet), bodyDone = rl.slice(0, 3), bodyNext = upcoming(el);
  if (bodyDone.length) {
    slides.push({
      id: 'salud', theme: 'cream', kicker: 'Lo que tu cuerpo ya ha hecho',
      big: String(rl.length), unit: plural(rl.length, 'cambio en tu cuerpo', 'cambios en tu cuerpo'),
      items: [...bodyDone.map(h => [h.icon, h.title, AREAS[h.area].label.toLowerCase()]), ...(bodyNext ? [[bodyNext.icon, bodyNext.title, `en ${E.formatDuration(bodyNext.min * 60000 - el, true)}`]] : [])].slice(0, 4),
      text: 'Fumar reiniciaría ese trabajo. Tu cuerpo lleva tiempo reparándose.',
      phrase: deck.draw('body'),
    });
  }

  if (s.attempts.length && s.quitAt && p) {
    const im = identityOfDay(E.identityContext(s, now), s.showFaith, Math.floor(now / E.DAY));
    slides.push({ id: 'identidad', theme: 'ink', kicker: 'Quién eres ahora', quote: im.text });
  }

  const earned = ACHIEVEMENTS.filter(a => s.earned[a.id]).sort((a, b) => s.earned[b.id] - s.earned[a.id]);
  slides.push({
    id: 'logros', theme: 'pink', kicker: 'Tus logros',
    big: `${earned.length}`, unit: `de ${ACHIEVEMENTS.length} logros`,
    items: earned.slice(0, 3).map(a => [a.icon, a.title, `+${a.xp} XP`]),
    text: earned.length ? `Nivel ${lv.level} · ${lv.name}. Nada de esto se pierde, pase lo que pase hoy.` : 'Tu primer logro está a un antojo vencido de distancia.',
    phrase: deck.draw('ach'),
  });

  const mst = E.moodStats(s, now);
  if (mst.calm >= 1) {
    slides.push({
      id: 'estres', theme: 'lime', kicker: 'Estrés sin humo', big: String(mst.calm), unit: plural(mst.calm, 'momento de estrés alto superado sin fumar', 'momentos de estrés alto superados sin fumar'),
      text: 'Es el mismo tipo de estrés que antes pedía un cigarro. Lo has atravesado y sigues aquí: la mayoría de la gente lo maneja así cada día, y tú también puedes.',
      phrase: deck.draw('crav'),
    });
  }

  const nCr = s.cravings.length;
  const minutes = Math.round(s.cravings.reduce((a, c) => a + (c.sec || 0), 0) / 60);
  slides.push({
    id: 'antojos', theme: 'blue', kicker: 'Antojos vencidos',
    big: String(nCr), unit: plural(nCr, 'antojo superado', 'antojos superados'),
    items: nCr ? [['⏱️', `${minutes} min`, 'aguantando con calma'], ['🌬️', String(s.breaths), 'rondas de respiración']] : [],
    text: nCr ? 'Todos pasaron. Este también pasa: lo has hecho ya muchas veces.' : 'Un antojo dura 3–5 minutos. Vencer el primero es el más importante.',
    phrase: deck.draw('crav'),
  });

  const rs = E.reflectionStats(s, now);
  const learned = new Set(Object.values(s.reflections).filter(r => r.kind === 'mente').map(r => r.id)).size;
  slides.push({
    id: 'fortaleza', theme: 'olive', kicker: 'Tu fortaleza',
    big: String(rs.reflRead), unit: plural(rs.reflRead, 'reflexión leída', 'reflexiones leídas'),
    items: [['🧠', `${learned}/${MENTE.length}`, 'técnicas de mente'], ...(s.showFaith ? [['✝️', `${rs.reflFe}/${FE.length}`, 'pasajes meditados']] : []), ['🔥', String(rs.reflStreak), plural(rs.reflStreak, 'día seguido', 'días seguidos')]],
    text: 'Cada reflexión es una piedra más en tu muro.',
    phrase: deck.draw('refl'),
  });

  const dom = E.domainScores(s, now);
  const top = DOMAINS.map(x => ({ ...x, v: dom[x.id] })).sort((a, b) => b.v - a.v)[0];
  slides.push({
    id: 'cuerpo', theme: 'cream', kicker: 'Tu personaje',
    big: `${Math.round(top.v * 100)}%`, unit: `en ${top.label.toLowerCase()}`,
    items: DOMAINS.slice().sort((a, b) => dom[b.id] - dom[a.id]).slice(0, 3).map(x => [x.icon, x.label, `${Math.round(dom[x.id] * 100)}%`]),
    text: `Etapa: ${E.stageFor(days).name}. Sigue evolucionando cada día que pasa.`,
    phrase: deck.draw('body'),
  });

  const daily = E.dailySaving(p);
  const bal = E.balance(s, now);
  const nextM = E.milestoneState(s, now).next;
  const plan = E.goalPlan(s, now);
  const first = plan[0];
  const items = [['💰', fmtMoney(bal + daily * 365, cur), 'dentro de un año'], ['⏳', E.formatLife(E.lifeRegainedMin(life + 365 * E.DAY, p)), 'de vida recuperada en un año']];
  if (nextM) items.unshift([nextM.icon, nextM.title, `en ${E.formatDuration(nextM.min * 60000 - el, true)}`]);
  if (first && first.own) items.push([first.goal.icon || '🎯', first.goal.name, `lo tendrás el ${new Date(first.own).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`]);
  slides.push({ id: 'futuro', theme: 'ink', kicker: 'Lo que viene', big: nextM ? nextM.icon : '🌅', unit: nextM ? 'tu próximo hito' : 'sigue así', items: items.slice(0, 4), phrase: deck.draw('future'), text: '' });

  if (s.reasons.length) slides.push({ id: 'razones', theme: 'lime', kicker: 'Tus razones', big: '💚', unit: 'lo escribiste tú', items: s.reasons.slice(0, 3).map(r => ['·', r, '']), text: '' });

  slides.push({ id: 'respira', theme: 'ink', kicker: 'Ahora, respira', tools: true, quote: deck.draw('any'), nextPhrase: () => deck.draw('any') });
  return slides;
}

/* ---------- lecturas del SOS ---------- */
const cut = (txt, max = 560) => {
  if (txt.length <= max) return txt;
  const part = txt.slice(0, max), i = Math.max(part.lastIndexOf('. '), part.lastIndexOf('; '));
  return (i > 200 ? part.slice(0, i + 1) : part.replace(/\s+\S*$/, '') + '…');
};

/**
 * Lecturas para los minutos del antojo: una de mente (técnica), una de cuerpo o de relato real y, con la fe activada,
 * un pasaje; sin ella, otra de mente. Cada una sale del mazo `s.sosRead` y no se repite hasta agotarlo, así que cada
 * día y cada vez que abres SOS es distinta. El contenido se abre con los días sin fumar (`elMs`).
 * Devuelve { slides, ids }.
 */
export function sosReadings(s, now, rng = Math.random, elMs = E.elapsedMs(s, now)) {
  const day = elMs / E.DAY, seen = new Set(s.sosRead || []);
  const upto = (arr, k) => arr.slice(0, Math.max(10, Math.ceil(k)));
  const salud = EXTRA.filter(x => x.kind === 'salud' && x.min * 60000 <= elMs);
  const pools = {
    mente: upto(MENTE, 12 + day * 0.7),
    fe: upto(FE, 14 + day * 0.9),
    salud: salud.length ? salud : EXTRA.filter(x => x.kind === 'salud').slice(0, 3),
    voz: EXTRA.filter(x => x.kind === 'voz'),
  };
  const draw = k => {
    const pool = pools[k];
    let free = pool.filter(x => !seen.has(x.id));
    if (!free.length) { pool.forEach(x => seen.delete(x.id)); free = pool; }
    const it = free[Math.floor(rng() * free.length)];
    seen.add(it.id);
    return it;
  };
  const META = {
    mente: ['cream', '🧠 Para tu mente'], salud: ['blue', '🫁 Lo que pasa en tu cuerpo'],
    voz: ['yellow', '🗣️ Una historia real'], fe: ['olive', '✝️ Una palabra para hoy'],
  };
  const make = k => {
    const it = draw(k), v = k === 'fe' && it.v ? VERSES[it.v] : null;
    return { id: 'lee_' + it.id, theme: META[k][0], kicker: META[k][1],
      read: { title: it.title, body: cut(it.body, v ? 420 : 560), verse: v ? { text: v.text, ref: v.ref } : null, practice: it.practice || '', src: it.src || '' } };
  };
  const second = rng() < 0.5 ? 'salud' : 'voz';
  const slides = [make('mente'), make(second), make(s.showFaith ? 'fe' : (second === 'salud' ? 'voz' : 'salud'))];
  return { slides, ids: [...seen].slice(-300) };
}

/** Reparte las lecturas entre las pantallas, dejando la de respirar al final. */
export function withReadings(slides, readings) {
  const last = slides[slides.length - 1], body = slides.slice(0, -1), out = [];
  const step = Math.max(2, Math.floor(body.length / (readings.length + 1)));
  let r = 0;
  body.forEach((sl, i) => { out.push(sl); if ((i + 1) % step === 0 && r < readings.length) out.push(readings[r++]); });
  while (r < readings.length) out.push(readings[r++]);
  out.push(last);
  return out;
}
