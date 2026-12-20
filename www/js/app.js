import { MILESTONES, ACHIEVEMENTS, TIPS, DISTRACTIONS, MOODS, STRESS_LEVELS, URGE_LEVELS, MOOD_SOURCES, MOOD_PARTS, SLIP_MESSAGES, SLIP_TRIGGERS, EVAL_METRICS, DOMAINS, INVEST_CATS } from './data.js';
import { AREAS, HEALTH, reached, upcoming } from './health.js';
import { identityOfDay } from './identity.js';
import * as E from './engine.js';
import * as S from './store.js';
import { cravingChart, moodChart, ring, evalChart, projectionChart, progressRing } from './visuals.js';
import { demoState, DEMO_DAYS } from './demo.js';
import { wrappedSlides, phraseDeck, sosReadings, withReadings } from './wrapped.js';
import { mountAvatar, mountSprite, stageName } from './avatar.js';
import { fxState } from './avatar-fx.js';
import { TREATS, TREAT_ICONS, walletLog } from './wallet.js';
import { isNative, loadBuild, askNotifPermission, scheduleNotifications, onNotificationTap, checkUpdate } from './native.js';
import { FE, MENTE, EVIDENCE, EXTRA_BY_ID, slotsForDate, upcomingSlots } from './reflections.js';
import { VERSES } from './verses.js';
import { packLeftGuess, relapseEvents, relapseSummary, relapseSpriteKey, relapseMessages, relapseDeck, relapseSosSlides, RELAPSE_NUDGES, patternMessage, relapseCards } from './relapse.js';
const VERSES_BY_KEY = k => VERSES[k];

const $app = document.getElementById('app');
const $ov = document.getElementById('overlay');
const $toasts = document.getElementById('toasts');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const money = n => `${n.toFixed(n < 100 ? 2 : 0)} ${S.get().profile ? S.get().profile.currency : '€'}`;
const num = n => Math.floor(n).toLocaleString('es-ES');

let tab = 'hoy';
let buildInfo = { build: 0, repo: '' };
let updateInfo = null;
let celebrationQueue = [];
let sosSession = null;
let projDays = 365;
let invMin = 30;
const findRefl = id => FE.find(x => x.id === id) || MENTE.find(x => x.id === id) || EXTRA_BY_ID[id];
let retro = { k: 'y1', from: '', to: '' };
const GOAL_ICONS = ['🎯', '📱', '🎧', '👟', '✈️', '🎮', '🍽️', '👕', '💻', '🎁'];
const fdate = ts => new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
const fin = (ts, now) => E.formatDuration(Math.max(0, ts - now), true);

/* ---------- utilidades de UI ---------- */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $toasts.appendChild(el);
  setTimeout(() => el.remove(), 3700);
}

function confetti() {
  const em = ['🎉', '✨', '🌟', '💚', '🫁', '🔥'];
  for (let i = 0; i < 28; i++) {
    const c = document.createElement('div');
    c.className = 'conf';
    c.textContent = em[i % em.length];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDuration = 2 + Math.random() * 2 + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4800);
  }
}

function vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch { /* sin vibración */ } }

function openOverlay(html) { $ov.innerHTML = `<div class="sheet">${html}</div>`; $ov.classList.remove('hidden'); $ov.scrollTop = 0; }
function closeOverlay() { $ov.classList.add('hidden'); $ov.innerHTML = ''; }

function toLocalInput(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

/* ---------- reflexiones y notificaciones ---------- */
const hhmm = ts => new Date(ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
const KIND = { fe: ['✝️', 'Reflexión de fe'], mente: ['🧠', 'Reflexión de mente'], salud: ['🩺', 'Tu cuerpo'], voz: ['🗣️', 'Voces de quienes lo dejaron'] };
const kindIcon = k => (KIND[k] || KIND.mente)[0];

function todaySlots() {
  const s = S.get(), now = Date.now();
  if (!s.quitAt) return [];
  let list = slotsForDate(new Date(now), s.quitAt, s.showFaith, s.attempts);
  if (!list.length) list = upcomingSlots(now, 2, s.quitAt, s.showFaith, s.attempts).slice(0, 1);
  return list;
}

function firstSentence(t, max = 110) {
  const m = /^[^.!?]*[.!?]/.exec(t);
  const x = m ? m[0] : t;
  return x.length > max ? x.slice(0, max - 1) + '…' : x;
}

async function rescheduleAll() {
  if (!isNative() || S.isDemo()) return;
  const s = S.get(), list = [];
  if (s.quitAt && s.profile) {
    const now = Date.now();
    MILESTONES.forEach((m, i) => {
      const at = s.quitAt + m.min * 60000;
      if (at > now + 5000 && at < now + 400 * 86400000) list.push({ id: 1000 + i, at, title: `${m.icon} ${m.title}`, body: m.text });
    });
    HEALTH.forEach((h, i) => {
      const at = s.quitAt + h.min * 60000;
      if (!h.quiet && at > now + 5000 && at < now + 400 * 86400000) list.push({ id: 3000 + i, at, title: `🩺 Nueva ficha: ${h.title}`, body: firstSentence(h.body, 110), extra: { health: h.id } });
    });
    upcomingSlots(now, 7, s.quitAt, s.showFaith, s.attempts).forEach((sl, i) => {
      if (s.reflections[sl.key]) return;
      list.push({ id: 5000 + i, at: sl.at, title: `${kindIcon(sl.kind)} ${sl.title}`, body: sl.verse ? `${sl.verse.ref}: ${firstSentence(sl.body, 90)}` : firstSentence(sl.body), extra: { refl: sl.key } });
    });
  }
  if (!s.quitAt && s.relapse && s.profile) {
    const now = Date.now(), r = s.relapse;
    MILESTONES.forEach((m, i) => {
      const at = r.lastAt + m.min * 60000;
      if (m.min <= 2880 && at > now + 5000) list.push({ id: 1000 + i, at, title: `${m.icon} ${m.title}`, body: `Desde tu último cigarro. ${m.text}` });
    });
    for (let d = 1; d <= 7; d++) {
      const at = new Date(now); at.setDate(at.getDate() + d); at.setHours(10, 30, 0, 0);
      list.push({ id: 7000 + d, at: at.getTime(), title: '🌱 QuitPal sigue contigo', body: RELAPSE_NUDGES[(d - 1) % RELAPSE_NUDGES.length] });
    }
  }
  const sig = JSON.stringify(list.map(n => [n.id, n.at, n.title, n.body]));
  if (sig === lastSchedSig) return;
  lastSchedSig = sig;
  await scheduleNotifications(list);
}
let lastSchedSig = null;

function findSlotByKey(key) {
  const s = S.get();
  if (!s.quitAt) return null;
  const [d, slot] = key.split('#');
  const [y, m, dd] = d.split('-').map(Number);
  return slotsForDate(new Date(y, m - 1, dd), s.quitAt, s.showFaith, s.attempts).find(x => x.key === key) || null;
}

function openReflection(sl) {
  const s = S.get(), now = Date.now();
  const read = sl.key && s.reflections[sl.key];
  const locked = sl.key && !read && sl.at > now;
  const kindLabel = `${kindIcon(sl.kind)} ${(KIND[sl.kind] || KIND.mente)[1]}`;
  openOverlay(`<div class="sos-top"><b style="font-size:18px">${kindLabel}</b><button class="btn small ghost" id="rf-close">Cerrar</button></div>
    <div class="card" style="margin-top:12px">
      <h3 style="font-size:22px">${esc(sl.title)}</h3>
      ${sl.verse ? `<blockquote class="verse">${esc(sl.verse.text)}<cite>${esc(sl.verse.ref)} · Reina-Valera 1909</cite></blockquote>` : ''}
      <p>${esc(sl.body)}</p>
      ${sl.why ? `<div class="why"><b>⚙️ Qué pasa por dentro</b><br>${esc(sl.why)}</div>` : ''}
      <div class="practice"><b>Para hoy</b><br>${esc(sl.practice)}</div>
      ${sl.ev ? `<p class="muted small" style="margin-top:12px"><span class="tag">${esc(EVIDENCE[sl.ev])}</span>${sl.src ? ` · ${sl.url ? `<a href="${esc(sl.url)}" target="_blank" rel="noopener" style="color:var(--blue)">${esc(sl.src)}</a>` : esc(sl.src)}` : ''}</p>` : ''}
    </div>
    ${read ? '<p class="muted" style="text-align:center">✓ Ya la leíste</p>'
      : locked ? `<p class="muted" style="text-align:center">Disponible a las ${hhmm(sl.at)}</p>`
      : sl.key ? `<button class="btn good" id="rf-read">Leída · +${8 * E.xpMultiplier(s, now)} XP</button>` : ''}`);
  document.getElementById('rf-close').onclick = closeOverlay;
  const b = document.getElementById('rf-read');
  if (b) b.onclick = () => {
    S.update(st => { st.reflections[sl.key] = { t: Date.now(), id: sl.id, kind: sl.kind }; });
    closeOverlay(); addEventXp(8, 'reflexión'); checkProgress(); rescheduleAll(); render();
  };
}

function openReflectionById(id) {
  if (/^h\d+$/.test(id) && !(S.get().healthRead || {})[id]) S.update(st => { st.healthRead = st.healthRead || {}; st.healthRead[id] = true; });
  const e = findRefl(id);
  if (e) openReflection({ ...e, kind: e.kind || (FE.includes(e) ? 'fe' : 'mente'), verse: e.v ? VERSES_BY_KEY(e.v) : null });
}

/* ---------- XP ---------- */
function addEventXp(base, label) {
  const now = Date.now();
  const gain = base * E.xpMultiplier(S.get(), now);
  S.update(s => { s.xpEvents += gain; });
  toast(`+${gain} XP · ${label}${E.xpMultiplier(S.get(), now) > 1 ? ' (x2)' : ''}`);
  return gain;
}

/* ---------- progreso: hitos y logros ---------- */
function checkProgress() {
  const s = S.get();
  if (!s.profile) return;
  const now = Date.now();
  if (!s.quitAt) {
    const lg = s.relapse ? E.newlyEarned(s, now) : [];
    if (lg.length) {
      S.update(st => { lg.forEach(a => { st.earned[a.id] = now; }); });
      lg.forEach(a => celebrationQueue.push({ icon: a.icon, title: a.title, text: `Logro: ${a.hint}`, xp: a.xp, kind: 'logro' }));
      if ($ov.classList.contains('hidden') && !sosSession) showCelebration();
    }
    return;
  }
  const hitos = E.newlySeen(s, now);
  if (hitos.length) {
    S.update(st => { hitos.forEach(m => { st.seen[m.id] = true; }); });
    if (hitos.length > 3) celebrationQueue.push(summaryOf(hitos, 'hitos de salud y resistencia', '🎉'));
    else hitos.forEach(m => celebrationQueue.push({ icon: m.icon, title: m.title, text: m.text, xp: m.xp, kind: m.kind, src: m.src }));
  }
  const fichas = reached(E.elapsedMs(s, now)).filter(h => !h.quiet && !(s.healthAnn || {})[h.id]).sort((a, b) => a.min - b.min);
  if (fichas.length) {
    S.update(st => { st.healthAnn = st.healthAnn || {}; fichas.forEach(h => { st.healthAnn[h.id] = true; }); });
    if (fichas.length > 3) celebrationQueue.push({ icon: '🩺', title: `${fichas.length} fichas de salud nuevas`, text: 'Mira Progreso › Cuerpo: tienen la etiqueta «Nueva».', kind: 'ficha', xp: 0, openTab: true });
    else fichas.forEach(h => celebrationQueue.push({ icon: h.icon, title: h.title, text: firstSentence(h.body, 140), kind: 'ficha', xp: 0, openId: h.id }));
  }
  const logros = E.newlyEarned(S.get(), now);
  if (logros.length) {
    S.update(st => { logros.forEach(a => { st.earned[a.id] = now; }); });
    if (logros.length > 3) celebrationQueue.push(summaryOf(logros, 'logros', '🏆'));
    else logros.forEach(a => celebrationQueue.push({ icon: a.icon, title: a.title, text: `Logro: ${a.hint}`, xp: a.xp, kind: 'logro' }));
  }
  if (celebrationQueue.length && $ov.classList.contains('hidden') && !sosSession) showCelebration();
}

function summaryOf(list, what, icon) {
  return { icon, title: `${list.length} ${what} desbloqueados`, text: list.map(x => `${x.icon} ${x.title}`).join(' · '), xp: list.reduce((a, x) => a + x.xp, 0), kind: 'logro' };
}

function showCelebration() {
  const c = celebrationQueue.shift();
  if (!c) return;
  confetti(); vibrate([80, 60, 120]);
  const kinds = { ficha: 'Nueva ficha de tu cuerpo', health: 'Hito de salud', psych: 'Hito mental', grit: 'Hito de resistencia', logro: 'Logro desbloqueado' };
  openOverlay(`<div class="modal-card">
    <div class="muted">${kinds[c.kind] || ''}</div>
    <div class="big-i">${c.icon}</div>
    <h3 style="font-size:24px">${esc(c.title)}</h3>
    ${c.xp ? `<div class="xp">+${c.xp} XP</div>` : ''}
    <p>${esc(c.text)}</p>
    ${c.src ? `<p class="muted small">Fuente: ${esc(c.src)}</p>` : ''}
    ${c.openId || c.openTab ? '<button class="btn good" id="cel-read" style="margin-top:14px">' + (c.openId ? 'Leer ficha' : 'Ver fichas') + '</button>' : ''}
    <button class="btn ${c.openId || c.openTab ? 'ghost' : ''}" id="cel-ok" style="margin-top:10px">${celebrationQueue.length ? `Siguiente (${celebrationQueue.length} más)` : '¡Genial!'}</button>
  </div>`);
  document.getElementById('cel-ok').onclick = () => { closeOverlay(); if (celebrationQueue.length) showCelebration(); else render(); };
  const rd = document.getElementById('cel-read');
  if (rd) rd.onclick = () => { closeOverlay(); celebrationQueue.length = 0; if (c.openId) { tab = 'progreso'; sub.progreso = 'cuerpo'; render(); openReflectionById(c.openId); } else { tab = 'progreso'; sub.progreso = 'cuerpo'; render(); } };
}


/* ---------- piezas reutilizables ---------- */
const accState = {};
const sub = { progreso: 'cuerpo', dinero: 'resumen' };
let dayTab = null;
let achFilter = 'all';
let showOb = false, obStep = 0, obDay = 21;
let demoDay = null, demoFaith = true;
const KIND_LABEL = { health: 'salud', psych: 'mente', grit: 'resistencia' };

function acc(key, title, body, { open = false, hint = '', cls = '' } = {}) {
  const isOpen = key in accState ? accState[key] : open;
  return `<div class="acc ${cls}${isOpen ? ' open' : ''}" data-acc="${key}"><button type="button" class="acc-h" aria-expanded="${isOpen}">${title}${hint ? `<span class="sum-sub">${hint}</span>` : ''}</button><div class="in">${body}</div></div>`;
}

function seg(key, items, cur) {
  return `<div class="seg">${items.map(([k, l, b]) => `<button data-sub="${key}:${k}" class="${cur === k ? 'on' : ''}">${l}${b !== undefined ? `<b>${b}</b>` : ''}</button>`).join('')}</div>`;
}

const on = (id, fn) => { const n = document.getElementById(id); if (n) n.onclick = fn; };
const keepScroll = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

function demoBar() {
  if (!S.isDemo()) return '';
  return `<div class="demo-bar"><div class="row"><b class="grow" style="font-size:14px">👀 Modo ejemplo · datos ficticios</b><button class="btn small good" id="demo-exit">Usar mis datos</button></div>
    <div class="muted small" style="margin-top:4px">Pulsa un día para ver cómo se vería la app en esa etapa.</div>
    <div class="pills">${DEMO_DAYS.map(d => `<button class="pill ${demoDay === d ? 'on' : ''}" data-demoday="${d}">${d === 1 ? '1 día' : d + ' días'}</button>`).join('')}</div></div>`;
}

/* ---------- vistas ---------- */
let lastHtml = null;
/** quiet: repinta solo si el HTML cambió (refresco periódico): sin parpadeo y sin trabajo inútil. */
/* Los repintados que nadie ha pedido (volver a la app, llegada de la comprobación de actualización, minuto nuevo)
   no deben borrar lo que la persona está escribiendo en un formulario. */
function snapForm() {
  const m = {};
  $app.querySelectorAll('input[id], textarea[id], select[id]').forEach(el => {
    if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== el.defaultChecked) m[el.id] = el.checked; }
    else if (el.value !== el.defaultValue) m[el.id] = el.value;
  });
  return m;
}
function restoreForm(m) {
  Object.keys(m).forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = m[id]; else el.value = m[id];
  });
}
function render(quiet = false, keepForm = false) {
  const snap = quiet || keepForm ? snapForm() : null;
  renderView(quiet);
  if (snap) restoreForm(snap);
}
function renderView(quiet = false) {
  const s = S.get();
  const prevHtml = lastHtml;
  lastHtml = null;
  document.body.classList.toggle('rl-dark', !s.quitAt && !!s.relapse && !!s.profile && !showOb);
  $app.classList.toggle('ob-mode', showOb || (!s.profile && !s.onboarded));
  if (showOb) { renderOnboarding(); return; }
  if (!s.profile) { if (!s.onboarded) { showOb = true; obStep = 0; renderOnboarding(); return; } renderSetup(); return; }
  const inRel = !s.quitAt && !!s.relapse;
  if (!s.quitAt) { if (inRel && tab === 'hoy') renderRelapse(quiet, prevHtml); else if (!inRel) renderRestart(); }
  if (!s.quitAt && !(inRel && tab !== 'hoy')) return;
  const views = { hoy: viewHoy, progreso: inRel ? viewPaused : viewProgreso, dinero: viewDinero, logros: viewLogros, yo: viewYo };
  const html = `${demoBar()}${views[tab]()}`
    + `<button class="sos" id="sos">SOS</button>${navHtml(inRel ? ['progreso'] : [])}`;
  if (quiet && html === prevHtml) { lastHtml = prevHtml; return; }
  lastHtml = html;
  const oldMount = document.getElementById('char-mount');
  const keep = oldMount ? [...oldMount.childNodes] : [];
  $app.innerHTML = html;
  bindShell();
  const mnt = document.getElementById('char-mount');
  if (mnt && keep.length) { mnt.append(...keep); mnt.classList.add('sprite'); }
  if (mnt) mountAvatar(mnt, E.elapsedMs(S.get(), Date.now()) / E.DAY);
  tick();
}

