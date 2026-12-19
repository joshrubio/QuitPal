/* Vida para los sprites: partículas de píxeles (humo, vapor, destellos...) sobre un canvas de 112x160 que se
   superpone al sprite. Las posiciones son porcentajes del sprite (x, y desde arriba-izquierda). */
export const FW = 112, FH = 160;

const GOLD = ['#fff3a8', '#ffd84a', '#ffffff'];
const GRAY = ['#e4e4e4', '#c4c4c4', '#a0a0a0'];
const WHITE = ['#ffffff', '#eef6ff', '#dcecf7'];
const WATER = ['#7ec8ff', '#b8e2ff', '#4aa6e8'];
const FIRE = ['#ffd84a', '#ff9a2e', '#ff5a1f'];
const CONF = ['#ff5a5f', '#ffd84a', '#4aa6e8', '#5ac77a', '#c77aff'];

/* Cada tipo: rate (partículas/s), life [min,max] s, vx, vy (px/s), spread (px de dispersión al nacer),
   size, shape, colors, ay (aceleración), sway (oscilación horizontal), grow, twinkle. */
export const TYPES = {
  smoke: { rate: 3, life: [2.2, 3.4], vx: [-2, 2], vy: [-13, -8], spread: 1, size: [1, 2], colors: GRAY, sway: 3, grow: true },
  steam: { rate: 2.4, life: [1.8, 2.8], vx: [-1, 1], vy: [-11, -7], spread: 1, size: [1, 1], colors: WHITE, sway: 2.5 },
  sparkle: { rate: 1.6, life: [0.7, 1.3], vx: [0, 0], vy: [0, 0], spread: 6, size: [1, 1], shape: 'plus', colors: GOLD, twinkle: true },
  sparkleW: { rate: 1.4, life: [0.7, 1.3], vx: [0, 0], vy: [0, 0], spread: 7, shape: 'plus', colors: WHITE, twinkle: true },
  sparkleG: { rate: 1.6, life: [0.9, 1.6], vx: [-1, 1], vy: [-8, -4], spread: 5, shape: 'plus', colors: ['#d6ffb0', '#8be36a', '#ffffff'], twinkle: true },
  sparkleP: { rate: 1.4, life: [0.7, 1.3], vx: [0, 0], vy: [0, 0], spread: 6, shape: 'plus', colors: ['#ffd0e6', '#ff8fbf', '#ffffff'], twinkle: true },
  drip: { rate: 1.8, life: [0.9, 1.3], vx: [0, 0], vy: [26, 34], spread: 1, size: [1, 1], colors: WATER, ay: 40 },
  ash: { rate: 2.2, life: [1.2, 2], vx: [-2, 2], vy: [10, 18], spread: 2, size: [1, 1], colors: GRAY, ay: 6, sway: 2 },
  sand: { rate: 4, life: [0.6, 0.9], vx: [0, 0], vy: [14, 20], spread: 0.4, size: [1, 1], colors: ['#ffd84a', '#e8b53a'], ay: 20 },
  confetti: { rate: 7, life: [2, 3.2], vx: [-8, 8], vy: [8, 16], spread: 28, size: [1, 2], colors: CONF, ay: 3, sway: 4, fromTop: true },
  notes: { rate: 0.9, life: [2, 3], vx: [4, 8], vy: [-12, -7], spread: 3, shape: 'note', colors: ['#2a2820', '#4a4636'], sway: 3 },
  zzz: { rate: 0.55, life: [2.6, 3.4], vx: [3, 6], vy: [-8, -5], spread: 1, shape: 'z', colors: ['#ffffff', '#cfe6ff'], sway: 2 },
  fire: { rate: 9, life: [0.35, 0.7], vx: [-2, 2], vy: [-14, -8], spread: 1, size: [1, 1], colors: FIRE },
  rain: { rate: 16, life: [0.7, 1], vx: [-2, -2], vy: [70, 90], spread: 50, size: [1, 1], colors: WATER, fromTop: true, avoid: [0.22, 0.8, 0.35] },
  feathers: { rate: 0.8, life: [2.5, 3.5], vx: [-3, 3], vy: [6, 10], spread: 3, size: [1, 1], colors: ['#ffffff', '#dcecf7'], sway: 4 },
  sweat: { rate: 0.7, life: [0.8, 1.1], vx: [3, 6], vy: [6, 12], spread: 1, size: [1, 2], colors: WATER, ay: 40 },
  dust: { rate: 3, life: [0.6, 1], vx: [-16, -9], vy: [-3, 0], spread: 2, size: [1, 2], colors: ['#e6dcc4', '#cfc2a0'], grow: true },
  splash: { rate: 2.6, life: [0.5, 0.8], vx: [-9, 9], vy: [-30, -18], spread: 3, size: [1, 1], colors: WATER, ay: 90 },
  think: { rate: 0.5, life: [1.8, 2.4], vx: [0, 0], vy: [0, 0], spread: 0, shape: 'dots', colors: ['#2a2820'] },
  fireflies: { rate: 1.5, life: [2, 3.5], vx: [-5, 5], vy: [-5, 3], spread: 12, size: [1, 1], colors: ['#fff3a8', '#ffe066'], sway: 5, twinkle: true },
  petals: { rate: 1.3, life: [2, 3], vx: [-3, 3], vy: [5, 9], spread: 3, size: [1, 1], colors: ['#ff8fbf', '#ffc2dc'], sway: 4 },
  air: { rate: 1.1, life: [3, 5], vx: [-1, 1], vy: [-6, -3], spread: 44, size: [1, 1], colors: ['#ffffffaa', '#e9fff2aa'], sway: 4, spreadY: 40 },
};

