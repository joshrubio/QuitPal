// Personaje low-poly 3D (three.js) que evoluciona según 7 dimensiones (0..1):
// energia, movimiento, piel, cuerpo, mente, foco, orden.
import * as THREE from '../vendor/three-lite.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = x => Math.exp(-x * x);
const CC = new Map();
const col = h => { let c = CC.get(h); if (!c) { c = new THREE.Color(h); CC.set(h, c); } return c; };
const mixTo = (target, a, b, t) => target.copy(col(a)).lerp(col(b), clamp01(t));
const rand = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

const NEG = ['No puedo', 'Solo uno…', 'Fracasaré', 'Qué agobio'];
const POS = ['¡Puedo!', '¡Lo logro!', 'Respiro bien', 'Orgulloso'];
const DEFAULT = { energia: 0, movimiento: 0, piel: 0, cuerpo: 0, mente: 0, foco: 0, orden: 0 };
const TAU = Math.PI * 2;
const HR = 0.64, RX = HR, RY = HR * 0.96, RZ = HR * 0.92; // radios de la cabeza

let R = null;

const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...o });
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
function mk(geo, material, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}
// Añade una variante "con sobrepeso" como morph target (posiciones absolutas).
function morph(geo, fn) {
  const p = geo.attributes.position, a = new Float32Array(p.array), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(a, 3)];
  return geo;
}
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// deformación de la cabeza con sobrepeso: mofletes y papada
function headFat(v) {
  const low = smooth(0.12, -0.6, v.y);
  v.x *= 1.04 + 0.15 * low; v.z *= 1.03 + 0.1 * low;
  v.y -= 0.05 * smooth(-0.3, -0.62, v.y);
  return v;
}
const faceZ = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2));

/* ---------- burbujas de pensamiento ---------- */
const texCache = new Map();
function bubbleTex(text, neg, side) {
  const key = text + side;
  if (texCache.has(key)) return texCache.get(key);
  const W = 320, H = 176, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const fill = neg ? '#4a3b5c' : '#ffffff', line = neg ? '#ff6b81' : '#33c48d', ink = neg ? '#ffe3e7' : '#136e4b';
  const mx = x => (side < 0 ? x : W - x);
  const blobs = [[64, 72, 44], [110, 52, 46], [162, 46, 48], [214, 52, 46], [258, 72, 44], [214, 94, 44], [160, 100, 46], [108, 94, 44]];
  const tail = [[250, 136, 15], [278, 160, 9]];
  const all = blobs.concat(tail);
  g.lineWidth = 9; g.strokeStyle = line; g.fillStyle = fill;
  all.forEach(([x, y, r]) => { g.beginPath(); g.arc(mx(x), y, r, 0, TAU); g.stroke(); });
  all.forEach(([x, y, r]) => { g.beginPath(); g.arc(mx(x), y, r, 0, TAU); g.fill(); });
  let fs = 46;
  g.font = `800 ${fs}px system-ui, sans-serif`;
  while (g.measureText(text).width > 236 && fs > 24) { fs -= 2; g.font = `800 ${fs}px system-ui, sans-serif`; }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, mx(161), 74);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