const NAV_TABS = [['hoy', '🔥', 'Hoy'], ['progreso', '🫁', 'Progreso'], ['dinero', '💰', 'Dinero'], ['logros', '🏆', 'Logros'], ['yo', '👤', 'Yo']];
/** `paused`: pestañas que no aplican ahora (siguen siendo pulsables, pero atenuadas). */
function navHtml(paused = []) {
  return `<nav><div class="in">${NAV_TABS.map(([k, i, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}${paused.includes(k) ? ' paused' : ''}"><i>${i}</i>${l}</button>`).join('')}</div></nav>`;
}

function viewPaused() {
  return `<div class="top"><h1>Progreso</h1></div>
    <section class="card" style="text-align:center">
      <div style="font-size:44px">⏸️</div>
      <h3>En pausa durante la recaída</h3>
      <p class="muted" style="font-size:14px">Tus hitos de salud y tu progreso se miden desde el último cigarro de una racha. En cuanto vuelvas a dejarlo, se reanudan, y lo que ya lograste sigue siendo tuyo.</p>
      <button class="btn" id="pz-back" style="margin-top:10px">Ir a mi recaída</button>
    </section>`;
}

function bindShell() {
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
  on('pz-back', () => { tab = 'hoy'; render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.sub.split(':'); sub[k] = v; keepScroll(); });
  document.querySelectorAll('.acc[data-acc]').forEach(d => { d.querySelector('.acc-h').onclick = e => { const o = d.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); accState[d.dataset.acc] = o; }; });
  document.querySelectorAll('[data-demoday]').forEach(b => b.onclick = () => { demoDay = +b.dataset.demoday; S.enterDemo(demoState(demoDay, Date.now(), demoFaith)); keepScroll(); });
  on('demo-exit', exitDemoMode);
  on('sos', openSos);
  bindView[tab] && bindView[tab]();
}

let identOffset = 0;
const IDENT_KIND = { identidad: '🪪 Quién eres', logro: '🏆 Lo que has logrado', proyeccion: '🔭 Hacia dónde vas', reinicio: '🌱 Tu nuevo comienzo', fe: '✝️ Una palabra para ti' };
function identityCardHtml(s, now) {
  if (!s.attempts.length || !s.quitAt || !s.profile) return '';
  const c = E.identityContext(s, now);
  const m = identityOfDay(c, s.showFaith, Math.floor(now / E.DAY), identOffset);
  return `<section class="card ident">
    <div class="row"><b class="grow" style="font-size:13px">${IDENT_KIND[m.kind] || IDENT_KIND.identidad}</b><button class="btn small ghost" data-idother="1" aria-label="Otro mensaje">Otro</button></div>
    <p style="font-size:17px;line-height:1.4;margin:8px 0 0">${esc(m.text)}</p>${m.cite ? `<div class="muted small" style="margin-top:6px">${esc(m.cite)}</div>` : ''}
  </section>`;
}

function panoramaHtml(s, now) {
  const g = E.yearGrid(s, now);
  const dayNames = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const cols = [];
  for (let w = 0; w < g.weeks; w++) {
    let col = '';
    for (let r = 0; r < 7; r++) {
      const c = g.cells[w * 7 + r];
      col += `<i class="pd ${c.status} l${c.level}" data-pday="${c.key}|${c.status}|${c.level}"></i>`;
    }
    cols.push(`<div class="pw">${col}</div>`);
  }
  const months = g.months.map(m => `<span style="grid-column:${m.w + 1}">${m.label}</span>`).join('');
  return `<h2>Tu año, día a día</h2>
    <section class="card">
      <div class="pan-scroll" id="pan-scroll"><div class="pan-months" style="grid-template-columns:repeat(${g.weeks},14px)">${months}</div><div class="pan">${cols.join('')}</div></div>
      <div class="legend" style="margin-top:8px"><span><i class="pd free l1"></i>Sin fumar</span><span><i class="pd free l4"></i>Racha larga</span>${g.slip ? '<span><i class="pd slip"></i>Recaída</span>' : ''}<span><i class="pd none"></i>Sin datos</span></div>
      <p class="muted small" id="pan-info" style="margin-top:8px">${g.free} ${g.free === 1 ? 'día' : 'días'} sin fumar este año${g.slip ? ` · ${g.slip} ${g.slip === 1 ? 'recaída' : 'recaídas'}, y cada una te enseñó algo` : ''}. Cuanto más oscuro el verde, más larga la racha. Toca un día para ver el detalle.</p>
    </section>`;
}

function moodPanelHtml(s, now, ph, ci) {
  const key = E.dateKey(now);
  const today = (s.moods || []).filter(m => E.dateKey(m.t) === key);
  const chips = today.map(m => `<span class="chip">${MOODS.find(x => x.v === m.mood).e} ${hhmm(m.t)}${m.stress ? ` · estrés ${m.stress}` : ''}</span>`).join('');
  return `<p class="muted">${ci ? `Hecho hoy (${E.checkinStreak(s.checkins, now)} 🔗). Registra otro momento cuando quieras: ver cómo cambia tu día te enseña mucho.` : `¿Cómo estás ahora? +${15 * ph.xpMult} XP`}</p>
    <div class="moods">${MOODS.map(m => `<button class="mood" data-mood="${m.v}">${m.e}<small>${m.t}</small></button>`).join('')}</div>
    ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${chips}</div>` : ''}
    <button class="linkbtn" data-tab="progreso" data-gosub="animo" style="margin-top:10px">Ver mi evolución del ánimo →</button>`;
}

/** Hoja para registrar un momento: ánimo, estrés, ganas de fumar y qué lo mueve. */
function openMoodSheet(o = {}) {
  let mood = o.mood || 0, stress = 0, urge = o.urge == null ? -1 : o.urge;
  const srcSel = new Set();
  const chip = (attr, v, label, on) => `<button type="button" class="chip${on ? ' sel' : ''}" ${attr}="${v}" style="cursor:pointer;${on ? 'background:var(--lime);font-weight:800' : ''}">${label}</button>`;
  openOverlay(`<div class="modal-card" style="text-align:left">
    <h3 style="font-size:20px;margin:0 0 4px">${esc(o.title || '¿Cómo estás ahora?')}</h3>
    <p class="muted small" style="margin:0 0 10px">${o.ctx === 'sos' ? 'Esto que acabas de hacer, pasar un antojo sin fumar, es la prueba de que se puede.' : 'Dos toques bastan. Lo demás es opcional.'}</p>
    <label>Ánimo</label><div class="moods" id="ms-mood">${MOODS.map(m => `<button type="button" class="mood${m.v === mood ? ' sel' : ''}" data-v="${m.v}">${m.e}<small>${m.t}</small></button>`).join('')}</div>
    <label style="margin-top:12px">Estrés</label><div id="ms-stress" style="display:flex;flex-wrap:wrap;gap:6px">${STRESS_LEVELS.map(x => chip('data-v', x.v, x.t, false)).join('')}</div>
    <label style="margin-top:12px">Ganas de fumar</label><div id="ms-urge" style="display:flex;flex-wrap:wrap;gap:6px">${URGE_LEVELS.map(x => chip('data-v', x.v, x.t, x.v === urge)).join('')}</div>
    <label style="margin-top:12px">¿Qué lo mueve? (opcional)</label><div id="ms-src" style="display:flex;flex-wrap:wrap;gap:6px">${MOOD_SOURCES.map(x => chip('data-k', x.k, `${x.icon} ${esc(x.label)}`, false)).join('')}</div>
    <input id="ms-note" maxlength="200" placeholder="Una nota, si quieres…" style="margin-top:10px">
    <button class="btn" id="ms-ok" style="margin-top:14px">Guardar</button>
    <button class="btn ghost" id="ms-skip" style="margin-top:8px">${o.ctx === 'sos' ? 'Ahora no' : 'Cancelar'}</button>
  </div>`);
  const style = (b, on) => { b.classList.toggle('sel', on); b.style.background = on ? 'var(--lime)' : ''; b.style.fontWeight = on ? '800' : ''; };
  const single = (id, set) => document.querySelectorAll(`#${id} [data-v]`).forEach(b => b.onclick = () => { set(+b.dataset.v); document.querySelectorAll(`#${id} [data-v]`).forEach(x => style(x, x === b)); });
  single('ms-mood', v => { mood = v; });
  single('ms-stress', v => { stress = v; });
  single('ms-urge', v => { urge = v; });
  document.querySelectorAll('#ms-src [data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (srcSel.has(k)) srcSel.delete(k); else srcSel.add(k); style(b, srcSel.has(k)); });
  document.getElementById('ms-skip').onclick = closeOverlay;
  document.getElementById('ms-ok').onclick = () => {
    if (!mood) { toast('Elige primero cómo te sientes'); return; }
    const key = E.dateKey(Date.now()), before = (S.get().moods || []).filter(m => E.dateKey(m.t) === key).length;
    S.update(s => { S.logMood(s, { mood, stress, urge: Math.max(0, urge), src: [...srcSel], note: document.getElementById('ms-note').value.trim(), ctx: o.ctx }); });
    closeOverlay();
    if (before === 0) addEventXp(15, 'check-in'); else if (before <= 3) addEventXp(5, 'momento registrado');
    else toast('Registrado');
    dayTab = 'checkin';
    checkProgress(); render();
  };
}

const PART_LABEL = Object.fromEntries(MOOD_PARTS.map(x => [x.k, x.label]));
const SRC_BY = Object.fromEntries(MOOD_SOURCES.map(x => [x.k, x]));
const f1 = v => (v == null ? '–' : v.toFixed(1).replace('.', ','));
function moodViewHtml(s, now) {
  const m = E.moodStats(s, now);
  if (!m.n) {
    return `<section class="card"><h3 style="margin:0 0 6px">Tu diario de ánimo</h3>
      <p class="muted">Aún no hay registros. En <b>Hoy → Check-in</b> toca una carita las veces que quieras durante el día. En unos días verás cuándo bajas, qué te tensa y cómo cambia tu estrés sin tabaco.</p></section>${moodWhyHtml()}`;
  }
  const arrow = (d, good) => (d == null ? '' : d > 0.15 ? `<span style="color:${good ? '#4f7a14' : '#c0431b'}">▲</span>` : d < -0.15 ? `<span style="color:${good ? '#c0431b' : '#4f7a14'}">▼</span>` : '<span class="muted">=</span>');
  const parts = MOOD_PARTS.map(p => m.byPart.find(x => x.k === p.k) || { k: p.k, n: 0 });
  const tips = [];
  const tense = parts.filter(x => x.n >= 3 && x.stress != null).sort((a, b) => b.stress - a.stress)[0];
  if (tense && tense.stress >= 2.5) tips.push(`Tu franja más tensa es la <b>${PART_LABEL[tense.k].toLowerCase()}</b> (estrés medio ${f1(tense.stress)}/5). Prepárale un plan: ahí estaba antes el cigarro.`);
  if (m.sources[0] && m.sources[0].n >= 2) tips.push(`Lo que más aparece: ${SRC_BY[m.sources[0].k].icon} <b>${esc(SRC_BY[m.sources[0].k].label.toLowerCase())}</b> (${m.sources[0].n} ${m.sources[0].n === 1 ? 'vez' : 'veces'}).`);
  if (m.stressTrend != null) tips.push(m.stressTrend < -0.2 ? 'Tu estrés medio de esta semana es <b>más bajo</b> que el de la anterior. Tu cuerpo y tu cabeza se están reajustando.' : m.stressTrend > 0.2 ? 'Esta semana el estrés ha subido un poco respecto a la anterior. Es normal en un cambio grande: usa SOS y las respiraciones, y cuéntalo en el diario.' : 'Tu estrés se mantiene estable frente a la semana anterior.');
  if (m.moodTrend != null && m.moodTrend > 0.2) tips.push('Tu ánimo medio ha <b>mejorado</b> respecto a la semana anterior.');
  if (m.urgeNow != null && m.urgeOld != null && m.urgeNow < m.urgeOld) tips.push(`Antes, el ${m.urgeOld} % de tus momentos de estrés alto traían muchas ganas de fumar; esta semana, el ${m.urgeNow} %. La asociación se está soltando.`);
  const recent = (s.moods || []).slice(-8).reverse();
  return `<section class="card"><div class="grid2">
      <div><div class="muted small">Ánimo, 7 días</div><b style="font-size:26px">${f1(m.mood7)}</b> ${arrow(m.moodTrend, true)}<span class="muted small"> /5</span></div>
      <div><div class="muted small">Estrés, 7 días</div><b style="font-size:26px">${f1(m.stress7)}</b> ${arrow(m.stressTrend, false)}<span class="muted small"> /5</span></div>
    </div>
    ${moodChart(m.series)}
    <div class="muted small"><span style="color:#6f8f1a">●</span> ánimo · <span style="color:#ff6b3d">●</span> estrés (últimos 14 días) · ${m.n} ${m.n === 1 ? 'registro' : 'registros'}</div>
  </section>
  ${m.calm ? `<section class="card" style="background:var(--lime)"><div class="row"><span style="font-size:30px">🌤️</span><div class="grow"><b style="font-size:20px">${m.calm}</b> ${m.calm === 1 ? 'momento' : 'momentos'} de estrés alto sin fumar<div class="small" style="margin-top:2px">Estrés que antes pedía un cigarro y que ya has atravesado. Esto es justo lo que estás aprendiendo.</div></div></div></section>` : ''}
  ${tips.length ? `<h2>Lo que veo</h2><section class="card">${tips.map(t => `<p class="small" style="margin:0 0 8px">${t}</p>`).join('')}</section>` : ''}
  <h2>Momentos del día</h2>
  <section class="card">${parts.map(x => `<div class="dm"><div class="row"><b class="grow">${PART_LABEL[x.k]}</b><span class="muted small">${x.n ? `ánimo ${f1(x.mood)} · estrés ${f1(x.stress)}` : 'sin datos'}</span></div>
    <div class="bar" style="margin:6px 0 3px"><i style="width:${x.n && x.stress != null ? (x.stress / 5 * 100).toFixed(0) : 0}%;background:#ff6b3d"></i></div></div>`).join('')}
    <p class="muted small" style="margin:6px 0 0">La barra es el estrés medio de los últimos 30 días.</p></section>
  ${m.sources.length ? `<h2>Qué te mueve</h2><section class="card">${m.sources.slice(0, 6).map(x => `<div class="row" style="padding:4px 0"><span style="font-size:20px">${SRC_BY[x.k].icon}</span><b class="grow">${esc(SRC_BY[x.k].label)}</b><span class="muted small">${x.n}× · estrés ${f1(x.stress)}</span></div>`).join('')}</section>` : ''}
  <h2>Últimos registros</h2>
  <section class="card">${recent.map(r => `<div class="row" style="padding:5px 0"><span style="font-size:22px">${MOODS.find(x => x.v === r.mood).e}</span><div class="grow small"><b>${new Date(r.t).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })} ${hhmm(r.t)}</b>${r.stress ? ` · estrés ${r.stress}` : ''}${r.urge ? ` · ganas: ${URGE_LEVELS[r.urge].t.toLowerCase()}` : ''}<div class="muted">${(r.src || []).map(k => SRC_BY[k] ? SRC_BY[k].icon : '').join(' ')}${r.note ? ' ' + esc(r.note) : ''}</div></div><button class="btn small ghost" data-delmood="${r.t}" aria-label="Borrar">✕</button></div>`).join('')}</section>
  ${moodWhyHtml()}`;
}

function moodWhyHtml() {
  return `<section class="card"><h3 style="margin:0 0 6px">Estrés y tabaco: lo que estás reaprendiendo</h3>
    <p class="small" style="margin:0 0 8px">Fumar se pegó a tus momentos tensos y, además, la nicotina te dejaba inquieto entre cigarros. Por eso cuesta separar el estrés de la vida (trabajo, familia, deberes) del estrés de la abstinencia.</p>
    <p class="small" style="margin:0">La mayoría de la gente maneja ese estrés cada día sin tabaco. Registrar cómo estás y ver que lo atraviesas sin fumar es la prueba que tu cabeza necesita.</p></section>`;
}

