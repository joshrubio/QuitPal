import * as E from './engine.js';
import { INVEST_CATS } from './data.js';

/* Premios sugeridos para gastar dinero ahorrado (el importe se puede cambiar). */
export const TREATS = [
  { icon: '☕', name: 'Un café con calma', price: 3 },
  { icon: '🍰', name: 'Un postre rico', price: 6 },
  { icon: '🎬', name: 'Cine', price: 10 },
  { icon: '📚', name: 'Un libro', price: 15 },
  { icon: '🎧', name: 'Música o un juego', price: 20 },
  { icon: '🍽️', name: 'Cena especial', price: 35 },
  { icon: '💆', name: 'Masaje o spa', price: 45 },
  { icon: '🎁', name: 'Regalo para alguien', price: 25 },
];

export const TREAT_ICONS = ['🎁', '☕', '🍰', '🎬', '📚', '🎧', '🍽️', '💆', '👟', '🌳'];

const catOf = k => INVEST_CATS.find(c => c.k === k) || INVEST_CATS[0];

/** Todo lo que el usuario se ha dado: metas compradas, premios y tiempo reinvertido, del más reciente al más antiguo. */
export function walletLog(state) {
  const out = [];
  for (const g of state.goals || []) if (g.boughtAt) out.push({ t: g.boughtAt, kind: 'goal', id: g.id, icon: g.icon || '🎯', title: g.name, money: g.price });
  for (const w of state.wallet || []) out.push({ t: w.t, kind: 'treat', id: w.id, icon: w.icon || '🎁', title: w.name, money: w.amount });
  for (const x of state.timeInvest || []) {
    const c = catOf(x.cat);
    out.push({ t: x.t, kind: 'time', id: String(x.t), icon: x.icon || c.icon, title: x.name || c.label, min: x.min });
  }
  return out.sort((a, b) => b.t - a.t);
}

export function walletSummary(state, now) {
  const log = walletLog(state);
  return {
    log,
    money: E.balance(state, now),
    timeMin: E.timeBalance(state, now),
    spentMoney: E.spentTotal(state),
    investMin: E.timeStats(state, now).investMin,
    count: log.length,
  };
}