function build() {
  const canvas = document.createElement('canvas');
  canvas.className = 'char-canvas';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1.1, 0.1, 60);
  camera.position.set(0, 1.95, 8.7);
  camera.lookAt(0, 2.02, 0);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x554a40, 2.2);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4); key.position.set(3, 6, 7);
  const rim = new THREE.DirectionalLight(0x9fd0ff, 1.6); rim.position.set(-5, 4, -6);
  scene.add(hemi, key, rim);

  const world = group(scene);
  const P = {};

  /* ---------- fondo: ventana circular con cielo degradado y colinas ---------- */
  const skyGeo = new THREE.CircleGeometry(3.75, 36);
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
  P.sky = mk(skyGeo, basic(0xffffff, { vertexColors: true }), 0, 2.45, -3.8, world);
  P.skyRing = mk(new THREE.RingGeometry(3.75, 3.92, 36), basic('#2b3656'), 0, 2.45, -3.79, world);
  P.hillMat = lam('#3d4152'); P.hillMat2 = lam('#353849');
  [[-2.4, 1.6, -3.3, 1.9, 6], [0.4, 1.3, -3.5, 2.6, 7], [2.6, 1.8, -3.3, 1.7, 5]].forEach(([x, h, z, r, s], i) => {
    const m = mk(new THREE.ConeGeometry(r, h * 1.4, s), i === 1 ? P.hillMat2 : P.hillMat, x, h * 0.7 - 0.25, z, world);
    m.rotation.y = i * 0.7;
  });

  /* ---------- isla / suelo ---------- */
  P.grass = lam('#6c6650'); P.earth = lam('#4a3d33');
  mk(new THREE.CylinderGeometry(3.0, 2.55, 0.36, 14), [P.earth, P.grass, P.earth], 0, -0.18, 0, world);
  P.lane = group(world, 0, 0.004, 0);
  P.trackMat = lam('#5b5660');
  const track = mk(new THREE.PlaneGeometry(1.25, 5.3), P.trackMat, 0, 0, 0, P.lane);
  track.rotation.x = -Math.PI / 2;
  P.dashMat = basic('#cfd3dc', { transparent: true, opacity: 0.6 });
  P.dashes = [];
  for (let i = 0; i < 7; i++) {
    const d = mk(new THREE.BoxGeometry(0.07, 0.012, 0.34), P.dashMat, 0, 0.006, -2.6 + i * 0.75, P.lane);
    P.dashes.push(d);
  }
  P.shadow = mk(new THREE.CircleGeometry(0.72, 18), basic(0x000000, { transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.012, 0.15, world);
  P.shadow.rotation.x = -Math.PI / 2;

  /* ---------- estantería, planta y desorden ---------- */
  const shelf = group(world, -2.05, 0, -1.3); shelf.rotation.y = 0.55;
  const wood = lam('#9a6b45'), woodD = lam('#7a5236');
  [-0.66, 0.66].forEach(x => mk(new THREE.BoxGeometry(0.08, 1.42, 0.42), woodD, x, 0.71, 0, shelf));
  const boards = [0.06, 0.68, 1.3];
  boards.forEach(y => mk(new THREE.BoxGeometry(1.4, 0.06, 0.44), wood, 0, y, 0, shelf));
  mk(new THREE.BoxGeometry(1.4, 1.42, 0.03), woodD, 0, 0.71, -0.2, shelf);
  shelf.updateMatrixWorld(true);

  const messyPos = [[-1.25, 0.95], [1.35, 1.25], [-1.95, 0.25], [1.95, -0.15], [-0.95, 1.95], [1.05, 2.0], [-1.45, -0.55], [2.2, 0.85], [-2.15, 1.25], [1.25, -0.75]];
  const neatCols = ['#ff7b54', '#ffd166', '#4ecdc4', '#5c7cfa', '#f783ac', '#69db7c', '#ffa94d', '#9775fa', '#38d9a9', '#ff8787'];
  const dirtyCols = ['#6b4f4f', '#5c5c66', '#4f5a45', '#7a6448', '#5a4a5e'];
  P.items = [];
  for (let i = 0; i < 10; i++) {
    const can = i % 4 === 3;
    const h = can ? 0.3 : 0.3 + rand() * 0.22, w = can ? 0.16 : 0.12 + rand() * 0.08;
    const geo = can ? new THREE.CylinderGeometry(0.09, 0.09, h, 7) : new THREE.BoxGeometry(w, h, 0.3);
    const m = mk(geo, lam(dirtyCols[i % 5]), 0, 0, 0, world);
    const row = i < 5 ? 1 : 2, slot = i % 5;
    const np = shelf.localToWorld(new THREE.Vector3(-0.5 + slot * 0.25, boards[row] + 0.03 + h / 2, 0.02));
    const [mx, mz] = messyPos[i];
    P.items.push({ m, h, mp: new THREE.Vector3(mx, 0, mz), mr: [Math.PI / 2 * (i % 2 ? 1 : 0.0) + (rand() - 0.5) * 0.4, rand() * TAU, Math.PI / 2 * (i % 2 ? 0 : 1)],
      np, ny: shelf.rotation.y + (rand() - 0.5) * 0.12, dirty: dirtyCols[i % 5], neat: neatCols[i] });
  }
  // colillas, papeles, paquete y cenicero
  P.trash = [];
  const buttM = lam('#e9e2cf'), tipM = lam('#d98a3a'), paperM = lam('#d8d8d0'), ashM = lam('#6d6f78');
  for (let i = 0; i < 12; i++) {
    let x, z; do { x = (rand() - 0.5) * 5; z = -1.6 + rand() * 4.2; } while (Math.abs(x) < 0.7 || x * x + z * z > 6.8);
    const b = group(world, x, 0.035, z); b.rotation.set(0, rand() * TAU, Math.PI / 2);
    mk(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 5), buttM, 0, 0.03, 0, b);
    mk(new THREE.CylinderGeometry(0.034, 0.034, 0.07, 5), tipM, 0, -0.07, 0, b);
    P.trash.push(b);
  }
  [[-0.9, 0.6], [0.95, 0.4], [-1.7, 1.7], [1.7, 1.6]].forEach(([x, z]) => {
    const p = mk(new THREE.IcosahedronGeometry(0.11, 0), paperM, x, 0.09, z, world); p.rotation.set(rand() * 3, rand() * 3, 0); P.trash.push(p);
  });
  const pack = group(world, 0.85, 0.07, 1.25); pack.rotation.set(0, 0.6, Math.PI / 2);
  mk(new THREE.BoxGeometry(0.13, 0.22, 0.08), lam('#f2f2f2'), 0, 0, 0, pack);
  mk(new THREE.BoxGeometry(0.135, 0.08, 0.085), lam('#c92a2a'), 0, 0.07, 0, pack);
  P.trash.push(pack);
  const tray = group(world, -0.95, 0, 1.35);
  mk(new THREE.CylinderGeometry(0.24, 0.2, 0.08, 8), ashM, 0, 0.04, 0, tray);
  mk(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 8), lam('#3a3a40'), 0, 0.085, 0, tray);
  for (let i = 0; i < 3; i++) { const b = mk(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 5), buttM, Math.cos(i * 2) * 0.08, 0.12, Math.sin(i * 2) * 0.08, tray); b.rotation.set(0.9, i * 2, 0.4); }
  P.trash.push(tray);

  // planta: mustia -> frondosa
  P.plant = group(world, 2.15, 0, -1.15);
  mk(new THREE.CylinderGeometry(0.3, 0.22, 0.42, 8), lam('#c56a43'), 0, 0.21, 0, P.plant);
  mk(new THREE.CylinderGeometry(0.31, 0.31, 0.07, 8), lam('#a8553a'), 0, 0.42, 0, P.plant);
  P.leafMat = lam('#7d6b45');
  P.leaves = [];
  for (let i = 0; i < 8; i++) {
    const pivot = group(P.plant, 0, 0.42, 0); pivot.rotation.y = (i / 8) * TAU + (i % 2) * 0.3;
    const leaf = mk(new THREE.IcosahedronGeometry(0.2, 0), P.leafMat, 0, 0.32, 0, pivot);
    leaf.scale.set(0.6, 1.9, 0.25);
    P.leaves.push({ pivot, k: 0.8 + (i % 3) * 0.2 });
  }
  P.flower = mk(new THREE.IcosahedronGeometry(0.1, 0), lam('#ff8fab', { emissive: '#ff4f7d', emissiveIntensity: 0.25 }), 0, 1.25, 0, P.plant);

  /* ---------- personaje ---------- */
  P.skin = lam('#b3a98a', { side: THREE.DoubleSide });
  P.shirt = lam('#6d6a73'); P.shirt2 = lam('#58565e'); P.pants = lam('#55555f'); P.stripe = lam('#8a8a92');
  P.hair = lam('#3a2a22'); P.shoe = lam('#7a7a80'); P.sole = lam('#d9d9d9'); P.sock = lam('#e8e8e8');
  const hero = group(world, 0, 0, 0.15); P.hero = hero;
  const hips = group(hero, 0, 1.085, 0); P.hips = hips;

  // cadera (pantalón)
  const hipGeo = morph(lathe([[0.001, -0.22], [0.27, -0.22], [0.33, -0.12], [0.335, 0.0], [0.3, 0.06], [0.001, 0.06]], 10).scale(1, 1, 0.8),
    v => { const k = 1.28 + 0.14 * smooth(-0.2, 0.08, v.y); v.x *= k; v.z *= k * 1.04; if (v.z > 0) v.z += 0.1 * smooth(-0.2, 0.08, v.y); });
  P.hipMesh = mk(hipGeo, P.pants, 0, 0, 0, hips); P.hipMesh.frustumCulled = false;

  const mkLeg = sd => {
    const hip = group(hips, sd * 0.18, -0.1, 0);
    const thigh = mk(new THREE.CapsuleGeometry(0.15, 0.26, 2, 8), P.pants, 0, -0.22, 0, hip);
    const knee = group(hip, 0, -0.44, 0);
    const shin = mk(new THREE.CapsuleGeometry(0.125, 0.26, 2, 8), P.pants, 0, -0.2, 0, knee);
    const stripe = mk(new THREE.BoxGeometry(0.03, 0.5, 0.06), P.stripe, sd * 0.125, -0.17, 0, knee);
    mk(new THREE.CylinderGeometry(0.105, 0.11, 0.07, 8), P.sock, 0, -0.39, 0, knee);
    const foot = group(knee, 0, -0.42, 0);
    const up = mk(new THREE.SphereGeometry(0.15, 8, 5), P.shoe, 0, -0.02, 0.06, foot); up.scale.set(0.82, 0.6, 1.35);
    const sole = mk(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 8), P.sole, 0, -0.095, 0.07, foot); sole.scale.set(0.85, 1, 1.4);
    return { hip, knee, foot, thigh, shin, stripe };
  };
  P.legL = mkLeg(-1); P.legR = mkLeg(1);

  const spine = group(hips); P.spine = spine;
  const torsoGeo = morph(lathe([[0.001, -0.1], [0.375, -0.1], [0.37, 0.04], [0.35, 0.28], [0.39, 0.5], [0.45, 0.66], [0.44, 0.77], [0.33, 0.86], [0.15, 0.91], [0.001, 0.91]], 11).scale(1, 1, 0.78),
    v => {
      const y = v.y, f = 1.18 + 0.58 * gauss((y - 0.22) / 0.3) - 0.1 * smooth(0.62, 0.9, y);
      v.x *= f; v.z *= f * 1.05;
      if (v.z > 0) v.z += 0.26 * gauss((y - 0.22) / 0.22) * Math.min(1, v.z / 0.25);
    });
  P.torso = mk(torsoGeo, P.shirt, 0, 0, 0, spine); P.torso.frustumCulled = false;
  const collar = mk(new THREE.TorusGeometry(0.155, 0.04, 4, 10), P.shirt2, 0, 0.88, 0.0, spine); collar.rotation.x = Math.PI / 2;
  // emblema en el pecho (rayo)
  const em = new THREE.Shape();
  em.moveTo(0.03, 0.09); em.lineTo(-0.05, -0.01); em.lineTo(0.0, -0.01); em.lineTo(-0.03, -0.09); em.lineTo(0.05, 0.02); em.lineTo(0.0, 0.02); em.closePath();
  P.emblemMat = basic('#9a98a0');
  P.emblem = mk(new THREE.ShapeGeometry(em), P.emblemMat, 0.12, 0.6, 0.36, spine);

  const mkArm = sd => {
    const sh = group(spine, sd * 0.43, 0.7, 0);
    const sleeve = mk(new THREE.CapsuleGeometry(0.14, 0.12, 2, 8), P.shirt2, 0, -0.1, 0, sh);
    const upper = mk(new THREE.CapsuleGeometry(0.1, 0.24, 2, 7), P.skin, 0, -0.2, 0, sh);
    const el = group(sh, 0, -0.38, 0);
    const fore = mk(new THREE.CapsuleGeometry(0.092, 0.2, 2, 7), P.skin, 0, -0.14, 0, el);
    const hand = mk(new THREE.IcosahedronGeometry(0.115, 1), P.skin, 0, -0.34, 0.01, el); hand.scale.set(0.85, 1, 0.95);
    const thumb = mk(new THREE.IcosahedronGeometry(0.045, 0), P.skin, -sd * 0.07, -0.3, 0.06, el);
    return { sh, el, sleeve, upper, fore, hand, thumb };
  };
  P.armL = mkArm(-1); P.armR = mkArm(1);

  P.neck = mk(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 8), P.skin, 0, 0.92, 0, spine);
  const head = group(spine, 0, 0.98, 0.02); P.head = head;
  const skull = group(head, 0, 0.54, 0); P.skull = skull;
  const headGeo = morph(new THREE.IcosahedronGeometry(HR, 2).scale(1, 0.96, 0.92), headFat);
  P.headMesh = mk(headGeo, P.skin, 0, 0, 0, skull); P.headMesh.frustumCulled = false;

  // piezas fijadas a la superficie de la cara (siguen los mofletes al engordar)
  P.pins = [];
  const pin = (m, x, y, off = 0) => {
    const a = new THREE.Vector3(x, y, faceZ(x, y)), b = headFat(a.clone());
    m.userData.pin = [a, b, off]; m.position.copy(a); m.position.z += off;
    P.pins.push(m); skull.add(m); return m;
  };

  // orejas
  [-1, 1].forEach(sd => {
    const ear = mk(new THREE.SphereGeometry(0.12, 6, 5), P.skin, sd * 0.62, -0.03, -0.02, skull); ear.scale.set(0.45, 1, 0.75);
  });
  // ojos
  const white = basic('#fbfbf7'), irisM = lam('#5a3d2b'), pupilM = basic('#16121a');
  P.eyes = []; P.lids = []; P.bags = []; P.brows = []; P.hl = [];
  P.lidMat = P.skin;
  [-1, 1].forEach(sd => {
    const eg = new THREE.Group(); eg.rotation.y = sd * 0.3; eg.scale.set(1, 1.18, 0.5);
    pin(eg, sd * 0.22, 0.03, -0.035);
    mk(new THREE.SphereGeometry(0.11, 12, 8), white, 0, 0, 0, eg);
    const look = group(eg);
    mk(new THREE.SphereGeometry(0.07, 10, 6), irisM, 0, 0, 0.055, look);
    mk(new THREE.SphereGeometry(0.042, 8, 6), pupilM, 0, 0, 0.088, look);
    const hl = mk(new THREE.SphereGeometry(0.021, 6, 4), basic('#ffffff'), 0.028, 0.032, 0.118, look);
    const lid = mk(new THREE.SphereGeometry(0.118, 12, 6, 0, TAU, 0, Math.PI / 2), P.skin, 0, 0, 0, eg);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 4), lam('#6e4f6c'));
    bag.scale.set(1.15, 0.42, 0.3);
    pin(bag, sd * 0.22, -0.085, -0.02);
    const brow = mk(new THREE.BoxGeometry(0.19, 0.045, 0.05), P.hair);
    brow.userData.sd = sd;
    pin(brow, sd * 0.22, 0.2, 0.0);
    P.eyes.push({ eg, look }); P.lids.push(lid); P.bags.push(bag); P.brows.push(brow); P.hl.push(hl);
    P.irisM = irisM;
  });
  // nariz, mejillas, boca
  const nose = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), P.skin); nose.scale.set(1, 0.8, 0.9);
  pin(nose, 0, -0.1, 0.02);
  P.blush = [];
  P.blushMat = basic('#ff8a8a', { transparent: true, opacity: 0 });
  [-1, 1].forEach(sd => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), P.blushMat); b.rotation.y = sd * 0.62; b.scale.y = 0.7;
    pin(b, sd * 0.37, -0.13, 0.012); P.blush.push(b);
  });
  P.mouthMat = basic('#5a2230');
  P.mouth = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 4, 12, Math.PI), P.mouthMat);
  pin(P.mouth, 0, -0.29, 0.0);
  P.mouthOpen = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12, Math.PI, Math.PI), basic('#7a2433'));
  pin(P.mouthOpen, 0, -0.29, 0.005);
  P.teeth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.01), basic('#ffffff'));
  pin(P.teeth, 0, -0.302, 0.01);
  P.pant = new THREE.Mesh(new THREE.CircleGeometry(0.055, 10), basic('#4a1c27'));
  pin(P.pant, 0, -0.31, 0.006);
  // granitos
  P.spots = [];
  const spotM = lam('#b65a52');
  [[-0.34, -0.06], [0.31, -0.2], [-0.25, -0.24], [0.38, 0.0], [-0.1, 0.36], [0.16, 0.32], [0.08, -0.45], [-0.4, -0.18]].forEach(([x, y]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 0), spotM); P.spots.push(pin(s, x, y, 0.0));
  });

  // pelo: casquete + flequillo con volumen
  const cap = mk(new THREE.SphereGeometry(HR * 1.07, 12, 6, 0, TAU, 0, Math.PI * 0.5), P.hair, 0, 0.03, -0.02, skull);
  cap.rotation.x = -0.5; cap.scale.set(1, 0.98, 0.98);
  P.tufts = [];
  [[-0.32, 0.5, 0.3, 0.2], [-0.08, 0.6, 0.34, 0.23], [0.18, 0.58, 0.32, 0.22], [0.38, 0.45, 0.26, 0.18], [0.0, 0.66, 0.0, 0.24], [-0.3, 0.56, -0.15, 0.2], [0.3, 0.56, -0.12, 0.2]].forEach(([x, y, z, r], i) => {
    const t = mk(new THREE.IcosahedronGeometry(r, 0), P.hair, x, y, z, skull);
    t.scale.set(1.15, 0.7, 1);
    t.userData = { base: [0.35 + (i % 3) * 0.1, i * 0.4, (x > 0 ? -1 : 1) * 0.2], mess: [(rand() - 0.5) * 2, rand() * 3, (rand() - 0.5) * 2], y };
    P.tufts.push(t);
  });
  [-1, 1].forEach(sd => { const sb = mk(new THREE.BoxGeometry(0.06, 0.18, 0.12), P.hair, sd * 0.6, 0.1, 0.1, skull); sb.rotation.z = sd * 0.15; });
  // cinta deportiva (aparece con buena forma física)
  P.band = mk(new THREE.TorusGeometry(HR * 0.97, 0.055, 4, 18), lam('#ff5a5f'), 0, 0.27, 0.0, skull);
  P.band.rotation.x = Math.PI / 2 - 0.3; P.band.scale.set(1, 0.93, 1);

  // sudor y vaho
  P.sweat = [];
  const sweatM = lam('#8fdcff', { emissive: '#2a7da8', emissiveIntensity: 0.3 });
  [-1, 1].forEach((sd, i) => {
    const d = mk(new THREE.IcosahedronGeometry(0.055, 0), sweatM, sd * 0.56, 0.25, 0.22, skull);
    d.scale.set(0.8, 1.35, 0.8); d.userData = { sd, i }; P.sweat.push(d);
  });
  P.puffs = [];
  for (let i = 0; i < 4; i++) {
    const p = mk(new THREE.IcosahedronGeometry(0.1, 0), basic('#dfe6f2', { transparent: true, opacity: 0, depthWrite: false }), 0, -0.3, 0.6, skull);
    P.puffs.push(p);
  }

  /* ---------- mente: nube de tormenta / sol / pensamientos ---------- */
  P.cloud = group(world, 0, 4.35, 0.1);
  P.cloudMat = lam('#3f4254');
  [[0, 0.05, 0, 0.44], [-0.45, -0.08, 0.05, 0.34], [0.46, -0.06, 0, 0.36], [0.18, 0.3, -0.08, 0.32], [-0.22, 0.24, 0.05, 0.28], [0.8, -0.14, -0.05, 0.22], [-0.78, -0.15, 0, 0.2]].forEach(([x, y, z, r]) => {
    const m = mk(new THREE.IcosahedronGeometry(r, 1), P.cloudMat, x, y, z, P.cloud); m.scale.y = 0.85;
  });
  const bolt = new THREE.Shape();
  bolt.moveTo(0.1, 0); bolt.lineTo(-0.12, -0.32); bolt.lineTo(0.01, -0.32); bolt.lineTo(-0.16, -0.72); bolt.lineTo(0.18, -0.26); bolt.lineTo(0.05, -0.26); bolt.closePath();
  P.bolt = mk(new THREE.ShapeGeometry(bolt), basic('#ffe14d', { side: THREE.DoubleSide }), 0.15, -0.3, 0.4, P.cloud);
  P.rain = [];
  const rainM = basic('#8fb4ff', { transparent: true, opacity: 0.8 });
  for (let i = 0; i < 6; i++) { const d = mk(new THREE.BoxGeometry(0.025, 0.14, 0.025), rainM, -0.6 + i * 0.24, -0.4, 0.1 + (i % 2) * 0.15, P.cloud); d.userData.o = rand(); P.rain.push(d); }

  P.sun = group(world, 2.35, 4.55, -2.4);
  mk(new THREE.IcosahedronGeometry(0.48, 1), basic('#ffd43b'), 0, 0, 0, P.sun);
  mk(new THREE.CircleGeometry(0.85, 20), basic('#ffe066', { transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, -0.1, P.sun);
  P.rays = group(P.sun);
  for (let i = 0; i < 10; i++) {
    const r = mk(new THREE.ConeGeometry(0.08, 0.3, 4), basic('#ffc93c'), 0, 0, 0, P.rays);
    const a = i / 10 * TAU; r.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0); r.rotation.z = a - Math.PI / 2;
  }

  P.slots = [-1, 1].map((sd, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(NEG[i], true, sd), transparent: true, opacity: 0, depthTest: false }));
    sp.scale.set(2.1, 2.1 * 176 / 320, 1); sp.renderOrder = 10;
    world.add(sp);
    return { sp, sd, thr: i ? 0.62 : 0.38, neg: true, idx: i, op: 0, timer: rand() * 2 };
  });

  // foco: fragmentos dispersos -> anillo orbitando
  P.shards = [];
  P.shardMat = lam('#8a8a99', { emissive: '#000000' });
  for (let i = 0; i < 9; i++) {
    const m = mk(new THREE.OctahedronGeometry(0.085, 0), P.shardMat, 0, 0, 0, world);
    m.scale.y = 1.4;
    m.userData = { rp: new THREE.Vector3((rand() - 0.5) * 3.4, 1.9 + rand() * 1.9, (rand() - 0.5) * 2 + 0.3), ph: rand() * TAU, f: 0.7 + rand() * 1.5 };
    P.shards.push(m);
  }

  R = window.__char = { canvas, renderer, scene, camera, hemi, key, rim, world, P, cur: { ...DEFAULT }, tar: { ...DEFAULT }, t: 0, last: 0, phase: 0, drag: 0, running: false, container: null, flash: 0, blink: 3, skyKey: -1 };
  R.step = (secs, fps = 30) => { for (let i = 0; i < secs * fps; i++) step(1 / fps); }; // depuración

  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, d: R.drag }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (down) R.drag = Math.max(-1.4, Math.min(1.4, down.d + (e.clientX - down.x) / 110)); });
  const up = () => { down = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  return R;
}