function viewHoy() {
  const s = S.get(), now = Date.now();
  const el = E.elapsedMs(s, now), days = el / E.DAY;
  const ph = E.phaseFor(days), st = E.stageFor(days);
  const lv = E.levelFromXp(E.totalXp(s, now));
  const { next } = E.milestoneState(s, now);
  const key = E.dateKey(now);
  const ci = s.checkins[key];
  const qs = E.dailyQuests(0, s, now);
  const qd = (s.quests[key] || { ids: {} }).ids;
  const qdone = (s.quests[key] || { done: 0 }).done;
  const dom = E.domainScores(s, now);
  const tips = TIPS[ph.id];
  const tip = tips[Math.floor(now / 3600000) % tips.length];
  const sl = todaySlots();
  const rdone = sl.filter(x => s.reflections[x.key]).length;
  const dt = dayTab || (sl.length && rdone < sl.length ? 'refl' : qdone < 3 ? 'quests' : !ci ? 'checkin' : 'refl');

  const panel = dt === 'refl'
    ? (sl.length ? sl.map(x => { const r = s.reflections[x.key], lock = !r && x.at > now;
        return `<button class="quest ${r ? 'done' : ''}" data-refl="${x.key}"><span class="chk">${r ? '✓' : lock ? '🔒' : ''}</span><span class="t"><b>${hhmm(x.at)}</b> ${kindIcon(x.kind)} ${esc(x.title)}</span></button>`; }).join('')
      : '<p class="muted">Hoy no hay reflexiones pendientes.</p>')
    : dt === 'quests'
      ? qs.map(q => `<button class="quest ${qd[q.id] ? 'done' : ''}" data-quest="${q.id}"><span class="chk">${qd[q.id] ? '✓' : ''}</span><span class="t">${esc(q.text)}</span></button>`).join('')
        + `<p class="muted small" style="margin-top:6px">+${10 * ph.xpMult} XP cada una · las 3 dan un bonus</p>`
      : moodPanelHtml(s, now, ph, ci);

  return `
  ${updateInfo && !S.isDemo() ? `<div class="banner"><b>Nueva versión disponible</b> (build ${updateInfo.build})<br><a href="${esc(updateInfo.url)}">Descargar APK</a></div>` : ''}
  <section class="card hero">
    <div class="hero-top"><span class="phase-chip" style="--c:${ph.color}">${ph.emoji} ${ph.name}</span>
      <span class="lvl-chip"><span class="lvl" id="lvl-n">${lv.level}</span><span>${lv.name} · <span id="lvl-xp">${num(E.totalXp(s, now))} XP</span></span></span></div>
    <div class="bar" style="height:5px;margin:10px 2px 0"><i id="lvl-bar" style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
    <div class="ringbox">${progressRing(E.nextProgress(s, now).pct)}<div class="char-box" id="char-mount"></div></div>
    <div class="bigday">Día ${Math.floor(days) + 1}</div>
    <div class="clock" id="clock"></div>
    <div class="stage">${ph.xpMult > 1 ? '⚡ XP doble · ' : ''}Etapa · semana ${Math.floor(days / 7) + 1} · <b>${stageName(days)}</b></div>
  </section>

  <div class="counters">
    <div class="cnt"><i>⏱️</i><b id="st-hours">0</b><span>horas libres</span></div>
    <div class="cnt"><i>🚭</i><b id="st-cigs">0</b><span>cigarros evitados</span></div>
    <button class="cnt" data-tab="dinero"><i>💰</i><b id="st-money">0</b><span>ahorrado</span></button>
  </div>

  ${(() => { const n = E.moodNudge(s, now); return n && !S.isDemo() ? `<section class="card" style="background:var(--yellow)"><div class="row"><span style="font-size:26px">🫀</span><div class="grow small"><b>${esc(n)}</b></div></div>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn small" id="nudge-go">Registrar ahora</button><button class="btn small ghost" id="nudge-later">Más tarde</button></div></section>` : ''; })()}

  ${identityCardHtml(s, now)}

  <section class="card dark">
    <div class="row"><h3 class="grow" style="margin:0">Tu día</h3><span class="tag" style="background:#2a2820;border-color:#3a372b;color:#d9d3bb">${rdone + qdone + (ci ? 1 : 0)}/${sl.length + 3 + 1}</span></div>
    <div class="seg" style="margin:10px 0 4px">
      <button data-dtab="refl" class="${dt === 'refl' ? 'on' : ''}">Reflexiones<b>${rdone}/${sl.length}</b></button>
      <button data-dtab="quests" class="${dt === 'quests' ? 'on' : ''}">Misiones<b>${qdone}/3</b></button>
      <button data-dtab="checkin" class="${dt === 'checkin' ? 'on' : ''}">Check-in<b>${ci ? '✓' : '·'}</b></button>
    </div>
    ${panel}
  </section>

  ${next ? `<section class="card next">
    <div class="row"><span class="icon">${next.icon}</span>
      <div class="grow"><div class="muted small">Próximo hito</div><h3 style="margin:0">${esc(next.title)}</h3></div>
      <span class="tag">${KIND_LABEL[next.kind]}</span></div>
    <div class="big" id="next-count" style="margin:10px 0 8px"></div>
    <div class="bar"><i id="next-bar" style="width:0%"></i></div>
    ${acc('nexttext', '¿Qué pasa en tu cuerpo?', `<p class="small" style="margin:4px 0 0">${esc(next.text)}</p>`, { cls: 'mini' })}
  </section>` : ''}

  <section class="card">
    <div class="row" style="align-items:flex-start"><span style="font-size:22px">💡</span><p class="grow" style="margin:2px 0 0">${esc(tip)}</p></div>
    ${acc('phase', `${ph.emoji} Fase: ${ph.name}`, `<p class="muted" style="margin:4px 0 0">${esc(ph.desc)}</p>`, { cls: 'mini' })}
  </section>`;
}

function viewProgreso() {
  const s = S.get(), now = Date.now();
  const el = E.elapsedMs(s, now), h = el / 3600000, d = el / E.DAY;
  const nic = E.nicotineLeft(h), co = E.coLeft(h);
  const f = x => x < 0.01 ? '<1%' : Math.round(x * 100) + '%';
  const { done } = E.milestoneState(s, now);
  const nEv = Object.keys(s.evals).length, todayEv = s.evals[E.dateKey(now)];
  const first = Object.values(s.evals).reduce((a, e) => Math.min(a, e.t), Infinity);
  const series = EVAL_METRICS.map(m => ({ color: m.color, pts: E.evalSeries(s, m.k).map(x => ({ x: (x.t - first) / E.DAY, v: x.v })) }));
  const dom = E.domainScores(s, now);
  const readIds = new Set(Object.values(s.reflections).map(r => r.id));
  const recent = Object.entries(s.reflections).sort((a, b) => b[1].t - a[1].t).slice(0, 6);
  const menteN = MENTE.filter(m => readIds.has(m.id)).length;

  const tabs = seg('progreso', [['cuerpo', 'Cuerpo'], ['evolucion', 'Evolución'], ['animo', 'Ánimo'], ['fortaleza', 'Fortaleza'], ['hitos', 'Hitos', `${done.length}/${MILESTONES.length}`]], sub.progreso);
  let body = '';
  if (sub.progreso === 'cuerpo') {
    body = `<div class="grid2" style="margin-bottom:10px">
        <div class="stat"><b id="st-life">0</b><span>de vida recuperada (est.)</span></div>
        <div class="stat"><b>${s.cravings.length}</b><span>antojos vencidos</span></div></div>
      <div class="rings">
        ${ring(nic, '#ff7a45', f(nic), 'Nicotina en sangre (est.)')}
        ${ring(co, '#d9a400', f(co), 'Monóxido de carbono (est.)')}
        ${ring(E.physicalCraving(d) / 100, '#ff6b3d', Math.round(E.physicalCraving(d)), 'Deseo físico (modelo)')}
        ${ring(E.psychCraving(d) / 100, '#2f6fb3', Math.round(E.psychCraving(d)), 'Deseo psicológico (modelo)')}
      </div>
      ${acc('bodynote', 'Cómo se calcula', '<p class="muted small">Estimaciones con vida media de la nicotina ≈ 2 h y del monóxido ≈ 5 h. Los modelos de deseo son orientativos: cada persona es distinta.</p>', { cls: 'mini' })}
      ${bodyHealthHtml(el)}
      <h2>Mapa del deseo</h2>
      <section class="card">
        ${cravingChart(d)}
        <div class="legend"><span><i style="background:#ff6b3d"></i>Físico</span><span><i style="background:#2f6fb3"></i>Psicológico</span><span>▮ Tú estás aquí</span></div>
        ${acc('cravnote', 'Leer el mapa', '<p class="muted small">El deseo físico (la nicotina) sube hasta el día 2–3 y desaparece hacia las 3 semanas. El psicológico (rutinas y gatillos) baja más despacio, hasta los ~2–3 meses. Entre los días 7 y 21 el cuerpo ya no duele y es cuando más gente recae.</p>', { cls: 'mini' })}
      </section>`;
  } else if (sub.progreso === 'evolucion') {
    body = `<section class="card">
        ${DOMAINS.map(dm => { const v = dom[dm.id], ti = v < 0.25 ? 0 : v < 0.5 ? 1 : v < 0.75 ? 2 : 3; return `<div class="dm"><div class="row"><span style="font-size:20px">${dm.icon}</span><b class="grow">${dm.label}</b><span class="muted small">${Math.round(v * 100)}%</span></div><div class="bar green" style="margin:6px 0 3px"><i style="width:${(v * 100).toFixed(0)}%"></i></div><div class="muted small">${dm.tiers[ti]}</div></div>`; }).join('')}
        <p class="muted small">Tu personaje evoluciona con los días sin fumar y mejora más rápido con tus hábitos: completa misiones de cuerpo, mente y orden. Si recaes, conserva parte de lo ganado.</p>
      </section>
      ${panoramaHtml(s, now)}
      <h2>¿Cómo te encuentras?</h2>
      <section class="card">
        <p class="muted">${nEv ? 'Tu autoevaluación frente a tu punto de partida.' : 'Puntúa de 1 a 5 cómo estás en respiración, sueño, energía y olfato/gusto. La primera vez será tu punto de partida.'}</p>
        ${nEv ? EVAL_METRICS.map(m => {
          const ser = E.evalSeries(s, m.k), last = ser.length ? ser[ser.length - 1].v : 0, dl = E.evalDelta(s, m.k);
          return `<div class="ev" style="padding:10px 0"><div class="ic">${m.icon}</div><div class="grow"><div class="row"><b class="grow">${m.label}</b>
            <span style="color:${m.color};font-weight:800">${last || '–'}/5</span>
            ${ser.length > 1 ? `<span class="tag" style="color:${dl > 0 ? 'var(--good)' : dl < 0 ? '#b3263e' : 'var(--mute)'}">${dl > 0 ? '▲ +' : dl < 0 ? '▼ ' : '= '}${dl}</span>` : ''}</div>
            <div class="muted small">${m.hint(d)}</div></div></div>`;
        }).join('') : ''}
        ${nEv >= 2 ? `${evalChart(series)}<div class="legend">${EVAL_METRICS.map(m => `<span><i style="background:${m.color}"></i>${m.label}</span>`).join('')}</div>` : ''}
        <button class="btn" id="eval-open" style="margin-top:12px">${todayEv ? 'Actualizar la de hoy' : nEv ? `Evaluarme hoy (+${20 * E.phaseFor(d).xpMult} XP)` : 'Hacer mi primera evaluación'}</button>
        <p class="muted small">Orientativo: tu percepción es lo que importa. Si los primeros días notas más cansancio o peor sueño, es el cuerpo reajustándose: suele mejorar entre las semanas 2 y 4 y después sigue mejorando.</p>
      </section>`;
  } else if (sub.progreso === 'animo') {
    body = moodViewHtml(s, now);
  } else if (sub.progreso === 'fortaleza') {
    body = `<section class="card">
        <div class="row muted small"><span class="grow">🧠 Muros: técnicas aprendidas</span><b>${menteN}/${MENTE.length}</b></div>
        <div class="bricks">${MENTE.map(m => `<i class="${readIds.has(m.id) ? 'on' : ''}"></i>`).join('')}</div>
        ${s.showFaith ? `<div class="row muted small" style="margin-top:12px"><span class="grow">✝️ Cimientos: pasajes meditados</span><b>${FE.filter(x => readIds.has(x.id)).length}/${FE.length}</b></div>
        <div class="bricks fe">${FE.map(x => `<i class="${readIds.has(x.id) ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      </section>
      <h2>Últimas lecturas</h2>
      <section class="card">${recent.length ? recent.map(([, r]) => { const e = findRefl(r.id); return e ? `<button class="quest" data-reread="${r.id}"><span class="chk" style="border:0">${kindIcon(r.kind)}</span><span class="t">${esc(e.title)}</span></button>` : ''; }).join('') : '<p class="muted">Lee tus reflexiones diarias en Hoy: cada una añade una piedra a tu fortaleza.</p>'}</section>`;
  } else {
    const upcoming = MILESTONES.filter(m => m.min * 60000 > el).slice(0, 4);
    const row = m => {
      const got = m.min * 60000 <= el;
      return `<div class="ev ${got ? '' : 'locked'}"><div class="ic">${got ? m.icon : '🔒'}</div><div class="grow">
        <div class="row"><b class="grow">${esc(m.title)}</b><span class="tag ${m.kind}">${KIND_LABEL[m.kind]}</span></div>
        <div class="muted small">${esc(m.text)}</div>
        <div class="meta">${got ? '✔ conseguido' : `en ${E.formatDuration(m.min * 60000 - el, true)}`} · +${m.xp} XP${m.src ? ' · ' + esc(m.src) : ''}</div></div></div>`;
    };
    body = `<h2 style="margin-top:4px">Próximos</h2><section class="card tl">${upcoming.map(row).join('') || '<p class="muted">¡Los has conseguido todos!</p>'}</section>
      ${acc('hitosdone', 'Conseguidos', `<div class="tl">${done.slice().reverse().map(row).join('')}</div>`, { hint: `${done.length}` })}`;
  }
  return `<div class="top"><h1>Progreso</h1></div>${tabs}${body}`;
}

function viewDinero() {
  const s = S.get(), now = Date.now(), p = s.profile, cur = esc(p.currency);
  const daily = E.dailySaving(p), bal = E.balance(s, now);
  const saved = E.savedMoney(s, now), spent = E.spentTotal(s);
  const plan = E.goalPlan(s, now), bought = s.goals.filter(g => g.boughtAt);
  const m = n => `${n.toFixed(n < 100 ? 2 : 0)} ${cur}`;
  const horizons = [['1 semana', 7], ['1 mes', 30], ['3 meses', 91], ['6 meses', 182], ['1 año', 365], ['5 años', 1825], ['10 años', 3650]];
  const dt = new Date(now + 86400000 * 30);
  const tabs = seg('dinero', [['cartera', 'Cartera'], ['resumen', 'Resumen'], ['metas', 'Metas', plan.length || undefined], ['cuentas', 'Cuentas'], ['tiempo', 'Tiempo'], ['retro', 'Retrospectiva']], sub.dinero);
  let body = '';
  if (sub.dinero === 'cartera') {
    body = carteraHtml(s, now, m);
  } else if (sub.dinero === 'resumen') {
    body = `<section class="card hero">
        <div class="muted">Disponible para gastar</div>
        <div class="clock bignum" style="margin:6px 0"><div class="u"><b id="bal-live" style="font-size:46px;color:var(--lime)">${m(bal)}</b></div></div>
        <div class="muted small">Ahorrado en total ${m(saved)} (${E.savedPacks(s, now)} ${E.savedPacks(s, now) === 1 ? 'paquete' : 'paquetes'} sin comprar)${spent - E.relapseSpent(s) > 0 ? ` · gastado en metas ${m(spent - E.relapseSpent(s))}` : ''}${E.relapseSpent(s) > 0 ? ` · paquetes en recaídas ${m(E.relapseSpent(s))}` : ''}</div>
      </section>
      <div class="grid2" style="margin-bottom:10px">
        <div class="stat"><b>${m(daily)}</b><span>al día</span></div><div class="stat"><b>${m(daily * 7)}</b><span>a la semana</span></div>
        <div class="stat"><b>${m(daily * 30.4)}</b><span>al mes</span></div><div class="stat"><b>${m(daily * 365)}</b><span>al año</span></div>
      </div>
      <div class="row muted small" style="margin:0 4px 6px"><span class="grow">${p.cigsPerDay} cig/día · cajetilla de ${p.packSize} a ${p.packPrice} ${cur}</span><button class="btn small ghost" id="go-habit">Ajustar</button></div>
      <h2>Proyección</h2>
      <section class="card">
        <div class="pills">${[['1 mes', 30], ['6 meses', 182], ['1 año', 365], ['5 años', 1825], ['10 años', 3650]].map(([l, dd]) => `<button class="pill ${projDays === dd ? 'on' : ''}" data-proj="${dd}">${l}</button>`).join('')}</div>
        ${projectionChart(bal, daily, plan.map(x => x.goal), projDays, p.currency)}
        ${acc('projtable', 'Ver tabla', horizons.map(([l, dd]) => `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span class="grow">En ${l}</span><span class="muted small">+${m(daily * dd)}</span><b style="min-width:92px;text-align:right">${m(bal + daily * dd)}</b></div>`).join('') + '<p class="muted small">Supone que no fumas ni un cigarrillo más y que el precio no cambia.</p>', { cls: 'mini' })}
      </section>`;
  } else if (sub.dinero === 'metas') {
    body = `<section class="card">
        ${plan.length ? plan.map((x, i) => {
          const g = x.goal, pct = Math.min(1, Math.max(0, bal / g.price)), ok = bal >= g.price;
          return `<div class="goal"><div class="row"><span style="font-size:26px">${g.icon || '🎯'}</span><div class="grow"><b>${esc(g.name)}</b><div class="muted small">${m(g.price)}</div></div>
            <button class="btn small ghost" data-gup="${g.id}" ${i === 0 ? 'disabled' : ''}>▲</button><button class="btn small ghost" data-gdel="${g.id}">✕</button></div>
            <div class="bar green" style="margin:8px 0 4px"><i style="width:${(pct * 100).toFixed(0)}%"></i></div>
            <div class="muted small">${ok ? '✅ Ya tienes el dinero' : `Te faltan ${m(g.price - bal)} · lo tendrás el <b>${x.own ? fdate(x.own) : '—'}</b> (${x.own ? 'en ' + fin(x.own, now) : ''})`}</div>
            ${plan.length > 1 && i > 0 ? `<div class="muted small">Comprando la lista en orden: <b>${x.seq ? fdate(x.seq) : '—'}</b> (acumulado ${m(x.cum)})</div>` : ''}
            ${ok ? `<button class="btn good small" data-gbuy="${g.id}" style="margin-top:8px">Comprar y descontar</button>` : ''}</div>`;
        }).join('') : '<p class="muted">Añade cosas que te gustaría comprarte con el dinero del tabaco y verás cuándo podrás permitírtelas.</p>'}
      </section>
      ${acc('addgoal', '➕ Añadir una meta', `<div class="row"><select id="g-icon" style="width:72px">${GOAL_ICONS.map(i => `<option>${i}</option>`).join('')}</select><input id="g-name" placeholder="Meta (ej.: auriculares)" maxlength="40"></div>
        <div class="row" style="margin-top:8px"><input id="g-price" type="number" min="1" step="1" placeholder="Precio ${cur}"><button class="btn small" id="g-add">Añadir</button></div>`, { open: !plan.length })}
      ${bought.length ? acc('bought', 'Comprado', bought.slice().reverse().map(g => `<div class="row" style="padding:6px 0"><span style="font-size:22px">${g.icon || '🎯'}</span><span class="grow">${esc(g.name)}<div class="muted small">${fdate(g.boughtAt)}</div></span><b>${m(g.price)}</b><button class="btn small ghost" data-gundo="${g.id}">Deshacer</button></div>`).join(''), { hint: `${bought.length}` }) : ''}`;
  } else if (sub.dinero === 'cuentas') {
    body = `<section class="card">
        <label style="margin-top:0">¿Cuánto tendré el día…?</label>
        <input type="date" id="calc-date" value="${dt.toISOString().slice(0, 10)}" min="${new Date(now).toISOString().slice(0, 10)}">
        <div class="calc" id="calc-date-out"></div>
        <label>¿Cuándo tendré…? (${cur})</label>
        <input type="number" id="calc-amt" min="1" placeholder="Ej.: 500">
        <div class="calc" id="calc-amt-out"></div>
      </section>`;
  } else if (sub.dinero === 'tiempo') {
    body = tiempoHtml(s, now);
  } else {
    body = retroHtml(s, now);
  }
  return `<div class="top"><h1>Dinero y tiempo</h1></div>${tabs}${body}`;
}

function viewLogros() {
  const s = S.get();
  const cats = [...new Set(ACHIEVEMENTS.map(a => a.cat))];
  const earned = ACHIEVEMENTS.filter(a => s.earned[a.id]).sort((a, b) => s.earned[b.id] - s.earned[a.id]);
  const keep = a => achFilter === 'all' || (achFilter === 'got' ? !!s.earned[a.id] : !s.earned[a.id]);
  const lists = cats.map(c => [c, ACHIEVEMENTS.filter(a => a.cat === c)]);
  let firstOpen = true;
  return `<div class="top"><h1>Logros</h1></div>
  <section class="card dark">
    <div class="row"><div class="grow"><div style="font-size:34px;font-weight:900;letter-spacing:-.03em">${earned.length}<span class="muted" style="font-size:16px"> / ${ACHIEVEMENTS.length}</span></div>
      <div class="muted small">logros conseguidos</div></div>
      <div style="font-size:26px;letter-spacing:4px">${earned.slice(0, 4).map(a => a.icon).join('') || '🔒'}</div></div>
    <div class="bar" style="margin-top:10px"><i style="width:${(earned.length / ACHIEVEMENTS.length * 100).toFixed(1)}%;background:var(--lime)"></i></div>
    <p class="muted small" style="margin-top:8px">Los hitos de salud por tiempo están en Progreso › Hitos. Aquí ganas logros por cada acción que te mantiene firme.</p>
  </section>
  <div class="pills">${[['all', 'Todos'], ['got', 'Conseguidos'], ['todo', 'Por conseguir']].map(([k, l]) => `<button class="pill ${achFilter === k ? 'on' : ''}" data-achf="${k}">${l}</button>`).join('')}</div>
  ${lists.map(([c, list]) => {
    const shown = list.filter(keep);
    if (!shown.length) return '';
    const n = list.filter(a => s.earned[a.id]).length;
    const open = firstOpen; firstOpen = false;
    return acc('ach_' + c, c, `<div class="achs">${shown.map(a => {
      const ok = !!s.earned[a.id];
      return `<div class="ach ${ok ? 'got' : 'locked'}"><div class="i">${ok ? a.icon : '🔒'}</div><b>${esc(a.title)}</b><small>${ok ? '+' + a.xp + ' XP' : esc(a.hint)}</small></div>`;
    }).join('')}</div>`, { open, hint: `${n}/${list.length}` });
  }).join('')}`;
}

function viewYo() {
  const s = S.get(), now = Date.now(), p = s.profile, demo = S.isDemo();
  const best = s.attempts.reduce((a, t) => Math.max(a, t.ms), 0);
  const lv = E.levelFromXp(E.totalXp(s, now));
  return `<div class="top"><h1>Yo</h1></div>
  <section class="card hero" style="text-align:left">
    <div class="grid2">
      <div><b style="font-size:24px">Nivel ${lv.level}</b><div class="muted small">${lv.name} · ${num(E.totalXp(s, now))} XP</div></div>
      <div><b style="font-size:24px">${E.formatDuration(Math.max(best, E.elapsedMs(s, now)), true)}</b><div class="muted small">mejor racha</div></div>
      <div><b style="font-size:24px">${s.attempts.length}</b><div class="muted small">recaídas superadas</div></div>
      <div><b style="font-size:24px">${s.breaths}</b><div class="muted small">rondas de respiración</div></div>
    </div>
  </section>

  ${acc('razones', '💚 Mis razones', `<div id="reasons">${s.reasons.map((r, i) => `<span class="chip">${esc(r)}<button data-delreason="${i}" aria-label="Quitar">✕</button></span>`).join('') || '<p class="muted">Escribe por qué dejas de fumar. Te las mostraré cuando pulses SOS.</p>'}</div>
    <div class="row" style="margin-top:8px"><input id="reason-in" placeholder="Ej.: poder correr con mis hijos" maxlength="120"><button class="btn small" id="reason-add">Añadir</button></div>`, { open: true })}

  ${acc('habit', '🚬 Mi hábito', `<div class="grid2">
      <div><label>Cigarrillos al día</label><input type="number" id="p-cigs" min="1" value="${p.cigsPerDay}"></div>
      <div><label>Por cajetilla</label><input type="number" id="p-size" min="1" value="${p.packSize}"></div>
      <div><label>Precio cajetilla</label><input type="number" id="p-price" min="0" step="0.1" value="${p.packPrice}"></div>
      <div><label>Moneda</label><input id="p-cur" maxlength="4" value="${esc(p.currency)}"></div>
      <div><label>Años fumando</label><input type="number" id="p-years" min="0" max="80" value="${p.years || 0}"></div>
    </div>
    <label>Último cigarrillo (inicio de la racha)</label>
    <input type="datetime-local" id="p-quit" value="${toLocalInput(s.quitAt)}" max="${toLocalInput(now)}">
    <label>Cigarros que quedaban en el paquete al dejarlo</label>
    <input type="number" id="p-left" min="0" value="${s.packLeft || 0}">
    <p class="muted small">0 si lo habías terminado: así, el primer paquete que no compras ya cuenta entero como ahorro.</p>
    <button class="btn ghost" id="p-save" style="margin-top:12px">Guardar cambios</button>`)}

  ${acc('slipbox', '🌱 Si has fumado', `<p class="muted">Regístralo sin culpa: no pierdes XP, logros ni tu mejor racha, solo se reinicia el reloj de la nicotina.</p>
    <button class="btn danger" id="slip">He fumado…</button>`)}

  ${s.attempts.length ? acc('historial', '🗓️ Historial', s.attempts.slice().reverse().map(a =>
    `<div class="row" style="padding:6px 0"><span class="grow">${new Date(a.start).toLocaleDateString('es-ES')}</span><b>${E.formatDuration(a.ms, true)}</b></div>${(a.triggers || []).length ? `<div class="muted small">${a.triggers.map(k => { const t = SLIP_TRIGGERS.find(x => x.k === k); return t ? `${t.icon} ${esc(t.label)}` : ''; }).filter(Boolean).join(' · ')}</div>` : ''}${a.why ? `<div class="muted small">${esc(a.why)}</div>` : ''}`).join(''), { hint: `${s.attempts.length}` }) : ''}

  ${acc('ajustes', '⚙️ Ajustes', `<div class="row"><span class="grow">Notificaciones</span><button class="btn small ghost" id="notif">${s.notif ? 'Activadas' : 'Activar'}</button></div>
    <div class="row" style="margin-top:10px"><span class="grow">Reflexiones de fe (pasajes bíblicos)</span><button class="btn small ghost" id="faith">${s.showFaith ? 'Activadas' : 'Ocultas'}</button></div>
    <div class="row" style="margin-top:10px"><span class="grow">Efectos animados del personaje<div class="muted small">Apágalos para ahorrar batería. Se apagan solos con batería baja.</div></span><button class="btn small ghost" id="fx">${s.fxOff ? 'Apagados' : 'Activados'}</button></div>`)}

  ${demo ? '' : acc('datos', '💾 Mis datos', `<div class="row"><button class="btn small ghost grow" id="export">Exportar copia</button><button class="btn small ghost grow" id="import">Importar</button></div>
    <div class="row" style="margin-top:10px"><span class="grow muted small">${S.backupInfo() ? `Copia interna automática: ${fdate(S.backupInfo().t)}` : 'Aún no hay copia interna'}</span><button class="btn small ghost" id="restore">Recuperar</button></div>
    <button class="btn small danger" id="wipe" style="margin-top:10px">Borrar todo</button>`)}

  ${acc('ayuda', '❓ Ayuda y acerca de', `<div class="row"><button class="btn small ghost grow" id="tutorial">Ver presentación</button>${demo ? '' : '<button class="btn small ghost grow" id="demo-start">Modo ejemplo</button>'}</div>
    <p class="muted small" style="margin-top:12px">Versión: build ${buildInfo.build || 'dev'}${buildInfo.sha ? ' · ' + esc(String(buildInfo.sha).slice(0, 7)) : ''}${isNative() ? '' : ' · web'}</p>
    <p class="muted small">Datos de salud: OMS, CDC, American Cancer Society y American Heart Association; tiempos orientativos. Esta app no sustituye el consejo médico. Si quieres apoyo farmacológico (parches, vareniclina…), consúltalo con tu médico.</p>`)}`;
}

function retroRange(now) {
  if (retro.k === 'custom') {
    const f = retro.from ? new Date(retro.from + 'T00:00:00').getTime() : now - 365 * E.DAY;
    const t = retro.to ? new Date(retro.to + 'T23:59:59').getTime() : now;
    return [f, t];
  }
  if (retro.k === 'all') return [0, now];
  return [now - { m1: 30, m3: 91, m6: 182, y1: 365 }[retro.k] * E.DAY, now];
}

function retroCols(lost, gained, labels) {
  const row = (ic, v, l) => `<div class="rrow"><span>${ic}</span><b>${v}</b><small>${l}</small></div>`;
  const col = (cls, title, c, verbs) => `<div class="rcol ${cls}"><h4>${title}</h4>
    ${row('🚬', num(c.cigs), verbs[0])}${row('💸', money(c.money), verbs[1])}${row('⏱️', E.formatLife(c.hours * 60), verbs[2])}${row('❤️', E.formatLife(c.lifeMin), verbs[3])}</div>`;
  return `<div class="rcols">${col('lost', labels[0], lost, ['fumados', 'gastados', 'dedicadas a fumar', 'de vida perdida (est.)'])}${col('gain', labels[1], gained, ['evitados', 'ahorrados', 'recuperadas', 'de vida ganada (est.)'])}</div>`;
}

function bodyHealthHtml(ms) {
  const got = reached(ms), nx = upcoming(ms);
  const row = h => `<button class="quest" data-health="${h.id}"><span class="chk" style="border:0">${h.icon}</span><span class="t"><b>${esc(h.title)}</b>${(S.get().healthRead || {})[h.id] ? '' : ' <span class="new-b">Nueva</span>'}<span class="muted small" style="display:block">${AREAS[h.area].icon} ${AREAS[h.area].label}</span></span></button>`;
  return `<h2>Tu cuerpo, por áreas</h2>
    <section class="card">
      ${got.filter(h => !(S.get().healthRead || {})[h.id] && !h.quiet).length ? `<div class="small" style="margin-bottom:8px"><span class="new-b">${got.filter(h => !(S.get().healthRead || {})[h.id] && !h.quiet).length} nuevas</span> sin leer</div>` : ''}
      ${nx ? `<div class="muted small" style="margin-bottom:8px">Lo próximo: ${nx.icon} <b>${esc(nx.title)}</b> · en ${E.formatDuration(nx.min * 60000 - ms, true)}</div>` : ''}
      ${got.length ? got.map(row).join('') : '<p class="muted">Todavía no ha pasado el tiempo de la primera, pero tu cuerpo ya está trabajando. Vuelve en unos días.</p>'}
      <p class="muted small" style="margin-top:8px">Toca una para leer el detalle y su fuente. Los tiempos son orientativos: cada cuerpo va a su ritmo.</p>
    </section>`;
}

function carteraHtml(s, now, m) {
  const bal = E.balance(s, now), tm = E.timeBalance(s, now), F = E.formatLife, cur = esc(s.profile.currency);
  const log = walletLog(s), cats = INVEST_CATS.filter(c => !c.faith || s.showFaith);
  const when = x => new Date(x).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const row = x => {
    const what = x.kind === 'goal' ? `meta comprada · ${m(x.money)}` : x.kind === 'treat' ? `premio · ${m(x.money)}` : `tiempo reinvertido · ${F(x.min)}`;
    const undo = x.kind === 'treat' ? `<button class="btn small ghost" data-wundo="${x.id}">Deshacer</button>` : x.kind === 'time' ? `<button class="btn small ghost" data-invundo="${x.id}">Deshacer</button>` : '';
    return `<div class="row" style="padding:8px 0;border-top:1px solid var(--line)"><span style="font-size:22px">${x.icon}</span><span class="grow">${esc(x.title)}<div class="muted small">${what} · ${when(x.t)}</div></span>${undo}</div>`;
  };
  return `<div class="grid2" style="margin-bottom:10px">
      <section class="card hero" style="margin:0"><div class="muted small">Dinero</div><div style="font-size:28px;font-weight:900;color:var(--lime);margin:4px 0">${m(bal)}</div><div class="muted small">disponible</div></section>
      <section class="card hero" style="margin:0"><div class="muted small">Tiempo</div><div style="font-size:28px;font-weight:900;color:var(--lime);margin:4px 0">${F(tm)}</div><div class="muted small">por reinvertir</div></section>
    </div>
    <p class="muted small" style="margin:0 4px 10px">Esto es lo que has ganado sin fumar. Gástalo en algo que te haga bien: lo que elijas queda guardado y aparece en tu SOS, para recordarte lo que ya tienes.</p>
    <h2>Gastar dinero</h2>
    <section class="card">
      <div class="pills" style="flex-wrap:wrap">${TREATS.map((t, i) => `<button class="pill" data-treat="${i}">${t.icon} ${t.name}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px"><select id="w-icon" style="width:72px">${TREAT_ICONS.map(i => `<option>${i}</option>`).join('')}</select><input id="w-name" placeholder="¿En qué lo gastas?" maxlength="40"></div>
      <div class="row" style="margin-top:8px"><input id="w-amt" type="number" min="1" step="1" placeholder="Importe ${cur}"><button class="btn small" id="w-spend">Gastar</button></div>
      <p class="muted small" style="margin:8px 0 0">Para algo grande, usa <b>Metas</b>: te dice cuándo podrás permitírtelo.</p>
    </section>
    <h2>Gastar tiempo</h2>
    <section class="card">
      <p class="muted small" style="margin:0 0 8px">Tienes <b>${F(tm)}</b> sin estrenar. ¿Cuánto vas a dedicar, y a qué?</p>
      <div class="pills">${[10, 30, 60, 120].map(x => `<button class="pill ${invMin === x ? 'on' : ''}" data-invm="${x}">${x >= 60 ? x / 60 + ' h' : x + ' min'}</button>`).join('')}</div>
      <input id="w-tname" placeholder="Opcional: en qué (ej.: paseo con mi hija)" maxlength="40" style="margin-top:10px">
      <div class="grid2" style="margin-top:10px">${cats.map(c => `<button class="btn ghost" data-winv="${c.k}" style="display:block;text-align:center;padding:12px 8px;height:auto"><span style="display:block;font-size:24px">${c.icon}</span><b style="font-size:13px">${c.label}</b></button>`).join('')}</div>
    </section>
    <h2>Lo que te has dado</h2>
    <section class="card">${log.length ? log.slice(0, 30).map(row).join('') : '<p class="muted">Aún no has gastado nada. Cuando lo hagas, aquí verás tu historial, y tu SOS lo recordará.</p>'}</section>`;
}

function tiempoHtml(s, now) {
  const t = E.timeStats(s, now), p = s.profile, F = E.formatLife;
  const max = Math.max(t.pastMin, t.freedMin, t.investMin, 1);
  const bar = (label, min, color) => `<div class="row small"><span class="grow">${label}</span><b>${F(min)}</b></div><div class="bar" style="margin:4px 0 12px"><i style="width:${Math.max(min > 0 ? 2 : 0, min / max * 100).toFixed(1)}%;background:${color}"></i></div>`;
  const left = Math.max(0, t.pastMin - t.freedMin);
  const when = t.pastMin > 0 && t.dailyMin > 0 && left > 0 ? now + (left / t.dailyMin) * E.DAY : null;
  const cats = INVEST_CATS.filter(c => !c.faith || s.showFaith);
  const log = (s.timeInvest || []).slice(-5).reverse();
  const catOf = k => INVEST_CATS.find(c => c.k === k) || INVEST_CATS[0];
  return `
  <section class="card hero">
    <div class="muted">Tiempo recuperado</div>
    <div class="clock bignum" style="margin:6px 0"><div class="u"><b style="font-size:42px;color:var(--lime)">${F(t.freedMin)}</b></div></div>
    <div class="muted small">Cada cigarrillo se llevaba ~${E.SMOKE_MIN_PER_CIG} min (encenderlo, fumarlo y la pausa que lo rodeaba). Con ${p.cigsPerDay} al día son ${F(t.dailyMin)} de tu día.</div>
  </section>
  <section class="card">
    ${t.pastMin > 0 ? bar(`🚬 Lo que se llevó fumar (${p.years} ${p.years === 1 ? 'año' : 'años'})`, t.pastMin, '#b3263e') : ''}
    ${bar('🌿 Lo recuperado sin fumar', t.freedMin, 'var(--good)')}
    ${bar('🌱 Lo que ya has reinvertido', t.investMin, 'var(--blue)')}
    <p class="muted small">${when ? `A este ritmo habrás recuperado todo el tiempo de tus años de tabaco el <b>${fdate(when)}</b> (en ${fin(when, now)}).` : t.pastMin > 0 ? 'Ya has recuperado más tiempo del que te llevó fumar durante todos esos años.' : 'Indica tus años fumando en Yo › Mi hábito para comparar con el pasado.'}</p>
  </section>
  <h2>Reinvierte tu tiempo</h2>
  <section class="card">
    <p class="muted small" style="margin:0 0 8px">Cuando uses tu tiempo recuperado en algo que te hace bien, anótalo. Suma XP y logros de Tiempo, y aparece en tu SOS. Toca un área para registrar:</p>
    <div class="pills">${[10, 30, 60].map(m => `<button class="pill ${invMin === m ? 'on' : ''}" data-invm="${m}">${m} min</button>`).join('')}</div>
    <div class="grid2" style="margin-top:10px">${cats.map(c => `<button class="btn ghost" data-inv="${c.k}" style="display:block;text-align:center;padding:12px 8px;height:auto"><span style="display:block;font-size:24px">${c.icon}</span><b style="display:block">${c.label}</b><span class="muted small" style="display:block;font-weight:500">${c.hint}</span></button>`).join('')}</div>
    ${t.investMin ? `<div class="muted small" style="margin-top:12px">Llevas <b>${F(t.investMin)}</b> invertidas en ${t.investCats} ${t.investCats === 1 ? 'área' : 'áreas'}.</div>` : ''}
    ${log.map(x => { const c = catOf(x.cat); return `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span style="font-size:20px">${c.icon}</span><span class="grow small">${c.label} · ${x.min} min<div class="muted small">${fdate(x.t)}</div></span><button class="btn small ghost" data-invundo="${x.t}">Quitar</button></div>`; }).join('')}
  </section>
  <p class="muted small" style="margin:0 4px">Los ${E.SMOKE_MIN_PER_CIG} min por cigarrillo son un promedio orientativo; cada persona fuma a su ritmo.</p>`;
}

function retroHtml(s, now) {
  const chips = [['m1', '1 mes'], ['m3', '3 meses'], ['m6', '6 meses'], ['y1', '1 año'], ['all', 'Todo'], ['custom', 'A medida']];
  const [from, to] = retroRange(now);
  const b = E.periodBreakdown(s, from, to, now);
  const dd = ms => Math.round(ms / E.DAY);
  let body = '<p class="muted">No hay datos en ese periodo. Prueba con otro rango.</p>';
  if (b) {
    const sp = (b.smoking / b.total) * 100;
    let verdict;
    if (b.smoking === 0) verdict = `Todo el periodo libre de tabaco. Fumando habrías gastado <b>${money(b.wouldHave.money)}</b> y ${num(b.wouldHave.cigs)} cigarrillos. Eso es lo que has ganado.`;
    else if (b.free === 0) verdict = `En este periodo fumaste ${dd(b.smoking)} días: te costó <b>${money(b.lost.money)}</b>, ${num(b.lost.cigs)} cigarrillos y unas ${E.formatLife(b.lost.hours * 60)} de tu tiempo. Cada día libre cambia esta cuenta.`;
    else verdict = `Fumaste ${dd(b.smoking)} días (te costó <b>${money(b.lost.money)}</b>) y estuviste libre ${dd(b.free)} (te ahorraste <b>${money(b.gained.money)}</b>). Si hubieras fumado todo el periodo serían ${money(b.wouldHave.money)}: llevas libre el ${Math.round((b.free / b.total) * 100)} % de este periodo.`;
    body = `
      <div class="split"><i class="sm" style="width:${sp.toFixed(1)}%"></i><i class="fr" style="width:${(100 - sp).toFixed(1)}%"></i></div>
      <div class="row muted small" style="margin:6px 0 10px"><span class="grow">🚬 ${dd(b.smoking)} días fumando</span><span>🌿 ${dd(b.free)} días libre</span></div>
      ${retroCols(b.lost, b.gained, ['Lo perdido fumando', 'Lo ganado libre'])}
      <p style="margin-top:12px">${verdict}</p>
      <p class="muted small">${fdate(b.from)} → ${fdate(b.to)} · estimado con tu hábito actual (${s.profile.cigsPerDay} cig/día) y ~${E.SMOKE_MIN_PER_CIG} min por cigarrillo.</p>`;
  }
  const yr = E.yearComparison(s.profile), hist = E.smokingHistoryCost(s);
  return `
  <h2>Retrospectiva: perdido vs ganado</h2>
  <section class="card">
    <div class="row" style="flex-wrap:wrap;margin-bottom:10px">${chips.map(([k, l]) => `<button class="btn small ${retro.k === k ? '' : 'ghost'}" data-retro="${k}">${l}</button>`).join('')}</div>
    ${retro.k === 'custom' ? `<div class="grid2" style="margin-bottom:10px"><div><label style="margin-top:0">Desde</label><input type="date" id="rt-from" value="${retro.from}"></div><div><label style="margin-top:0">Hasta</label><input type="date" id="rt-to" value="${retro.to}" max="${new Date(now).toISOString().slice(0, 10)}"></div></div>` : ''}
    ${body}
  </section>
  <section class="card">
    <h3>Un año fumando vs un año libre</h3>
    ${retroCols(yr, yr, ['Fumando 1 año', 'Libre 1 año'])}
  </section>
  ${hist ? `<section class="card"><h3>Lo que te costó fumar (${s.profile.years} años)</h3>
    <p class="muted small">Estimación con tu consumo actual. No es para castigarte: es para ver lo que ya no volverás a pagar.</p>
    <div class="grid2"><div class="stat"><b>${num(hist.cigs)}</b><span>cigarrillos</span></div><div class="stat"><b>${money(hist.money)}</b><span>gastados</span></div>
    <div class="stat"><b>${E.formatLife(hist.hours * 60)}</b><span>dedicadas a fumar</span></div><div class="stat"><b>${E.formatLife(hist.lifeMin)}</b><span>de vida perdida (est.)</span></div></div></section>` : ''}`;
}

function openEval() {
  const s = S.get(), now = Date.now(), key = E.dateKey(now);
  const prev = s.evals[key] || {};
  const last = Object.values(s.evals).sort((a, b) => b.t - a.t)[0] || {};
  const days = E.elapsedMs(s, now) / E.DAY;
  openOverlay(`<div class="sos-top"><b style="font-size:20px">Mi autoevaluación</b><button class="btn small ghost" id="ev-close">Cerrar</button></div>
    <p class="muted">1 = muy mal · 5 = muy bien. Sé sincero: es para ti.</p>
    ${EVAL_METRICS.map(m => `<section class="card"><div class="row"><span style="font-size:26px">${m.icon}</span><b class="grow">${m.label}</b></div>
      <div class="moods" data-m="${m.k}">${[1, 2, 3, 4, 5].map(v => `<button class="mood ev-v ${(prev[m.k] || last[m.k]) === v ? 'sel' : ''}" data-v="${v}" style="font-size:20px;font-weight:800">${v}</button>`).join('')}</div>
      <div class="row muted small" style="margin-top:6px"><span class="grow">${m.low}</span><span>${m.high}</span></div>
      <div class="muted small" style="margin-top:6px">${m.hint(days)}</div></section>`).join('')}
    <button class="btn" id="ev-save">Guardar</button>`);
  const vals = {};
  EVAL_METRICS.forEach(m => { vals[m.k] = prev[m.k] || last[m.k] || 0; });
  document.querySelectorAll('.moods[data-m]').forEach(g => g.querySelectorAll('.ev-v').forEach(b => b.onclick = () => {
    vals[g.dataset.m] = +b.dataset.v;
    g.querySelectorAll('.ev-v').forEach(x => x.classList.toggle('sel', x === b));
  }));
  document.getElementById('ev-close').onclick = closeOverlay;
  document.getElementById('ev-save').onclick = () => {
    if (Object.values(vals).some(v => !v)) { toast('Puntúa los cuatro aspectos'); return; }
    const isNew = !s.evals[key];
    S.update(st => { st.evals[key] = { ...vals, t: Date.now() }; });
    closeOverlay();
    if (isNew) addEventXp(20, 'autoevaluación');
    checkProgress(); render();
  };
}

/* ---------- eventos por vista ---------- */
function goHabit() { tab = 'yo'; accState.habit = true; render(); setTimeout(() => { const h = document.querySelector('[data-acc="habit"]'); if (h) h.scrollIntoView(); }, 0); }

function exitDemoMode() {
  S.exitDemo(); demoDay = null;
  S.update(s => { s.onboarded = true; });
  tab = 'hoy'; render(); window.scrollTo(0, 0);
}

function startDemoMode() {
  demoFaith = S.get().showFaith; demoDay = 21; showOb = false;
  S.enterDemo(demoState(demoDay, Date.now(), demoFaith));
  tab = 'hoy'; render(); window.scrollTo(0, 0);
}

const bindView = {
  progreso() {
    on('eval-open', openEval);
    document.querySelectorAll('[data-reread]').forEach(b => b.onclick = () => openReflectionById(b.dataset.reread));
    document.querySelectorAll('[data-delmood]').forEach(b => b.onclick = () => { S.update(s => { s.moods = (s.moods || []).filter(m => m.t !== +b.dataset.delmood); }); render(); });
    document.querySelectorAll('[data-health]').forEach(b => b.onclick = () => openReflectionById(b.dataset.health));
    document.querySelectorAll('[data-idother]').forEach(b => b.onclick = () => { identOffset++; render(); });
    const ps = document.getElementById('pan-scroll'); if (ps) ps.scrollLeft = ps.scrollWidth;
    document.querySelectorAll('[data-pday]').forEach(b => b.onclick = () => {
      const [key, st, lv] = b.dataset.pday.split('|'); const [y, m, d] = key.split('-').map(Number);
      const txt = st === 'slip' ? 'Recaída: un día para aprender' : st === 'free' ? `Sin fumar${lv > 3 ? ' · racha larga' : ''}` : st === 'future' ? 'Todavía no ha llegado' : 'Sin datos';
      const info = document.getElementById('pan-info'); if (info) info.textContent = `${new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}: ${txt}.`;
    });
  },
  dinero() {
    const $ = id => document.getElementById(id);
    document.querySelectorAll('[data-proj]').forEach(b => b.onclick = () => { projDays = +b.dataset.proj; keepScroll(); });
    document.querySelectorAll('[data-invm]').forEach(b => b.onclick = () => { invMin = +b.dataset.invm; keepScroll(); });
    document.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => {
      const min = invMin;
      S.update(st => { st.timeInvest.push({ t: Date.now(), cat: b.dataset.inv, min }); });
      addEventXp(Math.max(2, Math.round(min / 5)), 'tiempo invertido'); checkProgress(); keepScroll();
    });
    document.querySelectorAll('[data-treat]').forEach(b => b.onclick = () => {
      const t = TREATS[+b.dataset.treat];
      $('w-name').value = t.name; $('w-amt').value = t.price; $('w-icon').value = t.icon;
      document.querySelectorAll('[data-treat]').forEach(x => x.classList.toggle('on', x === b));
    });
    on('w-spend', () => {
      const name = $('w-name').value.trim(), amount = +$('w-amt').value, st0 = S.get();
      if (!name || !(amount > 0)) { toast('Pon en qué y cuánto'); return; }
      if (amount > E.balance(st0, Date.now()) + 1e-9) { toast('No te llega: te faltan ' + (amount - E.balance(st0, Date.now())).toFixed(2) + ' ' + st0.profile.currency); return; }
      S.update(st => { st.wallet.push({ id: 'w' + Date.now(), t: Date.now(), name, icon: $('w-icon').value, amount }); });
      addEventXp(5, 'premio'); confetti(); toast('Disfrútalo: te lo has ganado'); checkProgress(); render();
    });
    document.querySelectorAll('[data-wundo]').forEach(b => b.onclick = () => { S.update(st => { st.wallet = st.wallet.filter(w => w.id !== b.dataset.wundo); }); render(); });
    document.querySelectorAll('[data-winv]').forEach(b => b.onclick = () => {
      const min = invMin, st0 = S.get();
      if (min > E.timeBalance(st0, Date.now()) + 1e-9) { toast('Todavía no tienes tanto tiempo sin estrenar'); return; }
      const name = $('w-tname').value.trim();
      S.update(st => { st.timeInvest.push({ t: Date.now(), cat: b.dataset.winv, min, ...(name ? { name } : {}) }); });
      addEventXp(Math.max(2, Math.round(min / 5)), 'tiempo invertido'); checkProgress(); keepScroll();
    });
    document.querySelectorAll('[data-invundo]').forEach(b => b.onclick = () => { S.update(st => { st.timeInvest = st.timeInvest.filter(x => String(x.t) !== b.dataset.invundo); }); keepScroll(); });
    on('go-habit', goHabit);
    on('g-add', () => {
      const name = $('g-name').value.trim(), price = +$('g-price').value;
      if (!name || !(price > 0)) { toast('Pon nombre y precio'); return; }
      S.update(st => { st.goals.push({ id: 'g' + Date.now(), name, price, icon: $('g-icon').value }); });
      checkProgress(); render();
    });
    document.querySelectorAll('[data-gdel]').forEach(b => b.onclick = () => { if (confirm('¿Quitar esta meta?')) { S.update(st => { st.goals = st.goals.filter(g => g.id !== b.dataset.gdel); }); render(); } });
    document.querySelectorAll('[data-gup]').forEach(b => b.onclick = () => {
      S.update(st => {
        const idx = st.goals.findIndex(g => g.id === b.dataset.gup);
        let j = idx - 1; while (j >= 0 && st.goals[j].boughtAt) j--;
        if (j >= 0) [st.goals[idx], st.goals[j]] = [st.goals[j], st.goals[idx]];
      }); render();
    });
    document.querySelectorAll('[data-gbuy]').forEach(b => b.onclick = () => {
      const g = S.get().goals.find(x => x.id === b.dataset.gbuy);
      if (!g || !confirm(`¿Comprar «${g.name}» por ${g.price} ${S.get().profile.currency}? Se descuenta de tu saldo.`)) return;
      S.update(st => { st.goals.find(x => x.id === g.id).boughtAt = Date.now(); });
      addEventXp(30, 'meta comprada'); confetti(); checkProgress(); render();
    });
    document.querySelectorAll('[data-gundo]').forEach(b => b.onclick = () => { S.update(st => { delete st.goals.find(g => g.id === b.dataset.gundo).boughtAt; }); render(); });
    if ($('calc-date')) {
      const cur = esc(S.get().profile.currency);
      const calcDate = () => {
        const v = $('calc-date').value; if (!v) { $('calc-date-out').innerHTML = ''; return; }
        const ts = new Date(v + 'T12:00:00').getTime(), b = E.projectBalance(S.get(), Date.now(), ts);
        $('calc-date-out').innerHTML = `El ${fdate(ts)} tendrás <b>${b.toFixed(0)} ${cur}</b> disponibles (+${(b - E.balance(S.get(), Date.now())).toFixed(0)} desde hoy).`;
      };
      const calcAmt = () => {
        const a = +$('calc-amt').value; if (!(a > 0)) { $('calc-amt-out').innerHTML = ''; return; }
        const ts = E.dateForAmount(S.get(), Date.now(), a);
        $('calc-amt-out').innerHTML = ts ? (ts <= Date.now() ? 'Ya los tienes.' : `Los tendrás el <b>${fdate(ts)}</b> (en ${fin(ts, Date.now())}).`) : 'No es posible con tu ahorro actual.';
      };
      $('calc-date').oninput = calcDate; $('calc-amt').oninput = calcAmt; calcDate();
    }
    document.querySelectorAll('[data-retro]').forEach(b => b.onclick = () => { retro.k = b.dataset.retro; keepScroll(); });
    if ($('rt-from')) { $('rt-from').onchange = () => { retro.from = $('rt-from').value; keepScroll(); }; $('rt-to').onchange = () => { retro.to = $('rt-to').value; keepScroll(); }; }
    if (sub.dinero === 'retro' && !S.get().retro && E.elapsedMs(S.get(), Date.now()) >= 7 * E.DAY) { S.update(st => { st.retro = true; }); checkProgress(); }
  },
  logros() {
    document.querySelectorAll('[data-achf]').forEach(b => b.onclick = () => { achFilter = b.dataset.achf; keepScroll(); });
  },
  hoy() {
    document.querySelectorAll('[data-dtab]').forEach(b => b.onclick = () => { dayTab = b.dataset.dtab; keepScroll(); });
    document.querySelectorAll('[data-refl]').forEach(b => b.onclick = () => { const sl = findSlotByKey(b.dataset.refl) || todaySlots().find(x => x.key === b.dataset.refl); if (sl) openReflection(sl); });
    document.querySelectorAll('[data-quest]').forEach(b => b.onclick = () => {
      const key = E.dateKey(Date.now()), id = b.dataset.quest;
      const cur = S.get().quests[key];
      if (cur && cur.ids[id]) return;
      S.update(s => {
        const q = s.quests[key] || (s.quests[key] = { ids: {}, done: 0, bonus: false });
        q.ids[id] = true; q.done++;
      });
      addEventXp(10, 'misión');
      if (S.get().quests[key].done === 3 && !S.get().quests[key].bonus) {
        S.update(s => { s.quests[key].bonus = true; });
        addEventXp(20, '¡día perfecto!'); confetti();
      }
      dayTab = null;
      checkProgress(); render();
    });
    document.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => openMoodSheet({ mood: +b.dataset.mood }));
    on('nudge-go', () => openMoodSheet({}));
    on('nudge-later', () => { S.update(s => { s.moodSnooze = Date.now() + 2 * 3600000; }); render(); });
    document.querySelectorAll('[data-gosub]').forEach(b => b.onclick = () => { sub.progreso = b.dataset.gosub; tab = 'progreso'; render(); window.scrollTo(0, 0); });
  },
  yo() {
    const $ = id => document.getElementById(id);
    on('reason-add', () => {
      const v = $('reason-in').value.trim();
      if (!v) return;
      S.update(s => { s.reasons.push(v); });
      checkProgress(); render();
    });
    document.querySelectorAll('[data-delreason]').forEach(b => b.onclick = () => { S.update(s => { s.reasons.splice(+b.dataset.delreason, 1); }); render(); });
    on('p-save', () => {
      const q = new Date($('p-quit').value).getTime();
      S.update(s => {
        s.profile = { ...s.profile,
          cigsPerDay: Math.max(1, +$('p-cigs').value || 20), packSize: Math.max(1, +$('p-size').value || 20),
          packPrice: Math.max(0, +$('p-price').value || 0), currency: $('p-cur').value.trim() || '€', years: Math.max(0, +$('p-years').value || 0) };
        s.packLeft = Math.max(0, Math.floor(+$('p-left').value) || 0);
        if (q && q <= Date.now() && q !== s.quitAt) { s.quitAt = q; s.seen = {}; E.milestoneState(s, Date.now()).done.forEach(m => { s.seen[m.id] = true; }); }
      });
      rescheduleAll();
      toast('Guardado'); render();
    });
    on('slip', openSlip);
    on('fx', () => {
      S.update(st => { st.fxOff = !st.fxOff; });
      fxState.off = !!S.get().fxOff;
      document.querySelectorAll('#char-mount img.avatar-img, #char-mount canvas.avatar-fx').forEach(n => n.remove());
      render();
    });
    on('faith', () => { S.update(st => { st.showFaith = !st.showFaith; }); rescheduleAll(); render(); });
    on('notif', async () => {
      if (S.isDemo()) { toast('En el modo ejemplo no se activan notificaciones'); return; }
      if (!isNative()) { toast('Las notificaciones funcionan en la app Android'); return; }
      const ok = await askNotifPermission();
      S.update(s => { s.notif = ok; });
      if (ok) { lastSchedSig = null; await rescheduleAll(); }
      toast(ok ? 'Notificaciones activadas' : 'Permiso denegado'); render();
    });
    on('export', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([S.exportJson()], { type: 'application/json' }));
      a.download = `quitpal-copia-${E.dateKey(Date.now())}.json`; a.click();
    });
    on('import', () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json';
      i.onchange = async () => {
        try { S.replaceAll(JSON.parse(await i.files[0].text())); toast('Copia importada'); render(); }
        catch { toast('Archivo no válido'); }
      };
      i.click();
    });
    on('restore', () => {
      if (!S.backupInfo()) { toast('Aún no hay copia interna'); return; }
      if (confirm('¿Recuperar la copia interna? Sustituye tus datos actuales.')) { if (S.restoreBackup()) { toast('Copia recuperada'); rescheduleAll(); render(); } else toast('No se pudo recuperar'); }
    });
    on('wipe', () => {
      if (confirm('¿Borrar TODOS tus datos? No se puede deshacer.')) { S.replaceAll({}); rescheduleAll(); render(); }
    });
    on('tutorial', () => { showOb = true; obStep = 0; render(); window.scrollTo(0, 0); });
    on('demo-start', startDemoMode);
  },
};