/* Efectos por semana. Sin entrada, solo el aire limpio de fondo (a partir de la semana 1). */
const E = (type, x, y, extra) => ({ type, x, y, ...(extra || {}) });
export const FX = {
  0: [E('smoke', 0.06, 0.34), E('ash', 0.06, 0.36, { rate: 0.5 })],
  2: [E('sparkleP', 0.5, 0.08), E('dust', 0.84, 0.78)],
  3: [E('sparkleW', 0.5, 0.2, { rate: 2.4, spread: 14 })],
  4: [E('drip', 0.32, 0.48)],
  5: [E('dust', 0.3, 0.92)],
  6: [E('steam', 0.22, 0.38)],
  7: [E('petals', 0.18, 0.43), E('sparkleP', 0.18, 0.4)],
  9: [E('sparkle', 0.45, 0.5)],
  10: [E('ash', 0.18, 0.42, { rate: 1.4 })],
  11: [E('confetti', 0.5, 0)],
  12: [E('sparkleG', 0.63, 0.48)],
  13: [E('sparkleG', 0.21, 0.6)],
  14: [E('sparkleW', 0.18, 0.36, { rate: 1.1 })],
  15: [E('think', 0.7, 0.12)],
  16: [E('sparkle', 0.32, 0.6, { rate: 0.9 })],
  17: [E('steam', 0.19, 0.37)],
  18: [E('sweat', 0.8, 0.15)],
  19: [E('sparkle', 0.32, 0.43, { rate: 2 })],
  20: [E('sparkle', 0.32, 0.46)],
  21: [E('sand', 0.21, 0.46)],
  22: [E('sparkleW', 0.64, 0.1, { rate: 0.9 })],
  23: [E('dust', 0.12, 0.88), E('sweat', 0.78, 0.14)],
  24: [E('dust', 0.54, 0.5)],
  25: [E('zzz', 0.45, 0.32), E('sparkleW', 0.72, 0.16, { rate: 1.2 })],
  26: [E('sparkle', 0.82, 0.08)],
  27: [E('sparkle', 0.25, 0.4, { rate: 1 })],
  28: [E('fire', 0.82, 0.66)],
  29: [E('dust', 0.3, 0.9)],
  30: [E('sparkle', 0.64, 0.44)],
  31: [E('sparkle', 0.18, 0.3, { rate: 2.2 })],
  32: [E('notes', 0.57, 0.5)],
  33: [E('notes', 0.8, 0.4), E('sparkle', 0.5, 0.3)],
  34: [E('rain', 0.5, 0.1)],
  35: [E('sparkleG', 0.11, 0.14)],
  36: [E('sparkle', 0.2, 0.2, { rate: 0.9 })],
  37: [E('feathers', 0.11, 0.26)],
  38: [E('sparkle', 0.06, 0.4), E('sparkle', 0.94, 0.4)],
  39: [E('sparkleP', 0.43, 0.11), E('sparkleW', 0.43, 0.2, { rate: 1.6 })],
  40: [E('sweat', 0.7, 0.14)],
  41: [E('splash', 0.86, 0.86)],
  42: [E('drip', 0.11, 0.76)],
  43: [E('sweat', 0.8, 0.2), E('sparkle', 0.5, 0.2, { rate: 0.9 })],
  44: [E('confetti', 0.5, 0)],
  45: [E('sparkle', 0.29, 0.42)],
  46: [E('sparkle', 0.5, 0.14, { rate: 2 })],
  47: [E('sparkle', 0.46, 0.04, { rate: 3, spread: 10 })],
  48: [E('fireflies', 0.5, 0.4)],
  49: [E('sparkle', 0.46, 0.08, { rate: 3.5, spread: 12 })],
  50: [E('confetti', 0.5, 0), E('sparkle', 0.57, 0.04)],
  51: [E('sparkle', 0.35, 0.2, { rate: 0.9 })],
  52: [E('sparkle', 0.18, 0.22, { rate: 2.4 })],
};

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

