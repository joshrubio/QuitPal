import { MILESTONES, ACHIEVEMENTS, TIPS, DISTRACTIONS, MOODS, SLIP_MESSAGES, EVAL_METRICS, DOMAINS } from './data.js';
import * as E from './engine.js';
import * as S from './store.js';
import { cravingChart, ring, evalChart, projectionChart } from './visuals.js';
import { mountCharacter } from './character.js';
import { isNative, loadBuild, askNotifPermission, scheduleNotifications, onNotificationTap, checkUpdate } from './native.js';
import { FE, MENTE, EVIDENCE, slotsForDate, upcomingSlots } from './reflections.js';
import { VERSES } from './verses.js';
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
const kindIcon = k => (k === 'fe' ? '✝️' : '🧠');

function todaySlots() {
  const s = S.get(), now = Date.now();
  if (!s.quitAt) return [];
  let list = slotsForDate(new Date(now), s.quitAt, s.showFaith);
  if (!list.length) list = upcomingSlots(now, 2, s.quitAt, s.showFaith).slice(0, 1);
  return list;
}

function firstSentence(t, max = 110) {
  const m = /^[^.!?]*[.!?]/.exec(t);
  const x = m ? m[0] : t;
  return x.length > max ? x.slice(0, max - 1) + '…' : x;
}

async function rescheduleAll() {
  if (!isNative()) return;
  const s = S.get(), list = [];
  if (s.quitAt && s.profile) {
    const now = Date.now();
    MILESTONES.forEach((m, i) => {
      const at = s.quitAt + m.min * 60000;
      if (at > now + 5000 && at < now + 400 * 86400000) list.push({ id: 1000 + i, at, title: `${m.icon} ${m.title}`, body: m.text });
    });
    upcomingSlots(now, 7, s.quitAt, s.showFaith).forEach((sl, i) => {
      if (s.reflections[sl.key]) return;
      list.push({ id: 5000 + i, at: sl.at, title: `${kindIcon(sl.kind)} ${sl.title}`, body: sl.verse ? `${sl.verse.ref}: ${firstSentence(sl.body, 90)}` : firstSentence(sl.body), extra: { refl: sl.key } });
    });
  }
  await scheduleNotifications(list);
}

function findSlotByKey(key) {
  const s = S.get();
  if (!s.quitAt) return null;
  const [d, slot] = key.split('#');
  const [y, m, dd] = d.split('-').map(Number);
  return slotsForDate(new Date(y, m - 1, dd), s.quitAt, s.showFaith).find(x => x.key === key) || null;
}