/* ---------- presentación inicial ---------- */
function obSlides() {
  const perDay = E.dailySaving({ cigsPerDay: 20, packSize: 20, packPrice: 6 });
  return [
    { theme: 'lime', em: '🫁', title: 'Bienvenido a QuitPal', text: 'Dejar de fumar como una aventura: una cuenta atrás, logros y un personaje que evoluciona contigo.',
      opts: [['⏱️', 'Cuenta atrás en vivo', 'Cada minuto sin fumar suma'], ['🏆', 'Logros y niveles', 'Desde los primeros 10 minutos'], ['🧍', 'Un personaje que mejora', 'Crece con cada día sin humo']] },
    { theme: 'blue', em: '🫀', title: 'Tu cuerpo empieza a sanar enseguida', text: 'No hay que esperar meses: hay hitos desde los primeros minutos.',
      opts: [['❤️', '20 minutos', 'Pulso y tensión bajan'], ['🩸', '12 horas', 'Sangre sin monóxido'], ['👃', '2 días', 'Olfato y gusto mejoran'], ['🧠', '3 semanas', 'Fin de la dependencia física'], ['🧬', '66 días', 'El hábito deja de mandar']] },
    { theme: 'ink', char: true, title: 'Mira cómo evoluciona', text: 'Tu personaje mejora con los días y con tus hábitos. Toca una etapa para verlo.' },
    { theme: 'yellow', em: '💰', title: 'Lo que ahorras, a la vista', text: `Con 20 cigarrillos al día y la cajetilla a 6 €, ahorras ${perDay.toFixed(0)} € al día: unos ${(perDay * 365).toLocaleString('es-ES', { maximumFractionDigits: 0 })} € al año. Ponle metas y verás cuándo podrás permitírtelas.`,
      opts: [['🎯', 'Metas de compra', 'Cuándo tendrás el dinero'], ['📈', 'Proyecciones', 'A 1, 5 y 10 años']] },
    { theme: 'pink', em: '📖', title: 'Una reflexión al día', text: 'Lecturas breves sobre la mente y la adicción, con su nivel de evidencia, para construir tu fortaleza. Si quieres, también con pasajes bíblicos.', faith: true },
    { theme: 'olive', em: '🆘', title: 'Y cuando llegue un antojo…', text: 'El botón SOS te muestra tu propio progreso, frases que te retan y te animan, un temporizador y una respiración guiada. Un antojo dura 3–5 minutos.' },
    { theme: 'ink', final: true },
  ];
}

