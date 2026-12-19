import { lungHealth, physicalCraving, psychCraving } from './engine.js';

const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
}

/** Mapa orientativo del deseo físico y psicológico (eje X con raíz cuadrada para ver bien los primeros días). */
export function cravingChart(days) {
  const W = 340, H = 170, L = 8, R = 8, T = 10, B = 26;
  const maxD = 90;
  const x = d => L + (W - L - R) * Math.sqrt(Math.min(d, maxD) / maxD);
  const y = v => T + (H - T - B) * (1 - v / 100);
  const pts = fn => {
    let s = '';
    for (let i = 0; i <= 120; i++) {
      const d = maxD * Math.pow(i / 120, 2);
      s += `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(fn(d)).toFixed(1)} `;
    }
    return s;
  };
  const ticks = [0, 1, 3, 7, 21, 66, 90];
  const cur = Math.min(days, maxD);
  return `
<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Mapa orientativo del deseo físico y psicológico">
  <rect x="${x(7)}" y="${T}" width="${x(21) - x(7)}" height="${H - T - B}" fill="#f6e27a" opacity="0.45"/>
  <text x="${(x(7) + x(21)) / 2}" y="${T + 11}" text-anchor="middle" font-size="9" fill="#8a6a00">zona de caída</text>
  <path d="${pts(physicalCraving)}" fill="none" stroke="#ff6b3d" stroke-width="2.5"/>
  <path d="${pts(psychCraving)}" fill="none" stroke="#2f6fb3" stroke-width="2.5" stroke-dasharray="5 3"/>
  <line x1="${x(cur)}" x2="${x(cur)}" y1="${T}" y2="${H - B}" stroke="#15140e" stroke-width="1.5" opacity="0.6"/>
  <circle cx="${x(cur)}" cy="${y(physicalCraving(cur))}" r="4" fill="#ff6b3d" stroke="#fffdf5"/>
  <circle cx="${x(cur)}" cy="${y(psychCraving(cur))}" r="4" fill="#2f6fb3" stroke="#fffdf5"/>
  ${ticks.map(t => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#7a7563">${t}d</text>`).join('')}
  <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#cfc7aa"/>
</svg>`;
}

/** Medidor circular para valores 0..1. */
export function ring(pct, color, label, sub) {
  const r = 34, c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, pct)));
  return `
<div class="ring">
  <svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="${r}" stroke="#e8e1c9" stroke-width="9" fill="none"/>
  <circle cx="45" cy="45" r="${r}" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round"
    stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 45 45)"/>
  <text x="45" y="50" text-anchor="middle" font-size="16" font-weight="800" fill="#15140e">${label}</text></svg>
  <div class="ring-sub">${sub}</div>
</div>`;
}

/** Evolución de la autoevaluación: una línea por métrica, eje Y 1–5, eje X en días desde la primera medición. */
export function evalChart(seriesList) {
  const W = 340, H = 170, L = 22, R = 10, T = 10, B = 24;
  const all = seriesList.flatMap(s => s.pts);
  if (!all.length) return '';
  const maxX = Math.max(7, ...all.map(p => p.x));
  const x = d => L + (W - L - R) * (d / maxX);
  const y = v => T + (H - T - B) * (1 - (v - 1) / 4);
  const grid = [1, 2, 3, 4, 5].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e3dcc4" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end" font-size="9" fill="#7a7563">${v}</text>`).join('');
  const lines = seriesList.map(s => {
    const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.x).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round"/>`
      + s.pts.map(p => `<circle cx="${x(p.x).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.2" fill="${s.color}"/>`).join('');
  }).join('');
  const step = maxX > 28 ? 14 : 7;
  let ticks = '';
  for (let t = 0; t <= maxX; t += step) ticks += `<text x="${x(t)}" y="${H - 7}" text-anchor="middle" font-size="9" fill="#7a7563">${t}d</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Evolución de tu autoevaluación">${grid}${lines}${ticks}</svg>`;
}