const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpC = new THREE.Color();

function paintSky(mn, avg) {
  const k = Math.round(mn * 40) * 100 + Math.round(avg * 40);
  if (k === R.skyKey) return;
  R.skyKey = k;
  const top = new THREE.Color().copy(col('#2a2e44')).lerp(col('#58aee8'), mn * 0.7 + avg * 0.3);
  const bot = new THREE.Color().copy(col('#4b4358')).lerp(col('#ffe0b0'), mn * 0.6 + avg * 0.4);
  const g = R.P.sky.geometry, p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const t = clamp01((p.getY(i) + 3.75) / 7.5);
    tmpC.copy(bot).lerp(top, t);
    c.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
  }
  c.needsUpdate = true;
}

function applyTraits(dt) {
  const { P, cur: c } = R, t = R.t;
  const e = c.energia, m = c.movimiento, pk = c.piel, bd = c.cuerpo, mn = c.mente, fc = c.foco, od = c.orden;
  const avg = (e + m + pk + bd + mn + fc + od) / 7;
  const fat = 1 - bd;

  /* ambiente */
  paintSky(mn, avg);
  mixTo(R.hemi.color, '#a3a8c0', '#ffffff', avg); mixTo(R.hemi.groundColor, '#3a3634', '#7a6650', avg);
  R.hemi.intensity = lerp(1.9, 2.3, avg) + (R.flash > 0 ? 2.5 : 0);
  R.key.intensity = lerp(1.9, 2.6, avg);
  mixTo(P.grass.color, '#6f6a55', '#7cc36b', od * 0.7 + avg * 0.3);
  mixTo(P.earth.color, '#463a32', '#8b5e3c', avg);
  mixTo(P.hillMat.color, '#3a3e50', '#5fae6e', mn * 0.5 + avg * 0.5);
  mixTo(P.hillMat2.color, '#33364a', '#4c9a63', mn * 0.5 + avg * 0.5);
  mixTo(P.skyRing.material.color, '#262f4a', '#3c5a86', avg);
  mixTo(P.trackMat.color, '#57535d', '#d0603f', m);

  /* colores del personaje */
  mixTo(P.skin.color, '#aea684', '#f1b48c', pk);
  P.skin.emissive.set('#ff7a4a'); P.skin.emissiveIntensity = smooth(0.6, 1, pk) * 0.12;
  const fit = (e + bd + m) / 3;
  mixTo(P.shirt.color, '#6d6a73', '#1fb39b', fit);
  mixTo(P.shirt2.color, '#5a5860', '#14897a', fit);
  mixTo(P.emblemMat.color, '#8c8a92', '#ffe066', fit);
  mixTo(P.pants.color, '#56565f', '#2c3c6e', (bd + m) / 2);
  mixTo(P.stripe.color, '#6a6a72', '#ffffff', (bd + m) / 2);
  mixTo(P.shoe.color, '#77777d', '#ff6b3d', m);
  mixTo(P.sole.color, '#a9a9a9', '#ffffff', m);
  mixTo(P.hair.color, '#3a2c25', '#3b2416', pk);
  mixTo(P.irisM.color, '#4a3a30', '#6b3f1f', e);
  P.spots.forEach((s, i) => { const k = clamp01((1 - pk) * 8 - i); s.scale.setScalar(Math.max(0.001, k)); s.visible = k > 0.01; });
  P.blushMat.opacity = smooth(0.45, 1, pk) * 0.55;

  /* cuerpo (sobrepeso -> atlético) */
  P.torso.morphTargetInfluences[0] = fat;
  P.hipMesh.morphTargetInfluences[0] = fat;
  P.headMesh.morphTargetInfluences[0] = fat;
  P.pins.forEach(pm => { const [a, b, off] = pm.userData.pin; pm.position.lerpVectors(a, b, fat); pm.position.z += off; });
  const limb = lerp(1.38, 1, bd);
  [P.armL, P.armR].forEach((a, i) => {
    const sd = i ? 1 : -1;
    a.sh.position.x = sd * lerp(0.56, 0.43, bd);
    a.upper.scale.set(limb, 1, limb); a.sleeve.scale.set(lerp(1.32, 1, bd), 1, lerp(1.32, 1, bd));
    a.fore.scale.set(lerp(1.25, 1, bd), 1, lerp(1.25, 1, bd));
  });
  [P.legL, P.legR].forEach((l, i) => {
    const sd = i ? 1 : -1;
    l.hip.position.x = sd * lerp(0.22, 0.18, bd);
    l.thigh.scale.set(lerp(1.4, 1, bd), 1, lerp(1.4, 1, bd));
    l.shin.scale.set(lerp(1.22, 1, bd), 1, lerp(1.22, 1, bd));
    l.stripe.position.x = sd * 0.125 * lerp(1.22, 1, bd);
  });
  P.neck.scale.set(lerp(1.35, 1, bd), 1, lerp(1.35, 1, bd));
  P.emblem.position.z = 0.355 + fat * 0.16; P.emblem.position.x = 0.12 + fat * 0.04;

  /* respiración */
  const bw = lerp(4.2, 1.4, m), ba = lerp(0.055, 0.015, m);
  const br = Math.sin(t * bw);
  P.torso.scale.set(1 + br * ba, 1 + br * ba * 0.35, 1 + br * ba * 1.2);

  /* postura y marcha */
  const run = smooth(0.35, 0.85, m);
  const slouch = lerp(0.3, -0.03, e);
  const speed = lerp(2.3, 10.5, m * m);
  R.phase += dt * speed;
  const ph = R.phase;
  const hipA = lerp(0.2, 0.9, Math.pow(m, 1.2));
  const kneeA = lerp(0.25, 1.7, run);
  const legs = [P.legL, P.legR];
  legs.forEach((l, i) => {
    const p = ph + i * Math.PI;
    l.hip.rotation.x = -Math.sin(p) * hipA - run * 0.15;
    l.knee.rotation.x = 0.06 + Math.max(0, Math.cos(p)) * kneeA + run * 0.25;
    l.foot.rotation.x = -l.hip.rotation.x * 0.3 - l.knee.rotation.x * 0.45 + (1 - m) * Math.max(0, Math.sin(p)) * 0.2;
  });
  const bounce = m < 0.04 ? 0 : Math.abs(Math.cos(ph)) * lerp(0.03, 0.14, run);
  const dip = (1 - Math.abs(Math.cos(ph))) * (0.035 + run * 0.06); // flexión al apoyar
  P.hips.position.y = 1.085 + bounce - dip - (1 - m) * 0.02 + run * 0.02;
  P.hips.rotation.y = Math.sin(ph) * lerp(0.06, 0.16, run);
  P.hips.rotation.z = Math.cos(ph) * lerp(0.06, 0.02, m); // balanceo pesado
  P.spine.rotation.x = slouch + run * 0.18 + br * ba * 0.3;
  P.spine.rotation.y = -Math.sin(ph) * lerp(0.04, 0.2, run);
  P.spine.rotation.z = -P.hips.rotation.z * 0.6;
  const armA = lerp(0.12, 0.95, Math.pow(m, 1.1));
  [P.armL, P.armR].forEach((a, i) => {
    const sd = i ? 1 : -1, p = ph + i * Math.PI;
    a.sh.rotation.x = Math.sin(p) * armA - P.spine.rotation.x * 0.7 + run * 0.1;
    a.sh.rotation.z = sd * (lerp(0.42, 0.06, bd) + lerp(0.0, 0.12, run));
    a.el.rotation.x = -lerp(0.12, 1.55, run) - Math.max(0, Math.sin(p)) * 0.35 * run - lerp(0, 0.25, smooth(0.15, 0.4, m)) * (1 - run);
    a.sh.position.y = 0.7 + br * ba * 0.6;
  });
  P.head.rotation.x = lerp(0.08, 0.02, e) - P.spine.rotation.x * lerp(0.55, 0.95, e) - run * 0.05;
  const wander = (1 - fc);
  P.head.rotation.y = (Math.sin(t * 1.7) * 0.3 + Math.sin(t * 0.63 + 1) * 0.25) * wander - P.spine.rotation.y * 0.8;
  P.head.rotation.z = Math.sin(t * 1.1) * 0.08 * wander;
  P.hero.rotation.y = R.drag + Math.sin(t * 0.3) * 0.38;
  P.lane.rotation.y = P.hero.rotation.y;
  P.shadow.scale.setScalar(lerp(1.15, 0.95, bd) * (1 - bounce * 0.8));

  // suelo que avanza
  const flow = dt * speed * lerp(0.05, 0.16, run) * (m < 0.04 ? 0.3 : 1);
  P.dashes.forEach(d => {
    d.position.z -= flow;
    if (d.position.z < -2.62) d.position.z += 5.25;
    d.scale.z = clamp01((2.62 - Math.abs(d.position.z)) * 3) + 0.001;
  });
  P.dashMat.opacity = lerp(0.35, 0.85, m);

  /* cara */
  R.blink -= dt;
  let blink = 0;
  if (R.blink < 0) { blink = Math.sin(clamp01(-R.blink / 0.16) * Math.PI); if (R.blink < -0.16) R.blink = 1.8 + Math.random() * 3.5; }
  const lidA = lerp(0.22, -1.2, e) + Math.sin(t * 0.7) * 0.05 * (1 - e);
  P.lids.forEach(l => { l.rotation.x = lerp(lidA, 1.55, blink); });
  P.bags.forEach(b => { b.visible = e < 0.98; b.scale.set(1.15, 0.42 * (1 - e) + 0.001, 0.3); });
  P.hl.forEach(h => { h.scale.setScalar(lerp(0.45, 1.2, e)); });
  const dart = wander * 0.35;
  P.eyes.forEach(({ look }) => {
    look.rotation.y = Math.sin(t * 3.1) * dart + Math.sin(t * 7.3) * dart * 0.4;
    look.rotation.x = Math.cos(t * 2.3) * dart * 0.6 + lerp(0.15, 0, e);
  });
  const happy = smooth(0.1, 0.9, mn * 0.7 + e * 0.3);
  P.brows.forEach(b => {
    const sd = b.userData.sd, ang = lerp(-0.42, 0.12, mn);
    b.rotation.set(0, sd * 0.3, -sd * ang);
    b.position.y += lerp(-0.02, 0.03, mn) + (mn < 0.4 ? Math.sin(t * 9) * 0.004 : 0);
  });
  const curve = lerp(1, -1, happy);
  P.mouth.scale.set(lerp(0.85, 1.1, happy), curve * lerp(0.7, 1, Math.abs(curve)), 1);
  P.mouth.position.y += -curve * 0.04;
  const joy = smooth(0.7, 1, happy);
  P.mouthOpen.scale.set(1, Math.max(0.001, joy * 0.85), 1); P.mouthOpen.position.y += 0.002;
  P.teeth.visible = joy > 0.3; P.teeth.scale.x = joy;
  const pant = (1 - smooth(0.15, 0.6, m)) * (1 - joy);
  P.pant.visible = pant > 0.05;
  P.pant.scale.set(0.8 * pant, (0.6 + Math.max(0, br) * 0.6) * pant + 0.001, 1);
  P.mouth.visible = pant < 0.85 || Math.max(0, br) < 0.4;

  // pelo: despeinado -> peinado
  const mess = clamp01(1 - (od * 0.5 + e * 0.5));
  P.tufts.forEach(tf => {
    const { base, mess: ms } = tf.userData;
    tf.rotation.set(lerp(base[0], ms[0], mess), lerp(base[1], ms[1], mess), lerp(base[2], ms[2], mess));
  });
  P.band.scale.setScalar(Math.max(0.001, smooth(0.6, 0.9, m))); P.band.visible = m > 0.6;
  P.band.scale.y = P.band.scale.x * 0.93;

  // sudor y vaho
  P.sweat.forEach(d => {
    const k = (t * 0.55 + d.userData.i * 0.5) % 1;
    const s = 1 - smooth(0.35, 0.7, mn);
    d.visible = s > 0.02;
    d.position.y = 0.32 - k * 0.42;
    d.scale.set(0.8 * s, 1.35 * s, 0.8 * s);
  });
  const puffK = 1 - smooth(0.2, 0.65, m);
  P.puffs.forEach((p, i) => {
    const k = (t * (bw / TAU) + i / P.puffs.length) % 1;
    p.visible = puffK > 0.02;
    p.position.set(Math.sin(i * 2.3) * 0.08 * k, -0.3 - k * 0.12 + k * k * 0.25, 0.62 + k * 0.85);
    p.scale.setScalar(0.35 + k * 1.3);
    p.material.opacity = (1 - k) * 0.6 * puffK;
  });

  /* nube / sol */
  const storm = Math.pow(1 - mn, 0.9);
  const cs = Math.max(0.001, smooth(0, 0.8, storm));
  P.cloud.scale.setScalar(cs * (1 + Math.sin(t * 1.3) * 0.03)); P.cloud.visible = cs > 0.01;
  P.cloud.position.set(Math.sin(t * 0.5) * 0.12 * storm + (1 - storm) * -1.6, 4.35 + Math.sin(t * 0.8) * 0.05, 0.1);
  mixTo(P.cloudMat.color, '#f0f4fa', '#3e4153', storm);
  R.flash -= dt;
  if (R.flash <= 0 && storm > 0.45 && Math.sin(t * 1.7) > 0.992) R.flash = 0.14;
  P.bolt.visible = R.flash > 0;
  P.rain.forEach(d => {
    const k = (t * 1.6 + d.userData.o) % 1;
    d.visible = storm > 0.35;
    d.position.y = -0.35 - k * 0.55;
    d.material.opacity = (1 - k) * 0.85 * smooth(0.35, 0.7, storm);
  });
  const sunS = smooth(0.4, 1, mn);
  P.sun.scale.setScalar(Math.max(0.001, sunS * (1 + Math.sin(t * 2) * 0.04))); P.sun.visible = sunS > 0.01;
  P.sun.position.y = lerp(4.0, 4.55, sunS);
  P.rays.rotation.z = t * 0.35;

  /* pensamientos */
  P.slots.forEach(s => {
    s.timer += dt;
    const wantNeg = mn < s.thr;
    const want = (wantNeg !== s.neg || s.timer > 4.2) ? 0 : 1;
    s.op += (want - s.op) * Math.min(1, dt * 3.5);
    if (want === 0 && s.op < 0.03) {
      s.neg = wantNeg; s.idx = (s.idx + 2) % 4; s.timer = 0;
      s.sp.material.map = bubbleTex((s.neg ? NEG : POS)[s.idx], s.neg, s.sd);
      s.sp.material.needsUpdate = true;
    }
    s.sp.material.opacity = s.op;
    s.sp.visible = s.op > 0.02;
    const pop = 0.85 + 0.15 * s.op;
    s.sp.scale.set(2.1 * pop, 2.1 * 176 / 320 * pop, 1);
    s.sp.position.set(s.sd * 2.05, 3.05 + Math.sin(t * 0.9 + s.sd) * 0.07 + (s.neg ? 0 : 0.15), 0.6);
  });

  /* foco */
  const order = smooth(0.1, 0.9, fc);
  P.shards.forEach((s, i) => {
    const { rp, ph: p0, f } = s.userData;
    const ang = (i / P.shards.length) * TAU + t * 0.8;
    tmpV.set(Math.cos(ang) * 0.95, 3.55 + Math.sin(ang * 2) * 0.02, Math.sin(ang) * 0.95 * 0.55 + 0.15);
    const j = 1 - order;
    tmpV2.set(rp.x + Math.sin(t * f + p0) * 0.55, rp.y + Math.cos(t * f * 1.3 + p0) * 0.4, rp.z + Math.sin(t * f * 0.7 + p0) * 0.4);
    s.position.lerpVectors(tmpV2, tmpV, order);
    s.rotation.set(t * f * j + order * 0.0, t * (f * j + order * 1.5), 0);
  });
  mixTo(P.shardMat.color, '#7d7d8c', '#5ce1ff', fc);
  mixTo(P.shardMat.emissive, '#000000', '#1a8fb0', fc);

  /* orden */
  P.items.forEach((it, i) => {
    const s0 = 0.06 + i * 0.088, p = smooth(s0, s0 + 0.035, od);
    const lift = Math.sin(p * Math.PI) * 0.35;
    it.m.position.lerpVectors(it.mp, it.np, p);
    it.m.position.y = lerp(0.09, it.np.y, p) + lift;
    it.m.rotation.set(lerp(it.mr[0], 0, p), lerp(it.mr[1], it.ny, p), lerp(it.mr[2], 0, p));
    mixTo(it.m.material.color, it.dirty, it.neat, p);
  });
  P.trash.forEach((b, i) => { const k = 1 - smooth(i / P.trash.length * 0.7, i / P.trash.length * 0.7 + 0.3, od); b.scale.setScalar(Math.max(0.001, k)); b.visible = k > 0.01; });
  const lush = smooth(0.15, 0.9, od);
  mixTo(P.leafMat.color, '#7d6b45', '#3fbf6a', lush);
  P.leaves.forEach(({ pivot, k }, i) => {
    pivot.rotation.x = lerp(1.35, 0.35 + (i % 2) * 0.2, lush) + Math.sin(t * 1.2 + i) * 0.03;
    pivot.scale.setScalar(lerp(0.7, 1.05, lush) * k);
  });
  P.flower.scale.setScalar(Math.max(0.001, smooth(0.75, 1, od))); P.flower.visible = od > 0.75;
}