function renderOnboarding() {
  const sl = obSlides(), last = sl.length - 1;
  obStep = Math.max(0, Math.min(last, obStep));
  const o = sl[obStep], hasProfile = !!S.get().profile;
  let art;
  if (o.final) {
    art = `<div class="ob-card ink"><div class="em">🚀</div><h1>¿Cómo quieres empezar?</h1>
      <p>Puedes explorar la app con datos ficticios, sin comprometer nada, o empezar tu cuenta atrás ahora.</p>
      <div style="display:grid;gap:10px;margin-top:16px"><button class="btn good" id="ob-demo">👀 Explorar con datos de ejemplo</button>
      ${hasProfile ? '<button class="btn ghost" id="ob-close">Volver a la app</button>' : '<button class="btn ghost" id="ob-start">Empezar mi cuenta atrás</button>'}</div></div>`;
  } else if (o.char) {
    art = `<div class="ob-card ink"><div class="ob-char" id="ob-char"></div><h1>${o.title}</h1><p>${o.text}</p>
      <div class="pills" style="justify-content:center;margin:12px 0 0">${DEMO_DAYS.map(d => `<button class="pill ${obDay === d ? 'on' : ''}" style="${obDay === d ? 'background:var(--lime);color:var(--ink)' : 'background:#2a2820;color:#b9b39c'}" data-obday="${d}">${d === 1 ? '1 día' : d + ' días'}</button>`).join('')}</div>
      <p class="muted" style="text-align:center;margin-top:10px">Etapa: <b style="color:var(--on-ink)">${stageName(obDay)}</b></p></div>`;
  } else {
    art = `<div class="ob-card ${o.theme}"><div class="em">${o.em}</div><h1>${o.title}</h1><p>${o.text}</p>
      ${o.opts ? `<div class="opts">${o.opts.map(([i, t, d]) => `<div class="opt"><i>${i}</i><div>${t}<small>${d}</small></div></div>`).join('')}</div>` : ''}
      ${o.faith ? `<label class="switch-row"><input type="checkbox" id="ob-faith" ${S.get().showFaith ? 'checked' : ''}> Incluir reflexiones de fe (puedes cambiarlo luego)</label>` : ''}</div>`;
  }
  $app.innerHTML = `<div class="ob" id="ob">
    <div class="row" style="justify-content:flex-end;min-height:34px">${obStep < last ? '<button class="btn small ghost" id="ob-skip">Saltar</button>' : ''}</div>
    <div class="ob-art">${art}</div>
    <div class="ob-foot"><div class="dots">${sl.map((_, i) => `<i class="${i === obStep ? 'on' : ''}"></i>`).join('')}</div>
      ${obStep > 0 ? '<button class="btn small ghost" id="ob-back">Atrás</button>' : ''}${obStep < last ? '<button class="btn small" id="ob-next">Siguiente</button>' : ''}</div></div>`;
  const go = n => { obStep += n; renderOnboarding(); window.scrollTo(0, 0); };
  on('ob-next', () => go(1)); on('ob-back', () => go(-1));
  on('ob-skip', () => { obStep = last; renderOnboarding(); });
  on('ob-demo', startDemoMode);
  on('ob-start', () => { S.update(s => { s.onboarded = true; }); showOb = false; render(); });
  on('ob-close', () => { showOb = false; render(); });
  const fa = document.getElementById('ob-faith');
  if (fa) fa.onchange = () => S.update(s => { s.showFaith = fa.checked; });
  document.querySelectorAll('[data-obday]').forEach(b => b.onclick = () => { obDay = +b.dataset.obday; renderOnboarding(); });
  const ch = document.getElementById('ob-char');
  if (ch) mountAvatar(ch, obDay);
  let x0 = null;
  const ob = document.getElementById('ob');
  ob.ontouchstart = e => { x0 = e.touches[0].clientX; };
  ob.ontouchend = e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60 && !e.target.closest('input,button')) { if (dx < 0 && obStep < last) go(1); else if (dx > 0 && obStep > 0) go(-1); }
  };
}