/** Proyección del saldo disponible a `days` días, con las metas pendientes como líneas de referencia. */
export function projectionChart(balance, daily, goals, days, currency) {
  const W = 340, H = 190, L = 8, R = 8, T = 14, B = 24;
  const end = balance + daily * days;
  const maxY = Math.max(end, ...goals.map(g => g.price), 1) * 1.08;
  const x = d => L + (W - L - R) * (d / days);
  const y = v => T + (H - T - B) * (1 - v / maxY);
  const area = `M${x(0)} ${y(balance)} L${x(days)} ${y(end)} L${x(days)} ${H - B} L${x(0)} ${H - B} Z`;
  const gl = goals.map(g => `<line x1="${L}" x2="${W - R}" y1="${y(g.price)}" y2="${y(g.price)}" stroke="#c99a00" stroke-dasharray="4 3" opacity="0.8"/>
    <text x="${W - R - 2}" y="${y(g.price) - 3}" text-anchor="end" font-size="9" fill="#8a6a00">${g.icon || '🎯'} ${String(g.name).slice(0, 16)} · ${Math.round(g.price)}${currency}</text>`).join('');
  const label = d => d >= 365 ? `${+(d / 365).toFixed(1)} a` : d >= 30 ? `${Math.round(d / 30)} m` : `${d} d`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => `<text x="${x(days * f)}" y="${H - 7}" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}" font-size="9" fill="#7a7563">${f === 0 ? 'hoy' : label(Math.round(days * f))}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Proyección del ahorro">
    <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb437" stop-opacity=".5"/><stop offset="1" stop-color="#8fb437" stop-opacity="0"/></linearGradient></defs>
    <path d="${area}" fill="url(#pg)"/>
    <line x1="${x(0)}" y1="${y(balance)}" x2="${x(days)}" y2="${y(end)}" stroke="#6f8f1f" stroke-width="2.6"/>
    ${gl}
    <text x="${L + 2}" y="${y(balance) - 6}" font-size="10" fill="#15140e">${Math.round(balance)}${currency}</text>
    <text x="${W - R - 2}" y="${Math.max(T + 8, y(end) - 6)}" text-anchor="end" font-size="10" fill="#15140e" font-weight="700">${Math.round(end)}${currency}</text>
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#cfc7aa"/>${ticks}</svg>`;
}


/** Anillo con un arco por ámbito del personaje (relleno según su avance). `doms`: [{icon,label}], `scores`: {id:0..1}. */
/* Anillo único: avance hacia el siguiente hito (pct 0..1). */
export function progressRing(pct) {
  const C = 150, R = 130, W = 14, L = 2 * Math.PI * R, v = Math.max(0.02, Math.min(1, pct || 0));
  return `<svg viewBox="0 0 300 300" aria-hidden="true">
    <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#3a372b" stroke-width="${W}"/>
    <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--lime)" stroke-width="${W}" stroke-linecap="round"
      stroke-dasharray="${(L * v).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 ${C} ${C})"/>
  </svg>`;
}

/** Ánimo (1-5) y estrés (1-5) por día. `series`: [{ key, mood, stress }] con null donde no hay registros. */
export function moodChart(series) {
  const W = 340, H = 160, L = 22, R = 8, T = 10, B = 24, n = series.length;
  const x = i => L + (W - L - R) * (n <= 1 ? 0.5 : i / (n - 1));
  const y = v => T + (H - T - B) * (1 - (v - 1) / 4);
  const path = k => {
    let d = '', pen = false;
    series.forEach((p, i) => { if (p[k] == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)} `; pen = true; });
    return d;
  };
  const dots = (k, c) => series.map((p, i) => (p[k] == null ? '' : `<circle cx="${x(i).toFixed(1)}" cy="${y(p[k]).toFixed(1)}" r="3.5" fill="${c}" stroke="#fffdf5"/>`)).join('');
  const lab = i => { const d = new Date(series[i].t); return `${d.getDate()}/${d.getMonth() + 1}`; };
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Evolución diaria de tu ánimo y tu estrés">
  ${[1, 2, 3, 4, 5].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e3dcc2" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end" font-size="9" fill="#7a7563">${v}</text>`).join('')}
  <path d="${path('stress')}" fill="none" stroke="#ff6b3d" stroke-width="2.5" stroke-dasharray="5 3"/>
  <path d="${path('mood')}" fill="none" stroke="#6f8f1a" stroke-width="2.5"/>
  ${dots('stress', '#ff6b3d')}${dots('mood', '#6f8f1a')}
  ${[0, Math.floor((n - 1) / 2), n - 1].map(i => `<text x="${x(i)}" y="${H - 7}" text-anchor="middle" font-size="9" fill="#7a7563">${lab(i)}</text>`).join('')}
</svg>`;
}