function drawShape(g, p, x, y, a) {
  g.globalAlpha = a;
  g.fillStyle = p.color;
  const s = p.size;
  switch (p.shape) {
    case 'plus': g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); break;
    case 'note': g.fillRect(x, y + 3, 2, 2); g.fillRect(x + 1, y, 1, 4); g.fillRect(x + 2, y, 2, 1); break;
    case 'z': g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x, y + 2, 3, 1); break;
    case 'dots': { const n = 1 + Math.min(2, Math.floor(p.age / p.life * 3.2)); for (let i = 0; i < n; i++) g.fillRect(x + i * 3, y - i, 2, 2); break; }
    default: g.fillRect(x, y, s, s);
  }
}

/* Ahorro de batería: el usuario puede apagar los efectos y se apagan solos con batería baja sin cargar. */
export const fxState = { off: false, lowBattery: false };
try {
  if (navigator.getBattery) navigator.getBattery().then(b => {
    const upd = () => { fxState.lowBattery = b.level <= 0.2 && !b.charging; };
    upd(); b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd);
  }).catch(() => {});
} catch { /* sin API de batería */ }

export function startFx(canvas, week) {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || fxState.off || fxState.lowBattery) return;
  const g = canvas.getContext('2d');
  const defs = (FX[week] || []).map(d => ({ ...TYPES[d.type], ...d, acc: 0 }));
  if (week >= 1) defs.push({ ...TYPES.air, x: 0.5, y: 0.55, acc: 0, type: 'air' });
  if (!defs.length) return;
  const parts = [];
  let last = performance.now(), visible = true, running = false, io = null;
  /* Solo se anima con la pantalla a la vista y el personaje visible; ~20 fps con una espera real entre cuadros
     (sin despertar la CPU a 60 Hz) y se detiene sin pintar nada cuando no hay nadie mirando. */
  const stop = () => { running = false; };
  const kick = () => {
    if (running || !canvas.isConnected || document.hidden || !visible || fxState.off || fxState.lowBattery) return;
    running = true; last = performance.now(); next();
  };
  const next = () => setTimeout(() => requestAnimationFrame(tick), 50);
  const cleanup = () => { stop(); document.removeEventListener('visibilitychange', onVis); if (io) io.disconnect(); };
  const onVis = () => { if (document.hidden) stop(); else kick(); };
  document.addEventListener('visibilitychange', onVis);
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) kick(); else stop(); });
    io.observe(canvas);
  }
  const tick = now => {
    if (!canvas.isConnected) { cleanup(); return; }
    if (!running) return;
    if (document.hidden || !visible || fxState.off || fxState.lowBattery) { stop(); if (fxState.off || fxState.lowBattery) g.clearRect(0, 0, FW, FH); return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    for (const d of defs) {
      d.acc += (d.rate || 1) * dt;
      while (d.acc >= 1) {
        d.acc -= 1;
        const sp = d.spread || 0, spy = d.spreadY || sp;
        let px = d.x * FW + rnd(-sp, sp), py = d.y * FH + rnd(-spy, spy);
        if (d.avoid) { const rx = px / FW; if (rx > d.avoid[0] && rx < d.avoid[1]) px = px < FW / 2 ? d.avoid[0] * FW - 2 : d.avoid[1] * FW + 2; }
        const col = pick(d.colors);
        let alpha = 1, color = col;
        if (col.length === 9) { alpha = parseInt(col.slice(7), 16) / 255; color = col.slice(0, 7); }
        parts.push({ x: px, y: py, vx: rnd(...d.vx), vy: rnd(...d.vy), ay: d.ay || 0, life: rnd(...d.life), age: 0, size: d.size ? Math.round(rnd(d.size[0], d.size[1])) : 1,
          shape: d.shape, color, base: alpha, sway: d.sway || 0, ph: rnd(0, 6.28), grow: d.grow, twinkle: d.twinkle, baseY: py });
      }
    }
    g.clearRect(0, 0, FW, FH);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const t = p.age / p.life;
      let a = p.base * (t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.5) / 0.5));
      if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(p.age * 14 + p.ph);
      const sx = p.sway ? Math.sin(p.age * 2.6 + p.ph) * p.sway * 0.5 : 0;
      const sz = p.grow && t > 0.5 ? p.size + 1 : p.size;
      p.size2 = sz;
      drawShape(g, { ...p, size: sz }, Math.round(p.x + sx), Math.round(p.y), Math.max(0, Math.min(1, a)));
    }
    g.globalAlpha = 1;
    next();
  };
  kick();
}