/* ---------- configuración inicial ---------- */
function renderSetup() {
  const now = Date.now();
  $app.innerHTML = `<div class="setup">
    <h1>🫁 QuitPal</h1>
    <p class="sub">Tu cuenta atrás hacia la libertad, con logros desde el primer minuto. Tu cuerpo empieza a recuperarse a los 20 minutos: vamos a celebrarlo.</p>
    <section class="card">
      <div class="grid2">
        <div><label>Cigarrillos al día</label><input type="number" id="s-cigs" min="1" value="20"></div>
        <div><label>Por cajetilla</label><input type="number" id="s-size" min="1" value="20"></div>
        <div><label>Precio cajetilla</label><input type="number" id="s-price" min="0" step="0.1" value="6"></div>
        <div><label>Moneda</label><input id="s-cur" maxlength="4" value="€"></div>
        <div><label>Años fumando</label><input type="number" id="s-years" min="0" max="80" value="10"></div>
      </div>
      <label>¿Cuándo fue tu último cigarrillo?</label>
      <input type="datetime-local" id="s-quit" value="${toLocalInput(now)}" max="${toLocalInput(now)}">
      <p class="muted small">Si es ahora mismo, deja la hora tal cual.</p>
      <label>Cigarros que quedaban en tu paquete al dejarlo</label>
      <input type="number" id="s-left" min="0" value="0">
      <p class="muted small">0 si lo habías terminado: así, el primer paquete que no compras ya cuenta entero como ahorro.</p>
      <label>Mi razón principal para dejarlo</label>
      <input id="s-reason" maxlength="120" placeholder="Ej.: quiero respirar bien y ahorrar">
    </section>
    <button class="btn" id="s-go">Empezar mi cuenta atrás</button>
    <button class="btn ghost" id="s-demo" style="margin-top:10px">👀 Explorar primero con datos de ejemplo</button>
    <button class="btn small ghost" id="s-intro" style="margin:10px auto 0;display:block">Ver la presentación</button>
  </div>`;
  on('s-demo', startDemoMode);
  on('s-intro', () => { showOb = true; obStep = 0; render(); });
  document.getElementById('s-go').onclick = async () => {
    const $ = id => document.getElementById(id);
    const q = Math.min(new Date($('s-quit').value).getTime() || Date.now(), Date.now());
    S.update(s => {
      s.profile = { cigsPerDay: Math.max(1, +$('s-cigs').value || 20), packSize: Math.max(1, +$('s-size').value || 20),
        packPrice: Math.max(0, +$('s-price').value || 0), currency: $('s-cur').value.trim() || '€', years: Math.max(0, +$('s-years').value || 0) };
      s.quitAt = q; s.packLeft = Math.max(0, Math.floor(+$('s-left').value) || 0); s.seen = {}; s.onboarded = true;
      E.milestoneState(s, Date.now()).done.forEach(m => { s.seen[m.id] = true; });
      const r = $('s-reason').value.trim(); if (r) s.reasons.push(r);
    });
    if (isNative()) { const ok = await askNotifPermission(); S.update(s => { s.notif = ok; }); }
    await rescheduleAll();
    celebrationQueue.push({ icon: '🚀', title: 'Empieza tu aventura', text: 'Cada minuto cuenta desde ahora. En 10 minutos tendrás tu primer hito, a los 20 tu corazón empieza a normalizarse. Usa SOS cuando aparezca un antojo.', xp: 0, kind: 'grit' });
    checkProgress();
    render();
  };
}

function renderRestart() {
  const s = S.get(), trig = (s.lastSlip && s.lastSlip.triggers) || [];
  const plans = trig.map(k => SLIP_TRIGGERS.find(x => x.k === k)).filter(Boolean).slice(0, 2);
  $app.innerHTML = `<div class="setup"><h1>Volvemos a empezar 💪</h1>
    <p class="sub">${esc(SLIP_MESSAGES[Math.floor(Math.random() * SLIP_MESSAGES.length)])}</p>
    <section class="card" style="text-align:left;margin-top:14px"><h3 style="margin:0 0 8px">Tu plan para las primeras 72 horas</h3>
      <p class="small"><b>1 · Hoy.</b> Tira los cigarros y encendedores que queden y cuéntaselo a una persona de confianza.</p>
      ${plans.length ? plans.map(t => `<p class="small"><b>2 · ${t.icon} ${esc(t.label)}.</b> ${esc(t.plan)}</p>`).join('') : '<p class="small"><b>2 · Tu disparador.</b> Anota qué la provocó en el próximo check-in; es lo que más ayuda el siguiente intento.</p>'}
      <p class="small"><b>3 · Cada antojo.</b> Dura 3–5 minutos: usa el botón SOS y deja que pase. La parte física baja desde el día 3.</p>
      ${s.showFaith ? '<blockquote class="verse" style="margin-top:10px">Por la misericordia de Jehová no hemos sido consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana: grande es tu fidelidad.<cite>Lamentaciones 3:22-23 · Reina-Valera 1909</cite></blockquote>' : ''}
    </section>
    <p class="muted small" style="margin-top:10px">Conservas tu XP, tus logros y tu mejor racha. Tu cuerpo ya conoce el camino.</p>
    <button class="btn" id="go" style="margin-top:14px">Empezar mi cuenta atrás ahora</button></div>`;
  document.getElementById('go').onclick = () => { startNow(); };
}

/* ---------- acompañamiento durante la recaída ---------- */
let relMsgIdx = 0;
const MSG_ICON = { ahora: '🌱', mente: '🧠', cuerpo: '🫁', balance: '⚖️', logro: '🏆', fe: '✝️', ayuda: '🩺' };

function relapseClockHtml(sum) {
  const t = E.formatDuration(sum.sinceLast);
  return [['d', t.d, 'días'], ['h', t.h, 'horas'], ['m', t.m, 'min'], ['s', t.s, 'seg']].map(([, v, l]) => `<div class="u"><b>${p2(v)}</b><span>${l}</span></div>`).join('');
}

function relapseNextHtml(sum, now) {
  const { next, prev, el } = sum.micro;
  if (!next) return '<div class="muted small">Has superado todos los hitos del primer año: tu cuerpo ya está en otra etapa.</div>';
  const from = prev ? prev.min : 0;
  const pct = Math.max(0, Math.min(1, (el - from) / (next.min - from)));
  return `<div class="muted small">Próximo hito desde tu último cigarro</div>
    <div class="row" style="margin-top:4px"><span style="font-size:22px">${next.icon}</span><b class="grow">${esc(next.title)}</b><span id="rl-next-in">${fin(sum.lastAt + next.min * 60000, now)}</span></div>
    <div class="bar" style="height:6px;margin-top:6px"><i id="rl-bar" style="width:${(pct * 100).toFixed(1)}%"></i></div>`;
}

function renderRelapse(quiet = false, prevHtml = null) {
  const s = S.get(), now = Date.now(), cur = s.profile ? s.profile.currency : '€';
  const sum = relapseSummary(s, now);
  const msgs = relapseMessages(s, sum, s.showFaith);
  const msg = msgs[relMsgIdx % msgs.length];
  const maxDay = Math.max(1, sum.baseline, ...sum.byDay.map(d => d.n));
  const dayLetter = ts => ['D', 'L', 'M', 'X', 'J', 'V', 'S'][new Date(ts).getDay()];
  const plans = sum.triggers.slice(0, 2);
  const prev = sum.prev;
  const stageLabel = sum.stage.id === 'momento' ? 'Un momento' : sum.stage.id === 'horas' ? 'Unas horas' : `Día ${sum.days} de la recaída`;
  const html = `<div class="rl">
    <section class="card dark rl-hero">
      <div class="hero-top"><span class="phase-chip" style="--c:#8fb4e8">🌱 Modo recaída</span><span class="muted small">${esc(stageLabel)}</span></div>
      <div class="rl-char" id="rl-char"></div>
      <h1 class="rl-h">Sigues aquí, y yo contigo.</h1>
      <p class="rl-sub">No eres tu recaída. El contador de tu cuerpo vuelve a correr desde el último cigarro.</p>
      <div class="clock" id="rl-clock">${relapseClockHtml(sum)}</div>
      <div class="stage">sin fumar desde el último cigarro</div>
      <div id="rl-next" style="margin-top:12px">${relapseNextHtml(sum, now)}</div>
      <button class="btn rl-back" id="rl-resume">🌅 Volver a dejarlo</button>
      <div class="rl-row"><button class="btn ghost" id="rl-sos">⏳ Tengo un antojo</button><button class="btn ghost" id="rl-cig">+1 He fumado</button></div>
      <p class="small" style="margin:8px 0 0;text-align:center"><button class="linkbtn" id="rl-cig-at" style="color:inherit">Fumé a otra hora</button></p>
    </section>

    <section class="card">
      <div class="row"><b class="grow" style="font-size:13px">${MSG_ICON[msg.kind] || '🌱'} Para este momento</b><button class="btn small ghost" id="rl-other">Otro</button></div>
      <p style="font-size:17px;line-height:1.45;margin:8px 0 0">${esc(msg.text)}</p>${msg.cite ? `<div class="muted small" style="margin-top:6px">${esc(msg.cite)}</div>` : ''}
    </section>

    <section class="card">
      <h3 style="margin:0 0 4px">Hoy, sin juicio</h3>
      <div class="rl-today"><b>${sum.today}</b><span>${sum.today === 1 ? 'cigarro' : 'cigarros'} hoy · tu hábito era de ${sum.baseline}</span></div>
      <div class="rl-bars">${sum.byDay.map(d => `<div class="rl-bar"><i style="height:${Math.max(3, Math.round(d.n / maxDay * 48))}px" class="${d.n ? 'on' : ''}"></i><small>${dayLetter(d.ts)}</small><b>${d.n || ''}</b></div>`).join('')}</div>
      <p class="muted small">Menos también es camino, pero lo que cuenta de verdad es llegar a cero. ${sum.total > 1 ? '<button class="linkbtn" id="rl-undo">Deshacer el último</button>' : ''}</p>
    </section>

    ${patternCardHtml(sum, cur)}

    ${eventsHtml(s, sum)}

    ${walletCardHtml(sum, cur)}

    ${cardsHtml(s, sum, now)}

    <section class="card">
      <h3 style="margin:0 0 8px">El balance real</h3>
      <div class="rl-grid">
        <div><b>${sum.total}</b><span>${sum.total === 1 ? 'cigarro' : 'cigarros'}</span></div>
        <div><b>${money(sum.cost.money)}</b><span>gastados</span></div>
        <div><b>${sum.cost.hours.toFixed(sum.cost.hours < 10 ? 1 : 0)} h</b><span>de tu tiempo</span></div>
        <div><b>${E.formatLife(sum.cost.lifeMin)}</b><span>de vida (est.)</span></div>
      </div>
      <p class="muted small" style="margin-top:8px">Es lo que el cigarro te cobra por algo que no te da: el alivio es solo la abstinencia que él mismo creó. Si fumaras tu hábito completo un día más serían ${money(sum.dayCost.money)}.</p>
      <div style="margin-top:10px">
        <div class="muted small">Tu cuerpo desde el último cigarro</div>
        <div class="rl-meter"><span>CO en sangre</span><div class="bar"><i style="width:${(sum.co * 100).toFixed(0)}%"></i></div><b>${(sum.co * 100).toFixed(0)} %</b></div>
        <div class="rl-meter"><span>Nicotina</span><div class="bar"><i style="width:${(sum.nic * 100).toFixed(0)}%"></i></div><b>${(sum.nic * 100).toFixed(0)} %</b></div>
        <p class="muted small" style="margin-top:4px">Cada cigarro vuelve a subir ambos. Orientativo: vidas medias de ~5 h (CO) y ~2 h (nicotina).</p>
      </div>
    </section>

    ${prev ? `<section class="card next">
      <h3 style="margin:0 0 6px">Lo que lograste, y sigue siendo tuyo</h3>
      <p style="margin:0 0 8px">Tu última racha: <b>${E.formatDuration(prev.ms, true)}</b> sin fumar.</p>
      <div class="rl-grid dim">
        <div><b>${prev.cigs}</b><span>cigarros evitados</span></div>
        <div><b>${money(prev.money)}</b><span>ahorrados</span></div>
        <div><b>${prev.milestones}</b><span>hitos de salud</span></div>
        <div><b>${num(E.totalXp(s, now))}</b><span>XP conservados</span></div>
      </div>
      ${prev.top.length ? `<p class="small" style="margin:8px 0 0">${prev.top.map(m => `${m.icon} ${esc(m.title)}`).join(' · ')}</p>` : ''}
      <p class="small muted" style="margin:6px 0 0">Algunos efectos (el CO, el pulso) se revierten en horas; el cuerpo recupera rápido cuando vuelves.</p>
    </section>` : ''}

    <section class="card">
      <h3 style="margin:0 0 8px">Tu camino de vuelta</h3>
      ${sum.ladder.map(l => `<div class="step ${l.done ? 'done' : ''}"><span class="chk">${l.done ? '✓' : ''}</span><div><b>${l.icon} ${esc(l.label)}</b>${l.hint ? `<div class="muted small">${esc(l.hint)}</div>` : ''}</div></div>`).join('')}
      <p class="muted small" style="margin-top:8px">Puedes volver a dejarlo en cualquier momento. El contador arranca desde tu último cigarro: no pierdes ni un minuto.</p>
    </section>

    ${plans.length || s.reasons.length ? `<section class="card">
      ${plans.length ? `<h3 style="margin:0 0 6px">Lo que provocó la recaída</h3>${plans.map(t => `<p class="small"><b>${t.icon} ${esc(t.label)}.</b> ${esc(t.plan)}</p>`).join('')}` : ''}
      ${s.reasons.length ? `<h3 style="margin:10px 0 6px">Tus razones</h3>${s.reasons.slice(0, 4).map(r => `<p class="small" style="margin:4px 0">💚 ${esc(r)}</p>`).join('')}` : ''}
    </section>` : ''}
  </div><button class="sos" id="sos">SOS</button>${navHtml(['progreso'])}`;
  if (quiet && html === prevHtml) { lastHtml = prevHtml; return; }
  lastHtml = html;
  const oldChar = document.getElementById('rl-char');
  const keepChar = oldChar ? [...oldChar.childNodes] : [];
  $app.innerHTML = html;
  const rc = document.getElementById('rl-char');
  if (rc) { if (keepChar.length) rc.append(...keepChar); mountSprite(rc, relapseSpriteKey(sum)); }
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
  on('sos', openSos);
  on('rl-sos', openSos);
  on('rl-other', () => { relMsgIdx++; keepScroll(); });
  on('rl-undo', () => { S.update(st => { S.undoCig(st); }); rescheduleAll(); toast('Anotación deshecha'); keepScroll(); });
  on('rl-cig', () => {
    S.update(st => { S.logCig(st, Date.now()); });
    rescheduleAll(); vibrate(30);
    toast('Anotado, sin juicio. El contador vuelve a cero desde ahora.');
    keepScroll();
  });
  on('rl-cig-at', () => openCigAt(null));
  document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.ev.split(':'); if (k === 'cig') openCigAt(+i); else openPackEv(+i); });
  on('rl-resume', openResume);
  on('rl-pack', openPack);
  on('rl-undopack', () => { S.update(st => { S.undoPack(st); }); toast('Compra deshecha'); keepScroll(); });
  document.querySelectorAll('[data-rcard]').forEach(b => b.onclick = () => openRelapseCard(b.dataset.rcard));
}

