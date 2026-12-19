export const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

function plugin() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
}

export async function loadBuild() {
  try {
    const r = await fetch('build.json', { cache: 'no-store' });
    return await r.json();
  } catch {
    return { build: 0, repo: '', sha: '' };
  }
}

export async function askNotifPermission() {
  const ln = plugin();
  if (!ln) return false;
  try {
    const cur = await ln.checkPermissions();
    if (cur.display === 'granted') return true;
    const r = await ln.requestPermissions();
    return r.display === 'granted';
  } catch { return false; }
}

/** Sustituye todas las notificaciones pendientes por `list`: [{ id, at (ms), title, body, extra }]. */
export async function scheduleNotifications(list) {
  const ln = plugin();
  if (!ln) return;
  try {
    const pending = await ln.getPending();
    if (pending.notifications.length) await ln.cancel({ notifications: pending.notifications });
    const items = list.map(n => ({ id: n.id, title: n.title, body: n.body, extra: n.extra || {}, schedule: { at: new Date(n.at), allowWhileIdle: true } }));
    if (items.length) await ln.schedule({ notifications: items });
  } catch { /* sin permisos o plugin no disponible */ }
}

/** Llama a `cb(extra)` cuando el usuario toca una notificación. */
export function onNotificationTap(cb) {
  const ln = plugin();
  if (!ln || !ln.addListener) return;
  try { ln.addListener('localNotificationActionPerformed', ev => cb((ev.notification && ev.notification.extra) || {})); } catch { /* sin plugin */ }
}

/** Compara el build instalado con el último release publicado por GitHub Actions. */
export async function checkUpdate(info) {
  if (!info.repo || !info.build) return null;
  const KEY = 'qs_upd_v1', now = Date.now();
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && c.build === info.build && now - c.t < (c.res ? 6 * 3600000 : 15 * 60000)) return c.res;
  } catch { /* sin caché */ }
  const res = await fetchUpdate(info);
  try { localStorage.setItem(KEY, JSON.stringify({ t: now, build: info.build, res })); } catch { /* lleno */ }
  return res;
}

async function fetchUpdate(info) {
  try {
    const r = await fetch(`https://api.github.com/repos/${info.repo}/releases/tags/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return null;
    const rel = await r.json();
    const m = /build:\s*(\d+)/i.exec(rel.body || '');
    const remote = m ? parseInt(m[1], 10) : 0;
    const asset = (rel.assets || []).find(a => a.name.endsWith('.apk'));
    if (remote > info.build && asset) return { build: remote, url: asset.browser_download_url };
  } catch { /* sin red */ }
  return null;
}