function openReflection(sl) {
  const s = S.get(), now = Date.now();
  const read = sl.key && s.reflections[sl.key];
  const locked = sl.key && !read && sl.at > now;
  const kindLabel = sl.kind === 'fe' ? '✝️ Reflexión de fe' : '🧠 Reflexión de mente';
  openOverlay(`<div class="sos-top"><b style="font-size:18px">${kindLabel}</b><button class="btn small ghost" id="rf-close">Cerrar</button></div>
    <div class="card" style="margin-top:12px">
      <h3 style="font-size:22px">${esc(sl.title)}</h3>
      ${sl.verse ? `<blockquote class="verse">${esc(sl.verse.text)}<cite>${esc(sl.verse.ref)} · Reina-Valera 1909</cite></blockquote>` : ''}
      <p>${esc(sl.body)}</p>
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
  const e = FE.find(x => x.id === id) || MENTE.find(x => x.id === id);
  if (e) openReflection({ ...e, kind: FE.includes(e) ? 'fe' : 'mente', verse: e.v ? VERSES_BY_KEY(e.v) : null });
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
  if (!s.profile || !s.quitAt) return;
  const now = Date.now();
  const hitos = E.newlySeen(s, now);
  if (hitos.length) {
    S.update(st => { hitos.forEach(m => { st.seen[m.id] = true; }); });
    if (hitos.length > 3) celebrationQueue.push(summaryOf(hitos, 'hitos de salud y resistencia', '🎉'));
    else hitos.forEach(m => celebrationQueue.push({ icon: m.icon, title: m.title, text: m.text, xp: m.xp, kind: m.kind, src: m.src }));
  }
  const logros = E.newlyEarned(S.get(), now);
  if (logros.length) {
    S.update(st => { logros.forEach(a => { st.earned[a.id] = now; }); });
    if (logros.length > 3) celebrationQueue.push(summaryOf(logros, 'logros', '🏆'));
    else logros.forEach(a => celebrationQueue.push({ icon: a.icon, title: a.title, text: `Logro: ${a.hint}`, xp: a.xp, kind: 'logro' }));
  }
  if (celebrationQueue.length && $ov.classList.contains('hidden')) showCelebration();
}

function summaryOf(list, what, icon) {
  return { icon, title: `${list.length} ${what} desbloqueados`, text: list.map(x => `${x.icon} ${x.title}`).join(' · '), xp: list.reduce((a, x) => a + x.xp, 0), kind: 'logro' };
}

function showCelebration() {
  const c = celebrationQueue.shift();
  if (!c) return;
  confetti(); vibrate([80, 60, 120]);
  const kinds = { health: 'Hito de salud', psych: 'Hito mental', grit: 'Hito de resistencia', logro: 'Logro desbloqueado' };
  openOverlay(`<div class="modal-card">
    <div class="muted">${kinds[c.kind] || ''}</div>
    <div class="big-i">${c.icon}</div>
    <h3 style="font-size:24px">${esc(c.title)}</h3>
    <div class="xp">+${c.xp} XP</div>
    <p>${esc(c.text)}</p>
    ${c.src ? `<p class="muted small">Fuente: ${esc(c.src)}</p>` : ''}
    <button class="btn" id="cel-ok" style="margin-top:14px">${celebrationQueue.length ? `Siguiente (${celebrationQueue.length} más)` : '¡Genial!'}</button>
  </div>`);
  document.getElementById('cel-ok').onclick = () => { closeOverlay(); if (celebrationQueue.length) showCelebration(); else render(); };
}

/* ---------- vistas ---------- */
function render() {
  const s = S.get();
  if (!s.profile) { renderSetup(); return; }
  if (!s.quitAt) { renderRestart(); return; }
  const views = { hoy: viewHoy, progreso: viewProgreso, dinero: viewDinero, logros: viewLogros, yo: viewYo };
  $app.innerHTML = `${views[tab]()}`
    + `<button class="sos" id="sos">SOS</button>`
    + `<nav><div class="in">${[['hoy', '🔥', 'Hoy'], ['progreso', '🫁', 'Progreso'], ['dinero', '💰', 'Dinero'], ['logros', '🏆', 'Logros'], ['yo', '👤', 'Yo']]
      .map(([k, i, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}"><i>${i}</i>${l}</button>`).join('')}</div></nav>`;
  bindShell();
  const mnt = document.getElementById('char-mount');
  if (mnt) mountCharacter(mnt, E.domainScores(S.get(), Date.now()));
  tick();
}

function bindShell() {
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
  document.getElementById('sos').onclick = openSos;
  bindView[tab] && bindView[tab]();
}

function viewHoy() {
  const s = S.get(), now = Date.now();
  const el = E.elapsedMs(s, now), days = el / E.DAY;
  const ph = E.phaseFor(days), st = E.stageFor(days);
  const lv = E.levelFromXp(E.totalXp(s, now));
  const { next, prev } = E.milestoneState(s, now);
  const key = E.dateKey(now);
  const ci = s.checkins[key];
  const qs = E.dailyQuests(0, s, now);
  const qd = (s.quests[key] || { ids: {} }).ids;
  const dom = E.domainScores(s, now);
  const tips = TIPS[ph.id];
  const tip = tips[Math.floor(now / 3600000) % tips.length];
  return `
  ${updateInfo ? `<div class="banner"><b>Nueva versión disponible</b> (build ${updateInfo.build})<br><a href="${esc(updateInfo.url)}" style="color:var(--blue)">Descargar APK</a></div>` : ''}
  <section class="card hero">
    <span class="phase-chip" style="--c:${ph.color}">${ph.emoji} ${ph.name} · día ${Math.floor(days) + 1}</span>
    <div class="clock" id="clock"></div>
    <div class="muted">sin fumar</div>
    <div class="char-box" id="char-mount"></div>
    <div class="stage">Etapa: <b>${st.name}</b> · <span class="muted small">arrastra para girarlo</span></div>
    <div class="doms">${DOMAINS.map(dm => `<div class="dom" title="${dm.label}"><span>${dm.icon}</span><b>${Math.round(dom[dm.id] * 100)}%</b></div>`).join('')}</div>
  </section>

  <section class="card"><div class="row">
    <div class="lvl" id="lvl-n">${lv.level}</div>
    <div class="grow"><div class="row"><b>${lv.name}</b><span class="grow"></span><span class="muted" id="lvl-xp">${num(E.totalXp(s, now))} XP</span></div>
      <div class="bar" style="margin-top:8px"><i id="lvl-bar" style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
      <div class="muted small" style="margin-top:4px">${ph.xpMult > 1 ? '⚡ XP doble activo en esta fase · ' : ''}Siguiente nivel: ${num(lv.next)} XP</div></div>
  </div></section>

  ${next ? `<section class="card next">
    <div class="row"><span class="icon">${next.icon}</span>
      <div class="grow"><div class="muted small">Próximo hito</div><h3 style="margin:0">${esc(next.title)}</h3></div>
      <span class="tag ${next.kind}">${next.kind === 'health' ? 'salud' : next.kind === 'psych' ? 'mente' : 'resistencia'}</span></div>
    <div class="big" id="next-count" style="margin:10px 0 8px"></div>
    <div class="bar green"><i id="next-bar" style="width:0%"></i></div>
    <p class="muted small">${esc(next.text)}</p>
  </section>` : ''}

  <section class="card" style="border-color:${ph.color}55">
    <h3>${ph.emoji} ${ph.name}</h3>
    <p class="muted">${esc(ph.desc)}</p>
    <p style="margin-top:10px">💡 ${esc(tip)}</p>
  </section>

  ${(() => {
    const sl = todaySlots();
    if (!sl.length) return '';
    const done = sl.filter(x => s.reflections[x.key]).length;
    return `<section class="card"><div class="row"><h3 class="grow">Reflexiones de hoy</h3><span class="tag">${done}/${sl.length}</span></div>
      ${sl.map(x => { const r = s.reflections[x.key], lock = !r && x.at > now;
        return `<button class="quest ${r ? 'done' : ''}" data-refl="${x.key}"><span class="chk">${r ? '✓' : lock ? '🔒' : ''}</span><span class="t"><b>${hhmm(x.at)}</b> ${kindIcon(x.kind)} ${esc(x.title)}</span></button>`; }).join('')}
    </section>`;
  })()}

  <div class="counters">
    <div class="cnt"><i>⏱️</i><b id="st-hours">0</b><span>horas sin fumar</span></div>
    <div class="cnt"><i>🚭</i><b id="st-cigs">0</b><span>cigarrillos evitados</span></div>
    <button class="cnt" data-tab="dinero"><i>💰</i><b id="st-money">0</b><span>ahorrado</span></button>
  </div>
  <div class="row muted small" style="margin:-2px 4px 12px">
    <span class="grow">Calculado con ${s.profile.cigsPerDay} cig/día · cajetilla de ${s.profile.packSize} a ${s.profile.packPrice} ${esc(s.profile.currency)}</span>
    <button class="btn small ghost" id="go-habit">Ajustar</button>
  </div>
  <div class="grid2" style="margin-bottom:12px">
    <div class="stat"><b id="st-life">0</b><span>de vida recuperada (est.)</span></div>
    <div class="stat"><b>${s.cravings.length}</b><span>antojos vencidos</span></div>
  </div>

  <section class="card">
    <div class="row"><h3 class="grow">Misiones de hoy</h3><span class="tag">${(s.quests[key] || { done: 0 }).done}/3 · +${10 * ph.xpMult} XP c/u</span></div>
    ${qs.map(q => `<button class="quest ${qd[q.id] ? 'done' : ''}" data-quest="${q.id}"><span class="chk">${qd[q.id] ? '✓' : ''}</span><span class="t">${esc(q.text)}</span></button>`).join('')}
  </section>

  <section class="card">
    <h3>Check-in de hoy</h3>
    ${ci ? `<p>${MOODS.find(m => m.v === ci.mood).e} Hecho. Cada día registrado construye tu racha de constancia (${E.checkinStreak(s.checkins, now)} 🔗).</p>`
      : `<p class="muted">¿Cómo te sientes hoy? +${15 * ph.xpMult} XP</p>
         <div class="moods">${MOODS.map(m => `<button class="mood" data-mood="${m.v}">${m.e}<small>${m.t}</small></button>`).join('')}</div>`}
  </section>`;
}

function viewProgreso() {
  const s = S.get(), now = Date.now();
  const el = E.elapsedMs(s, now), h = el / 3600000, d = el / E.DAY;
  const nic = E.nicotineLeft(h), co = E.coLeft(h);
  const f = x => x < 0.01 ? '<1%' : Math.round(x * 100) + '%';
  const { done } = E.milestoneState(s, now);
  const dd = d, nEv = Object.keys(s.evals).length, todayEv = s.evals[E.dateKey(now)];
  const first = Object.values(s.evals).reduce((a, e) => Math.min(a, e.t), Infinity);
  const series = EVAL_METRICS.map(m => ({ color: m.color, pts: E.evalSeries(s, m.k).map(x => ({ x: (x.t - first) / E.DAY, v: x.v })) }));
  const dom = E.domainScores(s, now);
  const readIds = new Set(Object.values(s.reflections).map(r => r.id));
  const recent = Object.entries(s.reflections).sort((a, b) => b[1].t - a[1].t).slice(0, 8);
  return `
  <h2>Tu fortaleza mental</h2>
  <section class="card">
    <div class="row muted small"><span class="grow">🧠 Muros: técnicas aprendidas</span><b>${MENTE.filter(m => readIds.has(m.id)).length}/${MENTE.length}</b></div>
    <div class="bricks">${MENTE.map(m => `<i class="${readIds.has(m.id) ? 'on' : ''}"></i>`).join('')}</div>
    ${s.showFaith ? `<div class="row muted small" style="margin-top:10px"><span class="grow">✝️ Cimientos: pasajes meditados</span><b>${FE.filter(f => readIds.has(f.id)).length}/${FE.length}</b></div>
    <div class="bricks fe">${FE.map(f => `<i class="${readIds.has(f.id) ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    ${recent.length ? `<div style="margin-top:12px">${recent.map(([, r]) => { const e = FE.find(x => x.id === r.id) || MENTE.find(x => x.id === r.id); return e ? `<button class="quest" data-reread="${r.id}"><span class="chk">${kindIcon(r.kind)}</span><span class="t">${esc(e.title)}</span></button>` : ''; }).join('')}</div>` : '<p class="muted small" style="margin-top:10px">Lee tus reflexiones diarias en Inicio: cada una añade una piedra a tu fortaleza.</p>'}
  </section>

  <h2>Evolución de tu personaje</h2>
  <section class="card">
    ${DOMAINS.map(dm => { const v = dom[dm.id], ti = v < 0.25 ? 0 : v < 0.5 ? 1 : v < 0.75 ? 2 : 3; return `<div class="dm"><div class="row"><span style="font-size:20px">${dm.icon}</span><b class="grow">${dm.label}</b><span class="muted small">${Math.round(v * 100)}%</span></div><div class="bar green" style="margin:6px 0 3px"><i style="width:${(v * 100).toFixed(0)}%"></i></div><div class="muted small">${dm.tiers[ti]}</div></div>`; }).join('')}
    <p class="muted small">Tu personaje evoluciona con los días sin fumar y mejora más rápido con tus hábitos: completa misiones de cuerpo, mente y orden. Si recaes, conserva parte de lo ganado.</p>
  </section>

  <h2>¿Cómo te encuentras?</h2>
  <section class="card">
    <p class="muted">${nEv ? 'Tu autoevaluación frente a tu punto de partida.' : 'Puntúa de 1 a 5 cómo estás en respiración, sueño, energía y olfato/gusto. La primera vez será tu punto de partida y verás cuánto mejoras.'}</p>
    ${nEv ? EVAL_METRICS.map(m => {
      const ser = E.evalSeries(s, m.k), last = ser.length ? ser[ser.length - 1].v : 0, dl = E.evalDelta(s, m.k);
      return `<div class="ev" style="padding:10px 0"><div class="ic">${m.icon}</div><div class="grow"><div class="row"><b class="grow">${m.label}</b>
        <span style="color:${m.color};font-weight:800">${last || '–'}/5</span>
        ${ser.length > 1 ? `<span class="tag" style="color:${dl > 0 ? 'var(--good)' : dl < 0 ? '#ff8aa0' : 'var(--mute)'}">${dl > 0 ? '▲ +' : dl < 0 ? '▼ ' : '= '}${dl}</span>` : ''}</div>
        <div class="muted small">${m.hint(dd)}</div></div></div>`;
    }).join('') : ''}
    ${nEv >= 2 ? `${evalChart(series)}<div class="legend">${EVAL_METRICS.map(m => `<span><i style="background:${m.color}"></i>${m.label}</span>`).join('')}</div>` : ''}
    <button class="btn" id="eval-open" style="margin-top:12px">${todayEv ? 'Actualizar la de hoy' : nEv ? `Evaluarme hoy (+${20 * E.phaseFor(dd).xpMult} XP)` : 'Hacer mi primera evaluación'}</button>
    <p class="muted small">Orientativo: tu percepción es lo que importa. Los primeros días el sueño y la energía pueden empeorar antes de mejorar.</p>
  </section>

  <h2>Tu cuerpo ahora</h2>
  <div class="rings">
    ${ring(nic, '#ff7a45', f(nic), 'Nicotina en sangre (est.)')}
    ${ring(co, '#ffd23d', f(co), 'Monóxido de carbono (est.)')}
    ${ring(E.physicalCraving(d) / 100, '#ff6b3d', Math.round(E.physicalCraving(d)), 'Deseo físico (modelo)')}
    ${ring(E.psychCraving(d) / 100, '#5ec8ff', Math.round(E.psychCraving(d)), 'Deseo psicológico (modelo)')}
  </div>
  <p class="muted small" style="margin:8px 4px">Estimaciones con vida media de la nicotina ≈ 2 h y del monóxido ≈ 5 h. Los modelos de deseo son orientativos: cada persona es distinta.</p>

  <h2>Mapa del deseo</h2>
  <section class="card">
    ${cravingChart(d)}
    <div class="legend"><span><i style="background:#ff6b3d"></i>Deseo físico</span><span><i style="background:#5ec8ff"></i>Deseo psicológico</span><span>▮ Tú estás aquí</span></div>
    <p class="muted small">El deseo físico (la nicotina) sube hasta el día 2–3 y desaparece hacia las 3 semanas. El psicológico (rutinas y gatillos) baja más despacio, hasta los ~2–3 meses; según Allen Carr, mucho de él es una creencia que se deshace al verla con claridad. Entre los días 7 y 21 el cuerpo ya no duele y es cuando más gente recae.</p>
  </section>

  <h2>Línea de tiempo · ${done.length}/${MILESTONES.length}</h2>
  <section class="card tl">
    ${MILESTONES.map(m => {
      const got = m.min * 60000 <= el;
      const eta = got ? '' : `en ${E.formatDuration(m.min * 60000 - el, true)}`;
      return `<div class="ev ${got ? '' : 'locked'}"><div class="ic">${got ? m.icon : '🔒'}</div><div class="grow">
        <div class="row"><b class="grow">${esc(m.title)}</b><span class="tag ${m.kind}">${m.kind === 'health' ? 'salud' : m.kind === 'psych' ? 'mente' : 'resistencia'}</span></div>
        <div class="muted small">${esc(m.text)}</div>
        <div class="meta">${got ? '✔ conseguido' : eta} · +${m.xp} XP${m.src ? ' · ' + esc(m.src) : ''}</div></div></div>`;
    }).join('')}
  </section>`;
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

function viewDinero() {
  const s = S.get(), now = Date.now(), p = s.profile, cur = esc(p.currency);
  const daily = E.dailySaving(p), bal = E.balance(s, now);
  const saved = E.moneySaved(E.lifetimeMs(s, now), p), spent = E.spentTotal(s);
  const plan = E.goalPlan(s, now), bought = s.goals.filter(g => g.boughtAt);
  const m = n => `${n.toFixed(n < 100 ? 2 : 0)} ${cur}`;
  const horizons = [['1 semana', 7], ['1 mes', 30], ['3 meses', 91], ['6 meses', 182], ['1 año', 365], ['5 años', 1825], ['10 años', 3650]];
  const dt = new Date(now + 86400000 * 30);
  return `
  <h2>Tu presupuesto</h2>
  <section class="card hero">
    <div class="muted">Disponible para gastar</div>
    <div class="clock" style="margin:6px 0"><div class="u" style="min-width:0"><b id="bal-live" style="font-size:46px;color:var(--good)">${m(bal)}</b></div></div>
    <div class="muted small">Ahorrado en total ${m(saved)}${spent ? ` · gastado en metas ${m(spent)}` : ''}</div>
  </section>
  <div class="grid2" style="margin-bottom:12px">
    <div class="stat"><b>${m(daily)}</b><span>al día</span></div>
    <div class="stat"><b>${m(daily * 7)}</b><span>a la semana</span></div>
    <div class="stat"><b>${m(daily * 30.4)}</b><span>al mes</span></div>
    <div class="stat"><b>${m(daily * 365)}</b><span>al año</span></div>
  </div>
  <div class="row muted small" style="margin:0 4px 6px"><span class="grow">${p.cigsPerDay} cig/día · cajetilla de ${p.packSize} a ${p.packPrice} ${cur}</span><button class="btn small ghost" id="go-habit">Ajustar</button></div>

  <h2>Proyección</h2>
  <section class="card">
    <div class="row" style="flex-wrap:wrap;margin-bottom:8px">${[['1 mes', 30], ['6 meses', 182], ['1 año', 365], ['5 años', 1825], ['10 años', 3650]]
      .map(([l, d]) => `<button class="btn small ${projDays === d ? '' : 'ghost'}" data-proj="${d}">${l}</button>`).join('')}</div>
    ${projectionChart(bal, daily, plan.map(x => x.goal), projDays, p.currency)}
    <div style="margin-top:8px">${horizons.map(([l, d]) => `<div class="row" style="padding:5px 0;border-top:1px solid var(--line)"><span class="grow">En ${l}</span><span class="muted small">+${m(daily * d)}</span><b style="min-width:92px;text-align:right">${m(bal + daily * d)}</b></div>`).join('')}</div>
    <p class="muted small">Supone que no fumas ni un cigarrillo más y que el precio no cambia. Con la inflación del tabaco, el ahorro real suele ser mayor.</p>
  </section>

  <h2>Metas de compra</h2>
  <section class="card">
    ${plan.length ? plan.map((x, i) => {
      const g = x.goal, pct = Math.min(1, Math.max(0, bal / g.price)), ok = bal >= g.price;
      return `<div class="goal"><div class="row"><span style="font-size:26px">${g.icon || '🎯'}</span><div class="grow"><b>${esc(g.name)}</b><div class="muted small">${m(g.price)}</div></div>
        <button class="btn small ghost" data-gup="${g.id}" ${i === 0 ? 'disabled' : ''}>▲</button><button class="btn small ghost" data-gdel="${g.id}">✕</button></div>
        <div class="bar green" style="margin:8px 0 4px"><i style="width:${(pct * 100).toFixed(0)}%"></i></div>
        <div class="muted small">${ok ? '✅ Ya tienes el dinero' : `Te faltan ${m(g.price - bal)} · lo tendrás el <b>${x.own ? fdate(x.own) : '—'}</b> (${x.own ? 'en ' + fin(x.own, now) : ''})`}</div>
        ${plan.length > 1 && i > 0 ? `<div class="muted small">Comprando la lista en orden: <b>${x.seq ? fdate(x.seq) : '—'}</b> (acumulado ${m(x.cum)})</div>` : ''}
        ${ok ? `<button class="btn good small" data-gbuy="${g.id}" style="margin-top:8px">Comprar y descontar</button>` : ''}</div>`;
    }).join('') : '<p class="muted">Añade cosas que te gustaría comprarte con el dinero del tabaco y verás cuándo podrás permitírtelas.</p>'}
    <div class="row" style="margin-top:12px"><select id="g-icon" style="width:72px">${GOAL_ICONS.map(i => `<option>${i}</option>`).join('')}</select><input id="g-name" placeholder="Meta (ej.: auriculares)" maxlength="40"></div>
    <div class="row" style="margin-top:8px"><input id="g-price" type="number" min="1" step="1" placeholder="Precio ${cur}"><button class="btn small" id="g-add">Añadir</button></div>
  </section>

  <h2>Cuentas adelantadas</h2>
  <section class="card">
    <label style="margin-top:0">¿Cuánto tendré el día…?</label>
    <input type="date" id="calc-date" value="${dt.toISOString().slice(0, 10)}" min="${new Date(now).toISOString().slice(0, 10)}">
    <div class="calc" id="calc-date-out"></div>
    <label>¿Cuándo tendré…? (${cur})</label>
    <input type="number" id="calc-amt" min="1" placeholder="Ej.: 500">
    <div class="calc" id="calc-amt-out"></div>
  </section>

  ${retroHtml(s, now)}

  ${bought.length ? `<h2>Comprado</h2><section class="card">${bought.slice().reverse().map(g => `<div class="row" style="padding:6px 0"><span style="font-size:22px">${g.icon || '🎯'}</span><span class="grow">${esc(g.name)}<div class="muted small">${fdate(g.boughtAt)}</div></span><b>${m(g.price)}</b><button class="btn small ghost" data-gundo="${g.id}">Deshacer</button></div>`).join('')}</section>` : ''}`;
}

function viewLogros() {
  const s = S.get();
  const cats = [...new Set(ACHIEVEMENTS.map(a => a.cat))];
  const got = ACHIEVEMENTS.filter(a => s.earned[a.id]).length;
  return `
  <h2>Logros · ${got}/${ACHIEVEMENTS.length}</h2>
  <p class="muted small" style="margin:0 4px 6px">Los hitos de salud por tiempo están en la pestaña Salud. Aquí ganas logros por cada acción que te mantiene firme.</p>
  ${cats.map(c => `<h2>${c}</h2><div class="achs">${ACHIEVEMENTS.filter(a => a.cat === c).map(a => {
    const ok = !!s.earned[a.id];
    return `<div class="ach ${ok ? 'got' : 'locked'}"><div class="i">${ok ? a.icon : '🔒'}</div><b>${esc(a.title)}</b><small>${ok ? '+' + a.xp + ' XP' : esc(a.hint)}</small></div>`;
  }).join('')}</div>`).join('')}`;
}

function viewYo() {
  const s = S.get(), now = Date.now(), p = s.profile;
  const best = s.attempts.reduce((a, t) => Math.max(a, t.ms), 0);
  const lv = E.levelFromXp(E.totalXp(s, now));
  return `
  <h2>Resumen</h2>
  <section class="card">
    <div class="grid2">
      <div><b style="font-size:22px">Nivel ${lv.level}</b><div class="muted small">${lv.name} · ${num(E.totalXp(s, now))} XP</div></div>
      <div><b style="font-size:22px">${E.formatDuration(Math.max(best, E.elapsedMs(s, now)), true)}</b><div class="muted small">mejor racha</div></div>
      <div><b style="font-size:22px">${s.attempts.length}</b><div class="muted small">recaídas superadas</div></div>
      <div><b style="font-size:22px">${s.breaths}</b><div class="muted small">rondas de respiración</div></div>
    </div>
  </section>

  <h2>Mis razones</h2>
  <section class="card">
    <div id="reasons">${s.reasons.map((r, i) => `<span class="chip">${esc(r)}<button data-delreason="${i}" aria-label="Quitar">✕</button></span>`).join('') || '<p class="muted">Escribe por qué dejas de fumar. Te las mostraré en cada antojo.</p>'}</div>
    <div class="row" style="margin-top:8px"><input id="reason-in" placeholder="Ej.: poder correr con mis hijos" maxlength="120"><button class="btn small" id="reason-add">Añadir</button></div>
  </section>

  <h2 id="habit">Mi hábito</h2>
  <section class="card">
    <div class="grid2">
      <div><label>Cigarrillos al día</label><input type="number" id="p-cigs" min="1" value="${p.cigsPerDay}"></div>
      <div><label>Cigarrillos por cajetilla</label><input type="number" id="p-size" min="1" value="${p.packSize}"></div>
      <div><label>Precio cajetilla</label><input type="number" id="p-price" min="0" step="0.1" value="${p.packPrice}"></div>
      <div><label>Moneda</label><input id="p-cur" maxlength="4" value="${esc(p.currency)}"></div>
      <div><label>Años fumando</label><input type="number" id="p-years" min="0" max="80" value="${p.years || 0}"></div>
    </div>
    <label>Último cigarrillo (inicio de la racha)</label>
    <input type="datetime-local" id="p-quit" value="${toLocalInput(s.quitAt)}" max="${toLocalInput(now)}">
    <button class="btn ghost" id="p-save" style="margin-top:12px">Guardar cambios</button>
  </section>

  <h2>Recaída</h2>
  <section class="card">
    <p class="muted">Si has fumado, regístralo sin culpa: no pierdes XP, logros ni tu mejor racha, solo se reinicia el reloj de la nicotina.</p>
    <button class="btn danger" id="slip">He fumado…</button>
  </section>

  ${s.attempts.length ? `<h2>Historial</h2><section class="card">${s.attempts.slice().reverse().map(a =>
    `<div class="row" style="padding:6px 0"><span class="grow">${new Date(a.start).toLocaleDateString('es-ES')}</span><b>${E.formatDuration(a.ms, true)}</b></div>${a.why ? `<div class="muted small">${esc(a.why)}</div>` : ''}`).join('')}</section>` : ''}

  <h2>App</h2>
  <section class="card">
    <div class="row"><span class="grow">Notificaciones de hitos</span><button class="btn small ghost" id="notif">${s.notif ? 'Activadas' : 'Activar'}</button></div>
    <div class="row" style="margin-top:10px"><span class="grow">Reflexiones de fe (pasajes bíblicos)</span><button class="btn small ghost" id="faith">${s.showFaith ? 'Activadas' : 'Ocultas'}</button></div>
    <div class="row" style="margin-top:10px"><button class="btn small ghost grow" id="export">Exportar copia</button><button class="btn small ghost grow" id="import">Importar</button></div>
    <button class="btn small danger" id="wipe" style="margin-top:10px">Borrar todo</button>
    <p class="muted small" style="margin-top:12px">Versión: build ${buildInfo.build || 'dev'}${buildInfo.sha ? ' · ' + esc(String(buildInfo.sha).slice(0, 7)) : ''}${isNative() ? '' : ' · web'}</p>
    <p class="muted small">Datos de salud: OMS, CDC, American Cancer Society y American Heart Association; tiempos orientativos. Esta app no sustituye el consejo médico. Si quieres apoyo farmacológico (parches, vareniclina…), consúltalo con tu médico.</p>
  </section>`;
}

/* ---------- eventos por vista ---------- */
function goHabit() { tab = 'yo'; render(); setTimeout(() => { const h = document.getElementById('habit'); if (h) h.scrollIntoView(); }, 0); }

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

const bindView = {
  progreso() {
    document.getElementById('eval-open').onclick = openEval;
    document.querySelectorAll('[data-reread]').forEach(b => b.onclick = () => openReflectionById(b.dataset.reread));
  },
  dinero() {
    const $ = id => document.getElementById(id);
    document.querySelectorAll('[data-proj]').forEach(b => b.onclick = () => { projDays = +b.dataset.proj; render(); });
    $('go-habit').onclick = goHabit;
    $('g-add').onclick = () => {
      const name = $('g-name').value.trim(), price = +$('g-price').value;
      if (!name || !(price > 0)) { toast('Pon nombre y precio'); return; }
      S.update(st => { st.goals.push({ id: 'g' + Date.now(), name, price, icon: $('g-icon').value }); });
      checkProgress(); render();
    };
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
    const now = Date.now(), st0 = S.get(), cur = esc(st0.profile.currency);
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
    document.querySelectorAll('[data-retro]').forEach(b => b.onclick = () => { retro.k = b.dataset.retro; render(); });
    if ($('rt-from')) { $('rt-from').onchange = () => { retro.from = $('rt-from').value; render(); }; $('rt-to').onchange = () => { retro.to = $('rt-to').value; render(); }; }
    if (!S.get().retro && E.elapsedMs(S.get(), Date.now()) >= 7 * E.DAY) { S.update(st => { st.retro = true; }); checkProgress(); }
    void now;
  },
  hoy() {
    document.getElementById('go-habit').onclick = goHabit;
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
      checkProgress(); render();
    });
    document.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => {
      const key = E.dateKey(Date.now());
      S.update(s => { s.checkins[key] = { mood: +b.dataset.mood, t: Date.now() }; });
      addEventXp(15, 'check-in');
      checkProgress(); render();
    });
  },
  yo() {
    const $ = id => document.getElementById(id);
    $('reason-add').onclick = () => {
      const v = $('reason-in').value.trim();
      if (!v) return;
      S.update(s => { s.reasons.push(v); });
      checkProgress(); render();
    };
    document.querySelectorAll('[data-delreason]').forEach(b => b.onclick = () => { S.update(s => { s.reasons.splice(+b.dataset.delreason, 1); }); render(); });
    $('p-save').onclick = () => {
      const q = new Date($('p-quit').value).getTime();
      S.update(s => {
        s.profile = { ...s.profile,
          cigsPerDay: Math.max(1, +$('p-cigs').value || 20), packSize: Math.max(1, +$('p-size').value || 20),
          packPrice: Math.max(0, +$('p-price').value || 0), currency: $('p-cur').value.trim() || '€', years: Math.max(0, +$('p-years').value || 0) };
        if (q && q <= Date.now() && q !== s.quitAt) { s.quitAt = q; s.seen = {}; E.milestoneState(s, Date.now()).done.forEach(m => { s.seen[m.id] = true; }); }
      });
      rescheduleAll();
      toast('Guardado'); render();
    };
    $('slip').onclick = openSlip;
    $('faith').onclick = () => { S.update(st => { st.showFaith = !st.showFaith; }); rescheduleAll(); render(); };
    $('notif').onclick = async () => {
      if (!isNative()) { toast('Las notificaciones funcionan en la app Android'); return; }
      const ok = await askNotifPermission();
      S.update(s => { s.notif = ok; });
      if (ok) await rescheduleAll();
      toast(ok ? 'Notificaciones activadas' : 'Permiso denegado'); render();
    };
    $('export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([S.exportJson()], { type: 'application/json' }));
      a.download = `aire-copia-${E.dateKey(Date.now())}.json`; a.click();
    };
    $('import').onclick = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json';
      i.onchange = async () => {
        try { S.replaceAll(JSON.parse(await i.files[0].text())); toast('Copia importada'); render(); }
        catch { toast('Archivo no válido'); }
      };
      i.click();
    };
    $('wipe').onclick = () => {
      if (confirm('¿Borrar TODOS tus datos? No se puede deshacer.')) { S.replaceAll({}); rescheduleAll(); render(); }
    };
  },
};

/* ---------- configuración inicial ---------- */
function renderSetup() {
  const now = Date.now();
  $app.innerHTML = `<div class="setup">
    <h1>🫁 Aire</h1>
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
      <label>Mi razón principal para dejarlo</label>
      <input id="s-reason" maxlength="120" placeholder="Ej.: quiero respirar bien y ahorrar">
    </section>
    <button class="btn" id="s-go">Empezar mi cuenta atrás</button>
  </div>`;
  document.getElementById('s-go').onclick = async () => {
    const $ = id => document.getElementById(id);
    const q = Math.min(new Date($('s-quit').value).getTime() || Date.now(), Date.now());
    S.update(s => {
      s.profile = { cigsPerDay: Math.max(1, +$('s-cigs').value || 20), packSize: Math.max(1, +$('s-size').value || 20),
        packPrice: Math.max(0, +$('s-price').value || 0), currency: $('s-cur').value.trim() || '€', years: Math.max(0, +$('s-years').value || 0) };
      s.quitAt = q; s.seen = {};
      E.milestoneState(s, Date.now()).done.forEach(m => { s.seen[m.id] = true; });
      const r = $('s-reason').value.trim(); if (r) s.reasons.push(r);
    });
    if (isNative()) { const ok = await askNotifPermission(); S.update(s => { s.notif = ok; }); }
    await rescheduleAll();
    celebrationQueue.push({ icon: '🚀', title: 'Empieza tu aventura', text: 'Cada minuto cuenta desde ahora. En 10 minutos tendrás tu primer hito, a los 20 tu corazón empieza a normalizarse. Usa SOS cuando aparezca un antojo.', xp: 0, kind: 'grit' });
    checkProgress();
    if (!celebrationQueue.length) render(); else { render(); }
  };
}

function renderRestart() {
  $app.innerHTML = `<div class="setup"><h1>Volvemos a empezar 💪</h1>
    <p class="sub">${esc(SLIP_MESSAGES[Math.floor(Math.random() * SLIP_MESSAGES.length)])}</p>
    <button class="btn" id="go" style="margin-top:14px">Empezar mi cuenta atrás ahora</button></div>`;
  document.getElementById('go').onclick = () => { startNow(); };
}

function startNow() {
  S.update(s => { s.quitAt = Date.now(); s.seen = {}; });
  rescheduleAll();
  tab = 'hoy'; render();
}

/* ---------- recaída ---------- */
function openSlip() {
  openOverlay(`<div class="modal-card">
    <div class="big-i">🌱</div>
    <h3 style="font-size:22px">Gracias por contarlo</h3>
    <p>${esc(SLIP_MESSAGES[0])}</p>
    <label style="text-align:left">¿Qué la provocó? (opcional)</label>
    <input id="slip-why" maxlength="140" placeholder="Ej.: salida con amigos, estrés en el trabajo…">
    <button class="btn danger" id="slip-ok" style="margin-top:14px">Reiniciar el contador</button>
    <button class="btn ghost" id="slip-cancel" style="margin-top:8px">Cancelar, no he fumado</button>
  </div>`);
  document.getElementById('slip-cancel').onclick = closeOverlay;
  document.getElementById('slip-ok').onclick = () => {
    const why = document.getElementById('slip-why').value.trim();
    S.update(s => { S.endAttempt(s, Date.now(), why); });
    closeOverlay(); tab = 'hoy'; render();
  };
}

/* ---------- SOS ---------- */
function openSos() {
  const s = S.get(), now = Date.now();
  const ph = E.phaseFor(E.elapsedMs(s, now) / E.DAY);
  const tips = TIPS[ph.id];
  let tipIdx = Math.floor(Math.random() * tips.length);
  sosSession = { start: Date.now(), total: 600, breaths: 0, timers: [] };
  vibrate(40);
  openOverlay(`
    <div class="sos-top"><b style="font-size:20px">🆘 Antojo en marcha</b><button class="btn small ghost" id="sos-close">Cerrar</button></div>
    <p class="muted">Un antojo dura entre 3 y 5 minutos. Respira conmigo y espera 10: pasará.</p>
    <div class="timer" id="sos-timer">10:00</div>
    <div class="breath" id="breath">Prepárate</div>
    <button class="tipcard" id="sos-tip">${esc(tips[tipIdx])}</button>
    <p class="muted small" style="text-align:center">Toca el mensaje para ver otro</p>
    ${s.reasons.length ? `<h2>Por qué lo haces</h2><section class="card">${s.reasons.map(r => `<p>💚 ${esc(r)}</p>`).join('')}</section>` : ''}
    <h2>Haz algo ahora</h2>
    <section class="card">${DISTRACTIONS.map(d => `<div class="dist">${d}</div>`).join('')}</section>
    <button class="btn good" id="sos-won">Lo superé 💪</button>
    <button class="btn danger" id="sos-slip" style="margin-top:10px">He fumado…</button>`);

  const $ = id => document.getElementById(id);
  const stop = () => { sosSession.timers.forEach(clearInterval); sosSession.timers.forEach(clearTimeout); sosSession = null; };
  $('sos-close').onclick = () => { stop(); closeOverlay(); };
  $('sos-tip').onclick = () => { tipIdx = (tipIdx + 1) % tips.length; $('sos-tip').textContent = tips[tipIdx]; };
  $('sos-slip').onclick = () => { stop(); openSlip(); };
  $('sos-won').onclick = () => {
    const sec = Math.round((Date.now() - sosSession.start) / 1000), br = sosSession.breaths;
    stop();
    S.update(st => { st.cravings.push({ t: Date.now(), sec }); st.breaths += br; });
    const gain = addEventXp(15 + Math.min(10, br * 2), 'antojo vencido');
    closeOverlay(); confetti(); vibrate([60, 40, 60]);
    toast(`¡Otro antojo vencido! Ya son ${S.get().cravings.length} 🔥`);
    checkProgress(); render();
    return gain;
  };

  // cuenta atrás
  sosSession.timers.push(setInterval(() => {
    if (!sosSession) return;
    const left = Math.max(0, sosSession.total - Math.round((Date.now() - sosSession.start) / 1000));
    const t = $('sos-timer'); if (t) t.textContent = `${p2(Math.floor(left / 60))}:${p2(left % 60)}`;
  }, 500));

  // respiración 4 - 2 - 6
  const breath = $('breath');
  const cycle = () => {
    if (!sosSession) return;
    breath.style.transition = 'transform 4s ease-in-out'; breath.textContent = 'Inspira'; breath.style.transform = 'scale(1.35)';
    sosSession.timers.push(setTimeout(() => { if (!sosSession) return; breath.textContent = 'Sostén'; }, 4000));
    sosSession.timers.push(setTimeout(() => {
      if (!sosSession) return;
      breath.style.transition = 'transform 6s ease-in-out'; breath.textContent = 'Espira'; breath.style.transform = 'scale(0.8)';
    }, 6000));
    sosSession.timers.push(setTimeout(() => { if (!sosSession) return; sosSession.breaths++; cycle(); }, 12000));
  };
  sosSession.timers.push(setTimeout(cycle, 800));
}

/* ---------- reloj en vivo ---------- */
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
  set('st-money', money(E.moneySaved(life, s.profile)));
  set('st-life', E.formatLife(E.lifeRegainedMin(life, s.profile)));
  const lv = E.levelFromXp(E.totalXp(s, now));
  set('lvl-n', String(lv.level)); set('lvl-xp', `${num(E.totalXp(s, now))} XP`);
  const lb = document.getElementById('lvl-bar'); if (lb) lb.style.width = (lv.pct * 100).toFixed(1) + '%';
}

let lastMinute = -1;
setInterval(() => {
  tick();
  checkProgress();
  const m = Math.floor(Date.now() / 60000);
  if (m !== lastMinute) {
    lastMinute = m;
    if ((tab === 'progreso' || tab === 'hoy') && $ov.classList.contains('hidden') && !sosSession && document.activeElement.tagName !== 'INPUT') render();
  }
}, 1000);

document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkProgress(); render(); rescheduleAll(); } });

/* ---------- arranque ---------- */
(async () => {
  buildInfo = await loadBuild();
  render();
  checkProgress();
  if (S.get().quitAt && isNative()) rescheduleAll();
  onNotificationTap(extra => {
    if (extra && extra.refl) { tab = 'hoy'; render(); const sl = findSlotByKey(extra.refl); if (sl) openReflection(sl); }
  });
  updateInfo = await checkUpdate(buildInfo);
  if (updateInfo) render();
})();