const money0 = n => `${n.toFixed(Math.abs(n) < 100 ? 2 : 0)} ${S.get().profile ? S.get().profile.currency : '€'}`;

function patternCardHtml(sum, cur) {
  const pt = sum.pattern, wl = sum.wallet;
  if (!pt || pt.kind === 'estable' || sum.total < 2) return '';
  const m = patternMessage(pt, cur, { month: wl ? wl.keep.month : 0 });
  const kinds = { escalada: 'var(--pink)', golpe: 'var(--pink)', bajando: 'var(--lime)', tanteo: 'var(--yellow)' };
  const bg = kinds[pt.kind] || 'var(--card)';
  return `<section class="card" style="background:${bg};border-color:${bg};color:var(--ink)">
    <div class="row"><b class="grow">${m.icon} ${esc(m.title)}</b></div>
    <p style="margin:8px 0 0;line-height:1.45">${esc(m.text)}</p>
    ${pt.est ? `<p class="small" style="margin:6px 0 0;opacity:.75">Incluye ${pt.est} ${pt.est === 1 ? 'cigarro estimado' : 'cigarros estimados'}: corrige su hora en el registro para afinarlo.</p>` : ''}
  </section>`;
}

function walletCardHtml(sum, cur) {
  const wl = sum.wallet;
  if (!wl) return '';
  const rate = wl.rate < 10 ? wl.rate.toFixed(1).replace('.0', '') : Math.round(wl.rate);
  const delayed = wl.goals.filter(g => g.delayDays >= 0.5).sort((a, b) => b.delayDays - a.delayDays).slice(0, 3);
  return `<section class="card">
    <h3 style="margin:0 0 8px">Tu cartera y tus metas</h3>
    <div class="rl-grid">
      <div><b>${money0(wl.balance)}</b><span>en tu cartera ahora</span></div>
      <div><b>${wl.buyCount}</b><span>${wl.buyCount === 1 ? 'paquete comprado' : 'paquetes comprados'}${wl.buySpent ? ` · ${money0(wl.buySpent)}` : ''}</span></div>
    </div>
    <p class="muted small" style="margin:8px 0 0">Fumar un cigarro es un momento; comprar un paquete sale de lo que ya ahorraste y mueve tus metas. Anótalo para que la cartera sea honesta.</p>
    <div class="rl-row"><button class="btn ghost" id="rl-pack" style="color:var(--text);border-color:var(--text)">🛒 Compré un paquete</button>${wl.buyCount ? '<button class="btn ghost" id="rl-undopack" style="color:var(--text);border-color:var(--text)">Deshacer la última</button>' : ''}</div>
    ${delayed.length ? `<div style="margin-top:10px"><div class="muted small">Cuánto se alejan tus metas</div>${delayed.map(g => `<div class="row" style="padding:5px 0"><span style="font-size:20px">${esc(g.goal.icon || '🎯')}</span><span class="grow small">${esc(g.goal.name)}</span><b class="small">+${Math.round(g.delayDays)} ${Math.round(g.delayDays) === 1 ? 'día' : 'días'}</b></div>`).join('')}</div>` : ''}
    <div class="rl-grid" style="margin-top:10px">
      <div><b style="color:var(--accent)">−${money0(wl.keep.month)}</b><span>al mes si sigues a ~${rate} al día</span></div>
      <div><b>+${money0(wl.back.month)}</b><span>al mes si vuelves a dejarlo hoy</span></div>
    </div>
  </section>`;
}

function cardsHtml(s, sum, now) {
  const list = relapseCards(s, sum, now, s.showFaith);
  if (!list.length) return '';
  const open = list.filter(x => x.open), locked = list.filter(x => !x.open);
  const unread = open.filter(x => !x.read).length;
  const kindIc = { fe: '✝️', mente: '🧠', cuerpo: '🫁', dinero: '💰', ayuda: '🩺', logro: '🏆' };
  return `<section class="card">
    <div class="row"><h3 style="margin:0" class="grow">Fichas para este momento</h3>${unread ? `<span class="tag">${unread} ${unread === 1 ? 'nueva' : 'nuevas'}</span>` : ''}</div>
    ${open.map(x => `<button class="quest ${x.read ? 'done' : ''}" data-rcard="${x.card.id}"><span class="chk">${x.read ? '✓' : ''}</span><span class="t">${kindIc[x.card.kind] || '📄'} ${esc(x.card.title)}</span></button>`).join('')}
    ${locked.length ? `<div class="muted small" style="margin-top:8px">${locked.slice(0, 3).map(x => `🔒 ${esc(x.hint)}`).join('<br>')}</div>` : ''}
  </section>`;
}

