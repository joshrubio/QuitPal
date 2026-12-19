import { AVAILABLE } from './avatar-index.js';

/* Una etapa por semana durante el primer año (0 = día 0 ... 52 = día 365). */
export const weekFor = days => Math.max(0, Math.min(52, Math.floor(days / 7)));

/* Sprite disponible más cercano: el de esa semana o, si falta, el anterior. */
export function spriteWeek(days) {
  if (!AVAILABLE.length) return null;
  const w = weekFor(days);
  let best = null;
  for (const a of AVAILABLE) if (a <= w) best = a;
  return best === null ? AVAILABLE[0] : best;
}

export const spriteUrl = w => `img/avatar/w${String(w).padStart(2, '0')}.png`;

/* Pinta el avatar (sprite pixel art de la semana) en `el`. */
export function mountAvatar(el, days) {
  const w = spriteWeek(days);
  if (w === null) return false;
  el.classList.add('sprite');
  const prev = el.querySelector('img.avatar-img');
  const src = spriteUrl(w);
  if (prev && prev.getAttribute('src') === src) return true;
  const img = new Image();
  img.className = 'avatar-img';
  img.alt = 'Tu personaje';
  img.draggable = false;
  img.onload = () => {
    el.querySelectorAll('img.avatar-img').forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 400); });
    el.appendChild(img);
    requestAnimationFrame(() => img.classList.add('in'));
  };
  img.src = src;
  return true;
}

import { WEEK_NAMES } from './avatar-names.js';
export const stageName = days => WEEK_NAMES[weekFor(days)] || '';