function step(dt) {
  R.t += dt;
  for (const k in R.cur) R.cur[k] += (R.tar[k] - R.cur[k]) * Math.min(1, dt * 1.5);
  applyTraits(dt);
  R.renderer.render(R.scene, R.camera);
}

function frame(now) {
  if (!R || !R.canvas.isConnected) { if (R) R.running = false; return; }
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (R.last || now)) / 1000); R.last = now;
  step(dt);
}

function fit() {
  if (!R || !R.container) return;
  const w = R.container.clientWidth || 340, h = R.container.clientHeight || 280;
  R.renderer.setSize(w, h, false);
  R.camera.aspect = w / h;
  R.camera.fov = w / h < 1.1 ? 48 : 40;
  R.camera.updateProjectionMatrix();
}

/** Monta (o reutiliza) el personaje dentro de `container`. Devuelve false si no hay WebGL. */
export function mountCharacter(container, domains) {
  try { if (!R) build(); } catch (e) {
    container.innerHTML = '<div class="muted small" style="padding:40px 10px;text-align:center">Este dispositivo no admite gráficos 3D.</div>';
    return false;
  }
  const first = !R.running && !R.mounted;
  R.container = container;
  container.appendChild(R.canvas);
  R.tar = { ...DEFAULT, ...domains };
  if (first) { R.cur = { ...R.tar }; R.mounted = true; }
  fit();
  if (!R.ro) { R.ro = new ResizeObserver(fit); }
  R.ro.disconnect(); R.ro.observe(container);
  if (!R.running) { R.running = true; R.last = 0; requestAnimationFrame(frame); }
  return true;
}

export function updateCharacter(domains) { if (R) R.tar = { ...DEFAULT, ...domains }; }