const evTime = ts => new Date(ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function eventsHtml(s, sum) {
  const ev = relapseEvents(s);
  if (!ev.length) return '';
  const cur = s.profile ? s.profile.currency : '€';
  return `<section class="card">
    <h3 style="margin:0 0 4px">Tu registro</h3>
    <p class="muted small" style="margin:0 0 6px">${sum.exact} ${sum.exact === 1 ? 'cigarro exacto' : 'cigarros exactos'}${sum.estimated ? ` · ${sum.estimated} ${sum.estimated === 1 ? 'estimado' : 'estimados'} (~)` : ''}. Toca uno para corregir su hora o quitarlo.</p>
    <details${ev.length <= 6 ? ' open' : ''}><summary class="small" style="cursor:pointer">${ev.length} ${ev.length === 1 ? 'anotación' : 'anotaciones'}</summary>
    ${ev.map(e => `<button class="quest" data-ev="${e.kind}:${e.idx}" style="margin-top:6px"><span class="t">${e.kind === 'pack' ? `🛒 Paquete · ${esc(e.price.toFixed(2))} ${esc(cur)} · ${e.size} cig.` : `🚬 Cigarro${e.est ? ' · estimado' : ''}`}</span><span class="muted small">${e.est ? '~ ' : ''}${esc(evTime(e.t))}</span></button>`).join('')}
    </details>
  </section>`;
}

function openCigAt(idx) {
  const s = S.get(), r = s.relapse;
  if (!r) return;
  const now = Date.now(), editing = idx !== null && idx !== undefined;
  const cur = editing ? r.cigs[idx] : now;
  if (editing && cur === undefined) return;
  openOverlay(`<div class="modal-card">
    <div class="big-i">🚬</div>
    <h3 style="font-size:22px">${editing ? 'Corregir este cigarro' : 'Cigarro a otra hora'}</h3>
    <p class="muted small">Sin juicio: la hora exacta mantiene las estadísticas limpias.</p>
    <label style="text-align:left">¿A qué hora?</label>
    <input id="cg-at" type="datetime-local" value="${toLocalInput(cur)}" min="${toLocalInput(r.start)}" max="${toLocalInput(now)}">
    <button class="btn" id="cg-ok" style="margin-top:14px">${editing ? 'Guardar hora exacta' : 'Anotar'}</button>
    ${editing && r.cigs.length > 1 ? '<button class="btn danger" id="cg-del" style="margin-top:8px">Quitar este cigarro</button>' : ''}
    <button class="btn ghost" id="cg-cancel" style="margin-top:8px">Cancelar</button>
  </div>`);
  document.getElementById('cg-cancel').onclick = closeOverlay;
  const del = document.getElementById('cg-del');
  if (del) del.onclick = () => { S.update(st => { S.removeCig(st, idx); }); closeOverlay(); rescheduleAll(); toast('Cigarro quitado'); keepScroll(); };
  document.getElementById('cg-ok').onclick = () => {
    const at = new Date(document.getElementById('cg-at').value).getTime();
    if (!at || at > Date.now() + 60000) return toast('Pon una hora válida (no puede ser futura).');
    if (at < r.start) return toast('No puede ser anterior al inicio de la recaída.');
    S.update(st => { if (editing) S.editCig(st, idx, at); else S.logCig(st, at); });
    closeOverlay(); rescheduleAll(); toast(editing ? 'Hora corregida' : 'Anotado, sin juicio.'); keepScroll();
  };
}

function openPackEv(idx) {
  const s = S.get(), b = (s.relapseBuys || [])[idx];
  if (!b) return;
  const cur = s.profile ? s.profile.currency : '€';
  openOverlay(`<div class="modal-card">
    <div class="big-i">🛒</div>
    <h3 style="font-size:22px">Paquete comprado</h3>
    <p>${esc(b.price.toFixed(2))} ${esc(cur)} · ${b.size} cigarros<br><span class="muted small">${esc(evTime(b.t))}</span></p>
    <button class="btn danger" id="pe-del">Quitar esta compra</button>
    <button class="btn ghost" id="pe-cancel" style="margin-top:8px">Cerrar</button>
  </div>`);
  document.getElementById('pe-cancel').onclick = closeOverlay;
  document.getElementById('pe-del').onclick = () => { S.update(st => { S.removePack(st, idx); }); closeOverlay(); toast('Compra quitada'); keepScroll(); };
}

function openPack() {
  const s = S.get(), p = s.profile;
  if (!p || !s.relapse) return;
  openOverlay(`<div class="modal-card">
    <div class="big-i">🛒</div>
    <h3 style="font-size:22px">Anotar un paquete</h3>
    <p class="muted small">Sin juicio: es para que tu cartera y tus metas cuenten la verdad.</p>
    <label style="text-align:left">Precio (${esc(p.currency)})</label>
    <input id="pk-price" type="number" inputmode="decimal" min="0" step="0.05" value="${p.packPrice}">
    <label style="text-align:left;margin-top:10px">Cigarros por paquete</label>
    <input id="pk-size" type="number" inputmode="numeric" min="1" value="${p.packSize}">
    <label style="text-align:left;margin-top:10px">¿Cuándo lo compraste?</label>
    <input id="pk-at" type="datetime-local" value="${toLocalInput(Date.now())}" min="${toLocalInput(s.relapse.start)}" max="${toLocalInput(Date.now())}">
    <button class="btn" id="pk-ok" style="margin-top:14px">Anotar compra</button>
    <button class="btn ghost" id="pk-cancel" style="margin-top:8px">Cancelar</button>
  </div>`);
  document.getElementById('pk-cancel').onclick = closeOverlay;
  document.getElementById('pk-ok').onclick = () => {
    const price = +document.getElementById('pk-price').value || 0, size = +document.getElementById('pk-size').value || p.packSize;
    const at = new Date(document.getElementById('pk-at').value).getTime();
    if (!at || at > Date.now() + 60000) return toast('Pon la hora de la compra (no puede ser futura).');
    S.update(st => { S.logPack(st, Math.max(st.relapse.start, at), price, size); });
    closeOverlay();
    const wl = relapseSummary(S.get(), Date.now()).wallet;
    const top = wl.goals.filter(g => g.delayDays >= 0.5).sort((a, b) => b.delayDays - a.delayDays)[0];
    toast(`Anotado: −${money0(price)} de tu cartera.${top ? ` «${top.goal.name}» se aleja ${Math.round(top.delayDays)} d.` : ''}`);
    render();
  };
}

function openRelapseCard(id) {
  const s = S.get(), now = Date.now();
  const sum = relapseSummary(s, now);
  const item = sum && relapseCards(s, sum, now, s.showFaith).find(x => x.card.id === id);
  if (!item || !item.open) return;
  const c = item.card, verse = c.v && VERSES_BY_KEY(c.v);
  const read = !!(s.relapseRead || {})[c.id];
  openOverlay(`<div class="sos-top"><b style="font-size:18px">${esc(c.title)}</b><button class="btn small ghost" id="rc-close">Cerrar</button></div>
    <div class="card" style="margin-top:12px">
      ${verse ? `<blockquote class="verse">${esc(verse.text)}<cite>${esc(verse.ref)} · Reina-Valera 1909</cite></blockquote>` : ''}
      <p>${esc(c.body)}</p>
      <div class="practice"><b>Para ahora</b><br>${esc(c.practice)}</div>
      ${c.ev ? `<p class="muted small" style="margin-top:12px"><span class="tag">${esc(EVIDENCE[c.ev])}</span>${c.src ? ` · ${esc(c.src)}` : ''}</p>` : ''}
    </div>
    ${read ? '<p class="muted" style="text-align:center">✓ Ya la leíste</p>' : `<button class="btn good" id="rc-read">Leída · +${8 * E.xpMultiplier(s, now)} XP</button>`}`);
  document.getElementById('rc-close').onclick = closeOverlay;
  const rd = document.getElementById('rc-read');
  if (rd) rd.onclick = () => {
    S.update(st => { st.relapseRead = st.relapseRead || {}; st.relapseRead[c.id] = Date.now(); });
    closeOverlay();
    addEventXp(8, 'ficha leída');
    checkProgress(); render();
  };
}

function openResume() {
  const s = S.get(), now = Date.now(), r = s.relapse;
  if (!r) return;
  const since = now - r.lastAt;
  openOverlay(`<div class="modal-card">
    <div class="big-i">🌅</div>
    <h3 style="font-size:22px">Volver a dejarlo</h3>
    <p>Tu contador arrancará desde tu último cigarro y ya llevarás <b id="rs-pre">${E.formatDuration(since, true)}</b>. No pierdes ni un minuto.</p>
    <label style="text-align:left">¿Desde cuándo cuenta?</label>
    <input type="datetime-local" id="rs-at" value="${toLocalInput(r.lastAt)}" min="${toLocalInput(r.lastAt)}" max="${toLocalInput(now)}">
    <p class="muted small" style="text-align:left">Por defecto, desde tu último cigarro. Puedes mover la hora hacia delante si prefieres empezar más tarde.</p>
    <label style="text-align:left;margin-top:8px">Cigarros que te quedan en el paquete</label>
    <input type="number" id="rs-left" min="0" value="${packLeftGuess(s)}">
    <p class="muted small" style="text-align:left">Si lo terminaste, 0: el primer paquete que no compres contará entero como ahorro.</p>
    <button class="btn" id="rs-ok" style="margin-top:12px">Retomar mi contador</button>
    <button class="btn ghost" id="rs-cancel" style="margin-top:8px">Aún no</button>
  </div>`);
  document.getElementById('rs-cancel').onclick = closeOverlay;
  document.getElementById('rs-at').oninput = e => { const v = new Date(e.target.value).getTime(); if (v) document.getElementById('rs-pre').textContent = E.formatDuration(Math.max(0, Date.now() - v), true); };
  document.getElementById('rs-ok').onclick = () => {
    const v = new Date(document.getElementById('rs-at').value).getTime();
    const t = Date.now();
    S.update(st => {
      S.resumeFromRelapse(st, t, v || r.lastAt, +document.getElementById('rs-left').value);
      E.milestoneState(st, t).done.forEach(m => { st.seen[m.id] = true; });
    });
    const left = E.elapsedMs(S.get(), t);
    closeOverlay(); tab = 'hoy';
    celebrationQueue.push({ icon: '🌅', title: 'Otra vez en pie', text: `Retomaste tu contador: ya llevas ${E.formatDuration(left, true)} sin fumar. Volver es lo que hace fuerte a una racha.`, xp: 0, kind: 'grit' });
    rescheduleAll(); checkProgress(); render(); window.scrollTo(0, 0);
    if (!celebrationQueue.length) return;
    if ($ov.classList.contains('hidden') && !sosSession) showCelebration();
  };
}

function relapseTick() {
  const s = S.get();
  if (!s.relapse || s.quitAt) return;
  const now = Date.now(), sum = relapseSummary(s, now);
  const c = document.getElementById('rl-clock');
  const html = relapseClockHtml(sum);
  if (c && c.innerHTML !== html) c.innerHTML = html;
  const n = document.getElementById('rl-next-in');
  if (n && sum.micro.next) n.textContent = fin(sum.lastAt + sum.micro.next.min * 60000, now);
}

function startNow() {
  S.update(s => { s.quitAt = Date.now(); s.seen = {}; });
  rescheduleAll();
  tab = 'hoy'; render();
}

/* ---------- recaída ---------- */
function openSlip() {
  const s0 = S.get(), now0 = Date.now();
  const counts = {};
  s0.attempts.forEach(a => (a.triggers || []).forEach(k => { counts[k] = (counts[k] || 0) + 1; }));
  const topK = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const top = topK && SLIP_TRIGGERS.find(x => x.k === topK);
  const best = Math.max(s0.attempts.reduce((a, t) => Math.max(a, t.ms), 0), E.elapsedMs(s0, now0));
  const WHEN = [['Ahora mismo', 0], ['Hace 1 hora', 1], ['Hace 3 horas', 3], ['Ayer', 24]];
  const minAt = s0.quitAt ? ` min="${toLocalInput(s0.quitAt)}"` : '';
  const hide = 'display:none;';
  openOverlay(`<div class="modal-card">
    <div class="big-i">🌱</div>
    <h3 style="font-size:22px">Gracias por contarlo</h3>
    <p>No te dejo solo: abrimos el <b>modo recaída</b>. Cuenta lo que fumes sin juicio y vuelve cuando quieras, sin perder ni un minuto.</p>
    <p class="small" style="background:#dfecb4;color:var(--ink);border-radius:14px;padding:10px;text-align:left"><b>Lo que conservas:</b> ${num(E.totalXp(s0, now0))} XP · ${Object.keys(s0.earned).length} logros · mejor racha ${E.formatDuration(best, true)}</p>
    <label style="text-align:left">¿A qué hora fumaste el primero?</label>
    <div id="slip-when" style="display:flex;flex-wrap:wrap;gap:6px;text-align:left;margin-bottom:6px">${WHEN.map(([l, h]) => `<button type="button" class="chip" data-when="${h}" style="cursor:pointer">${l}</button>`).join('')}</div>
    <input type="datetime-local" id="slip-at" value="${toLocalInput(now0)}"${minAt} max="${toLocalInput(now0)}">
    <label style="text-align:left;margin-top:10px">¿Cuántos cigarros?</label>
    <input id="slip-n" type="number" inputmode="numeric" min="1" max="60" value="1">
    <div id="slip-lastbox" style="${hide}text-align:left">
      <label style="margin-top:10px;display:block">¿A qué hora fumaste el último?</label>
      <input type="datetime-local" id="slip-last" value="${toLocalInput(now0)}" max="${toLocalInput(now0)}">
      <p class="muted small" style="margin:6px 0 0">Los de en medio se reparten entre el primero y el último y quedan marcados como <b>estimados</b>. Luego puedes corregir cualquiera con su hora exacta.</p>
    </div>
    <label style="text-align:left;margin-top:10px;display:flex;gap:8px;align-items:center"><input type="checkbox" id="slip-pack" style="width:auto"> Compré un paquete (sale de tu cartera)</label>
    <div id="slip-packbox" style="${hide}text-align:left">
      <label style="margin-top:8px;display:block">Precio (${esc(s0.profile ? s0.profile.currency : '€')})</label>
      <input id="slip-price" type="number" inputmode="decimal" min="0" step="0.05" value="${s0.profile ? s0.profile.packPrice : ''}">
      <label style="margin-top:8px;display:block">Cigarros por paquete</label>
      <input id="slip-size" type="number" inputmode="numeric" min="1" value="${s0.profile ? s0.profile.packSize : 20}">
      <label style="margin-top:8px;display:block">¿Cuándo lo compraste?</label>
      <input type="datetime-local" id="slip-packat" value="${toLocalInput(now0)}"${minAt} max="${toLocalInput(now0)}">
    </div>
    <label style="text-align:left;margin-top:10px">¿Qué la provocó? (elige lo que encaje)</label>
    <div id="slip-trig" style="display:flex;flex-wrap:wrap;gap:6px;text-align:left">${SLIP_TRIGGERS.map(t => `<button type="button" class="chip" data-trig="${t.k}" style="cursor:pointer">${t.icon} ${esc(t.label)}</button>`).join('')}</div>
    ${top && counts[topK] > 1 ? `<p class="muted small" style="text-align:left">Tu disparador más repetido hasta ahora: ${top.icon} <b>${esc(top.label)}</b> (${counts[topK]} veces).</p>` : ''}
    <input id="slip-why" maxlength="140" placeholder="Si quieres, añade un detalle…" style="margin-top:8px">
    <button class="btn danger" id="slip-ok" style="margin-top:14px">Registrarlo y seguir juntos</button>
    <button class="btn ghost" id="slip-cancel" style="margin-top:8px">Cancelar, no he fumado</button>
  </div>`);
  const $i = id => document.getElementById(id);
  const parse = id => new Date($i(id).value).getTime();
  const syncBoxes = () => {
    $i('slip-lastbox').style.display = (+$i('slip-n').value || 1) > 1 ? 'block' : 'none';
    $i('slip-packbox').style.display = $i('slip-pack').checked ? 'block' : 'none';
  };
  $i('slip-n').oninput = syncBoxes;
  $i('slip-pack').onchange = () => { if ($i('slip-pack').checked) $i('slip-packat').value = $i('slip-at').value; syncBoxes(); };
  $i('slip-cancel').onclick = closeOverlay;
  document.querySelectorAll('[data-when]').forEach(b => b.onclick = () => {
    const at = Math.max(s0.quitAt || 0, Date.now() - (+b.dataset.when) * 3600000);
    $i('slip-at').value = toLocalInput(at);
    if ($i('slip-pack').checked) $i('slip-packat').value = toLocalInput(at);
    document.querySelectorAll('[data-when]').forEach(x => { const on = x === b; x.style.background = on ? 'var(--lime)' : ''; x.style.fontWeight = on ? '800' : ''; });
  });
  document.querySelectorAll('[data-trig]').forEach(b => b.onclick = () => { b.classList.toggle('sel'); b.style.background = b.classList.contains('sel') ? 'var(--lime)' : ''; b.style.fontWeight = b.classList.contains('sel') ? '800' : ''; });
  $i('slip-ok').onclick = () => {
    const nowT = Date.now();
    const why = $i('slip-why').value.trim();
    const triggers = [...document.querySelectorAll('[data-trig].sel')].map(b => b.dataset.trig);
    const n = Math.max(1, Math.min(60, Math.floor(+$i('slip-n').value) || 1));
    const at = parse('slip-at');
    if (!at || at > nowT + 60000) return toast('Pon la hora del primer cigarro (no puede ser futura).');
    if (s0.quitAt && at < s0.quitAt) return toast('El primero no puede ser anterior al inicio de tu racha.');
    let last = null;
    if (n > 1) {
      last = parse('slip-last');
      if (!last || last > nowT + 60000) return toast('Pon la hora del último cigarro (no puede ser futura).');
      if (last < at) return toast('El último no puede ser anterior al primero.');
    }
    let pack = null;
    if ($i('slip-pack').checked) {
      const pt = parse('slip-packat');
      if (!pt || pt > nowT + 60000) return toast('Pon la hora de la compra (no puede ser futura).');
      pack = { t: Math.max(at, pt), price: +$i('slip-price').value || 0, size: +$i('slip-size').value || (s0.profile ? s0.profile.packSize : 20) };
    }
    S.update(s => { S.beginRelapse(s, at, why, triggers, n, last); if (pack) S.logPack(s, pack.t, pack.price, pack.size); });
    relMsgIdx = 0;
    rescheduleAll();
    closeOverlay(); tab = 'hoy'; render(); window.scrollTo(0, 0);
  };
}

/* ---------- SOS: un "Wrapped" de tu progreso + herramientas para el antojo ---------- */
const sosTimerText = () => {
  const left = Math.max(0, sosSession.total - Math.round((Date.now() - sosSession.start) / 1000));
  return `⏱ ${p2(Math.floor(left / 60))}:${p2(left % 60)}`;
};

function stopBreath() { if (sosSession) { sosSession.btimers.forEach(clearTimeout); sosSession.btimers = []; } }

function closeSos() {
  if (!sosSession) return;
  stopBreath();
  sosSession.timers.forEach(clearInterval);
  sosSession.el.remove();
  sosSession = null;
}

function openSos() {
  if (sosSession) return;
  const s = S.get(), now = Date.now();
  const inRelapse = !!s.relapse && !s.quitAt;
  const deck = inRelapse ? relapseDeck(s) : phraseDeck(s, now);
  const base = inRelapse ? relapseSosSlides(s, now, deck) : wrappedSlides(s, now, deck);
  const rd = sosReadings(s, now, Math.random, inRelapse ? relapseSummary(s, now).sinceLast : E.elapsedMs(s, now));
  const slides = withReadings(base, rd.slides);
  S.update(st => { st.sosSeen = deck.ids(); st.sosRead = rd.ids; });
  const el = document.createElement('div');
  el.id = 'story';
  document.body.appendChild(el);
  sosSession = { start: now, total: 600, breaths: 0, timers: [], btimers: [], idx: 0, slides, deck, el };
  vibrate(40);
  drawStory();
  sosSession.timers.push(setInterval(() => { const t = document.getElementById('sos-timer'); if (t && sosSession) t.textContent = sosTimerText(); }, 500));
}

function storySlideHtml(sl) {
  if (sl.read) {
    const r = sl.read;
    return `<div class="story-kicker">${esc(sl.kicker)}</div><h2 class="story-rt">${esc(r.title)}</h2>
      ${r.verse ? `<blockquote class="story-verse">${esc(r.verse.text)}<cite>${esc(r.verse.ref)}</cite></blockquote>` : ''}
      <p class="story-rb">${esc(r.body)}</p>
      ${r.practice ? `<div class="story-phrase"><b>Ahora, prueba:</b> ${esc(r.practice)}</div>` : ''}
      ${r.src ? `<div class="story-src">${esc(r.src)}</div>` : ''}`;
  }
  if (sl.quote) return `<div class="story-kicker">${esc(sl.kicker)}</div><div class="story-quote">«${esc(sl.quote)}»</div>`;
  return `<div class="story-kicker">${esc(sl.kicker)}</div>
    <div class="story-big${/[\p{L}\p{N}]/u.test(sl.big) ? '' : ' emo'}">${esc(sl.big)}</div><div class="story-unit">${esc(sl.unit)}</div>
    ${sl.items && sl.items.length ? `<div class="story-items">${sl.items.map(([i, t, d]) => `<div class="story-item"><i>${esc(i)}</i><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}</div>` : ''}
    ${sl.text ? `<div class="story-text">${esc(sl.text)}</div>` : ''}
    ${sl.phrase ? `<div class="story-phrase">${esc(sl.phrase)}</div>` : ''}`;
}

function storyToolsHtml(sl) {
  return `<div class="story-kicker">${esc(sl.kicker)}</div>
    <div class="breath" id="breath">Prepárate</div>
    <button class="tipcard" id="sos-phrase">${esc(sl.quote)}</button>
    <div class="story-hint">Toca la frase para ver otra</div>
    ${acc('sosideas', 'Ideas para distraerte', DISTRACTIONS.map(d => `<div class="dist">${d}</div>`).join(''), { cls: 'mini' })}
    <button class="btn good" id="sos-won" style="margin-top:12px">Lo superé 💪</button>
    <button class="btn ghost" id="sos-slip" style="margin-top:8px">${S.get().relapse && !S.get().quitAt ? 'He fumado otro' : 'He fumado…'}</button>`;
}

function drawStory() {
  const ss = sosSession, sl = ss.slides[ss.idx], el = ss.el;
  stopBreath();
  el.className = `story ${sl.theme}`;
  el.innerHTML = `<div class="story-bars">${ss.slides.map((_, i) => `<i class="${i <= ss.idx ? 'on' : ''}"></i>`).join('')}</div>
    <div class="story-head"><span id="sos-timer">${sosTimerText()}</span><span>${ss.idx > 0 ? '<button id="story-back">‹</button> ' : ''}<button id="story-close">Cerrar</button></span></div>
    <div class="story-body">${sl.tools ? storyToolsHtml(sl) : storySlideHtml(sl) + '<div class="story-nav"><div data-go="-1"></div><div data-go="1"></div></div>'}</div>
    ${sl.tools ? '' : '<div class="story-hint">Toca a los lados para avanzar</div>'}`;
  const go = n => { const i = ss.idx + n; if (i < 0 || i >= ss.slides.length) return; ss.idx = i; vibrate(10); drawStory(); };
  const $ = id => document.getElementById(id);
  on('story-close', () => { closeSos(); render(); checkProgress(); });
  on('story-back', () => go(-1));
  el.querySelectorAll('[data-go]').forEach(d => d.onclick = () => go(+d.dataset.go));
  if (!sl.tools) return;

  $('sos-phrase').onclick = () => {
    sl.quote = sl.nextPhrase();
    S.update(st => { st.sosSeen = ss.deck.ids(); });
    $('sos-phrase').textContent = sl.quote;
    vibrate(10);
  };
  on('sos-slip', () => {
    if (S.get().relapse && !S.get().quitAt) { closeSos(); S.update(st => { S.logCig(st, Date.now()); }); rescheduleAll(); toast('Anotado, sin juicio. Sigo contigo.'); render(); return; }
    closeSos(); openSlip();
  });
  on('sos-won', () => {
    const sec = Math.round((Date.now() - ss.start) / 1000), br = ss.breaths;
    closeSos();
    S.update(st => { st.cravings.push({ t: Date.now(), sec }); st.breaths += br; });
    addEventXp(15 + Math.min(10, br * 2), 'antojo vencido');
    confetti(); vibrate([60, 40, 60]);
    toast(`¡Otro antojo vencido! Ya son ${S.get().cravings.length} 🔥`);
    checkProgress(); render();
    setTimeout(() => openMoodSheet({ ctx: 'sos', title: 'Lo superaste. ¿Cómo estás ahora?', urge: 0 }), 700);
  });

  // respiración 4 - 2 - 6 (solo mientras esta pantalla está visible)
  const breath = $('breath');
  const cycle = () => {
    if (!sosSession || sosSession.slides[sosSession.idx] !== sl) return;
    const T = (fn, ms) => ss.btimers.push(setTimeout(() => { if (sosSession && sosSession.slides[sosSession.idx] === sl) fn(); }, ms));
    breath.style.transition = 'transform 4s ease-in-out'; breath.textContent = 'Inspira'; breath.style.transform = 'scale(1.3)';
    T(() => { breath.textContent = 'Sostén'; }, 4000);
    T(() => { breath.style.transition = 'transform 6s ease-in-out'; breath.textContent = 'Espira'; breath.style.transform = 'scale(0.8)'; }, 6000);
    T(() => { ss.breaths++; cycle(); }, 12000);
  };
  ss.btimers.push(setTimeout(cycle, 800));
}


function tick() {
  const s = S.get();
  if (!s.profile || !s.quitAt) return;
  const now = Date.now(), el = E.elapsedMs(s, now);
  const set = (id, v) => { const n = document.getElementById(id); if (n && n.innerHTML !== v) n.innerHTML = v; };
  const t = E.formatDuration(el);
  set('clock', [['d', t.d, 'días'], ['h', t.h, 'horas'], ['m', t.m, 'min'], ['s', t.s, 'seg']]
    .map(([, v, l]) => `<div class="u"><b>${p2(v)}</b><span>${l}</span></div>`).join(''));
  const np = E.nextProgress(s, now), { next } = E.milestoneState(s, now);
  if (next) {
    set('next-count', E.formatDuration(np.remainingMs, true));
    const bar = document.getElementById('next-bar'); if (bar) bar.style.width = (np.pct * 100).toFixed(1) + '%';
  }
  const life = E.lifetimeMs(s, now);
  set('st-hours', num(life / 3600000));
  set('bal-live', money(E.balance(s, now)));
  set('st-cigs', num(E.cigsAvoided(life, s.profile)));
  set('st-money', money(E.savedMoney(s, now)));
  set('st-life', E.formatLife(E.lifeRegainedMin(life, s.profile)));
  const lv = E.levelFromXp(E.totalXp(s, now));
  set('lvl-n', String(lv.level)); set('lvl-xp', `${num(E.totalXp(s, now))} XP`);
  const lb = document.getElementById('lvl-bar'); if (lb) lb.style.width = (lv.pct * 100).toFixed(1) + '%';
}

/* Bucle de la interfaz: solo corre con la app a la vista (en segundo plano no hay temporizadores ni repintados).
   Las notificaciones las programa Android, no este bucle. */
let lastMinute = -1, lastCheck = 0, loopId = null;
function loop() {
  tick();
  relapseTick();
  const t = Date.now();
  if (t - lastCheck >= 10000) { lastCheck = t; checkProgress(); }
  const m = Math.floor(t / 60000);
  if (m !== lastMinute) {
    lastMinute = m;
    if ((tab === 'progreso' || tab === 'hoy' || S.get().relapse) && !showOb && $ov.classList.contains('hidden') && !sosSession && document.activeElement.tagName !== 'INPUT') {
      const y = window.scrollY; render(true); window.scrollTo(0, y);
    }
  }
}
function startLoop() { if (loopId === null && !document.hidden) loopId = setInterval(loop, 1000); }
function stopLoop() { if (loopId !== null) { clearInterval(loopId); loopId = null; } }
startLoop();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopLoop(); return; }
  lastCheck = Date.now(); checkProgress();
  if (!updateInfo && buildInfo) checkUpdate(buildInfo).then(u => { if (u && !updateInfo) { updateInfo = u; if (!sosSession) render(false, true); } });
  if (!sosSession) render(true);
  startLoop();
  rescheduleAll();
});

/* ---------- arranque ---------- */
(async () => {
  fxState.off = !!S.get().fxOff;
  buildInfo = await loadBuild();
  render();
  checkProgress();
  if ((S.get().quitAt || S.get().relapse) && isNative()) rescheduleAll();
  onNotificationTap(extra => {
    if (extra && extra.health) { closeSos(); showOb = false; tab = 'progreso'; sub.progreso = 'cuerpo'; render(); openReflectionById(extra.health); return; }
    if (extra && extra.refl) { closeSos(); showOb = false; tab = 'hoy'; render(); const sl = findSlotByKey(extra.refl); if (sl) openReflection(sl); }
  });
  updateInfo = await checkUpdate(buildInfo);
  if (updateInfo) render(false, true);
})();

