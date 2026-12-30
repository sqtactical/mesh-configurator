// Modelos 3D simplificados de los componentes.
// Convenciones locales de cada pieza: origen en el centro de su rectángulo sobre la cara de la placa,
// +y hacia fuera de la placa, x = eje x de la placa, z = −(eje y de la placa) (en la cara inferior: +y de placa).
// ctx.pins: pines de la pieza en coordenadas locales { x, z, th }.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// ---------- modelos 3D externos (GLB) ----------
// Se precargan una vez; si alguno falla, el modelo procedural sirve de respaldo.
// fix: transforma del sistema del modelo al de la pieza (mm, Y arriba, centro en los pines).
const EXTERNAL_DEFS = {
  // Pro Micro nRF52840 (OBJ de 3D Builder → GLB con gltf-transform). Unidades 0.25 mm, Z arriba,
  // largo en Y con el USB-C en +Y. Centro de las filas de pines: (4089.55, -3112.65).
  promicro: {
    url: 'models/promicro.glb', scale: 0.25, pinCenter: [4089.55, -3112.65], pcbBottomZ: 11.4,
    // acabados por material (nombres del OBJ original); el resto conserva su color
    looks: {
      default: { color: 0x141517, roughness: 0.55 },                // máscara de soldadura
      mtl1_0: { color: 0x141517, roughness: 0.6 },                  // PCB
      mtl2_0: { color: 0xd4a94a, metalness: 1, roughness: 0.35 },   // pads y almenas
      mtl6_0: { color: 0xd4a94a, metalness: 1, roughness: 0.35 },
      mtl3_0: { color: 0xc3c7cc, metalness: 0.9, roughness: 0.3 },  // USB-C
      mtl21_0: { color: 0x1c1c1e, roughness: 0.4 },                 // nRF52840
      mtl20_0: { metalness: 0.6, roughness: 0.35 },
    },
  },
};
export const EXTERNAL = {};
export async function loadExternalModels() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  await Promise.all(Object.entries(EXTERNAL_DEFS).map(async ([k, d]) => {
    try {
      const gltf = await loader.loadAsync(d.url);
      const s = d.scale, [cx, cy] = d.pinCenter;
      // (mx, my, mz) → X = -(my - cy)·s (USB-C hacia -X), Y = (mz - z0)·s, Z = -(mx - cx)·s
      const m = new THREE.Matrix4().set(
        0, -s, 0, cy * s,
        0, 0, s, -d.pcbBottomZ * s,
        -s, 0, 0, cx * s,
        0, 0, 0, 1);
      const root = new THREE.Group();
      gltf.scene.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        const look = d.looks?.[o.material.name];
        o.material.roughness = 0.6; o.material.metalness = 0;
        if (look) {
          if (look.color !== undefined) o.material.color.set(look.color);
          for (const key of ['roughness', 'metalness']) if (look[key] !== undefined) o.material[key] = look[key];
        }
      });
      gltf.scene.updateMatrixWorld(true);
      const inner = gltf.scene; inner.matrixAutoUpdate = false; inner.matrix.copy(m);
      root.add(inner);
      EXTERNAL[k] = root;
    } catch (e) { console.warn('modelo externo no disponible:', k, e); }
  }));
}

// ---------- materiales y texturas ----------
const texCache = new Map();
export function labelTex(lines, { bg = '#c8cbd0', fg = '#3a3d42', aspect = 2, size = 0.22, rot = 0 } = {}) {
  const key = JSON.stringify([lines, bg, fg, aspect, size, rot]);
  if (texCache.has(key)) return texCache.get(key);
  const W = 512, H = Math.max(64, Math.round(W / aspect));
  const c = document.createElement('canvas');
  const [cw, ch] = rot ? [H, W] : [W, H];
  c.width = cw; c.height = ch;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, cw, ch);
  if (rot) { x.translate(cw / 2, ch / 2); x.rotate(rot); x.translate(-W / 2, -H / 2); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  const s0 = H * size, lh = s0 * 1.3;
  const y0 = H / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => {
    x.font = `${i === 0 ? 700 : 500} ${i === 0 ? s0 : s0 * 0.75}px "Segoe UI", Arial, sans-serif`;
    x.fillText(l, W / 2, y0 + i * lh, W * 0.92);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

export function kit() {
  const cache = new Map();
  const M = (color, o = {}) => {
    const k = color + '|' + JSON.stringify(o, (kk, v) => (v && v.isTexture ? v.uuid : v));
    if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o }));
    return cache.get(k);
  };
  return {
    M,
    black: () => M(0x18191b, { roughness: 0.45 }),
    plastic: () => M(0x101011, { roughness: 0.7 }),
    metal: () => M(0xd0d4d9, { metalness: 1, roughness: 0.3 }),
    tin: () => M(0xe4e6e8, { metalness: 1, roughness: 0.16 }),
    gold: () => M(0xdcb662, { metalness: 1, roughness: 0.28 }),
    pcb: c => M(c, { roughness: 0.42 }),
    tex: t => M(0xffffff, { map: t, roughness: 0.5 }),
    texMetal: t => M(0xffffff, { map: t, metalness: 0.85, roughness: 0.35 }),
  };
}

// ---------- primitivas ----------
function add(g, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; }
export const box = (g, w, h, d, mat, x = 0, y = 0, z = 0) => add(g, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
export function rbox(g, w, h, d, r, mat, x = 0, y = 0, z = 0) {
  r = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
  return add(g, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y + h / 2, z);
}
// caja con una textura sólo en la cara superior
export function lbox(g, w, h, d, side, top, x = 0, y = 0, z = 0) {
  return add(g, new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side], x, y + h / 2, z);
}
// cilindro vertical (base en y) o tumbado en 'x'/'z' (centro en y)
export function cyl(g, r, h, mat, x = 0, y = 0, z = 0, axis = 'y', rTop = r, seg = 32) {
  const m = add(g, new THREE.CylinderGeometry(rTop, r, h, seg), mat, x, axis === 'y' ? y + h / 2 : y, z);
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
}
// circuito integrado SOIC/SOT con patillas
function ic(g, k, x, y, z, bw, bd, n, { h = 1.4, rot = false } = {}) {
  const [W, D] = rot ? [bd, bw] : [bw, bd];
  box(g, W, h, D, k.black(), x, y, z);
  box(g, W * 0.3, 0.02, W * 0.3 > 1 ? 0.3 : 0.2, k.M(0x444444), x - W * 0.3, y + h, z + D * 0.3);
  const per = n / 2, pitch = (rot ? D : W) / per;
  for (let i = 0; i < per; i++) {
    const o = -((per - 1) * pitch) / 2 + i * pitch;
    for (const s of [-1, 1]) {
      if (rot) box(g, 0.7, 0.25, 0.35, k.tin(), x + s * (W / 2 + 0.3), y, z + o);
      else box(g, 0.35, 0.25, 0.7, k.tin(), x + o, y, z + s * (D / 2 + 0.3));
    }
  }
}
function smd(g, k, x, y, z, w = 1.6, d = 0.8, color = 0x8a6a45, rot = false) {
  const [W, D] = rot ? [d, w] : [w, d];
  box(g, W, 0.5, D, k.M(color, { roughness: 0.5 }), x, y, z);
  for (const s of [-1, 1]) box(g, rot ? W : W * 0.22, 0.52, rot ? D * 0.22 : D, k.tin(), rot ? x : x + s * W * 0.39, y, rot ? z + s * D * 0.39 : z);
}
function inductor(g, k, x, y, z, s, h, label = '100') {
  const top = k.tex(labelTex([label], { bg: '#202123', fg: '#9a9ca0', aspect: 1, size: 0.3 }));
  rbox(g, s, h, s, s * 0.12, k.M(0x232426, { roughness: 0.75 }), x, y, z);
  lbox(g, s * 0.8, 0.02, s * 0.8, k.black(), top, x, y + h, z);
}
function ecap(g, k, x, y, z, r, h) {
  cyl(g, r, h - 0.4, k.M(0x1d2433, { roughness: 0.35 }), x, y, z);
  cyl(g, r * 0.97, 0.4, k.metal(), x, y + h - 0.4, z);
  box(g, r * 0.25, h - 0.42, 0.3, k.M(0xc7b26b), x - r * 0.9, y, z);
}
function trimmer(g, k, x, y, z) {
  box(g, 6.6, 4.6, 4.8, k.M(0x2a5fbf, { roughness: 0.5 }), x, y, z);
  cyl(g, 1.1, 1.4, k.M(0xc9a24a, { metalness: 1, roughness: 0.3 }), x - 2, y + 4.6, z);
  box(g, 1.7, 0.2, 0.35, k.M(0x6b5320), x - 2, y + 5.9, z);
}
function led(g, k, x, y, z, c) { box(g, 1.6, 0.6, 0.8, k.M(c, { roughness: 0.2, emissive: c, emissiveIntensity: 0.15 }), x, y, z); }
function ipex(g, k, x, y, z) {
  box(g, 3, 0.4, 3, k.tin(), x, y, z);
  cyl(g, 1.0, 1.2, k.metal(), x, y + 0.4, z);
  cyl(g, 0.35, 1.25, k.gold(), x, y + 0.4, z);
}
// pin pasante: atraviesa la placa (y negativo = otra cara) y lleva su soldadura allí
function pinStub(g, k, x, z, top, bottom = 1.0) {
  box(g, 0.64, top + 1.6 + bottom, 0.64, k.gold(), x, -1.6 - bottom, z);
  const c = cyl(g, 0.3, 0.75, k.tin(), x, -1.6 - 0.75, z, 'y', 1.05, 14); // filete cónico
  return c;
}

// texto de serigrafía sobre fondo transparente (rot: giro antihorario visto desde arriba)
function silk(g, k, text, x, y, z, L, H = 1.5, rot = 0, fg = '#e8eef8') {
  const map = labelTex([text], { bg: 'rgba(0,0,0,0)', fg, aspect: L / H, size: 0.75 });
  const m = add(g, new THREE.PlaneGeometry(L, H), k.M(0xffffff, { map, transparent: true, alphaTest: 0.3, roughness: 0.6 }), x, y + 0.015, z);
  m.rotation.set(-Math.PI / 2, 0, rot);
  return m;
}

// Coloca un módulo dibujado en sus propias coordenadas (las de su foto) sobre los pines de la placa.
// pads: [[x, z, net?]] del módulo. Prueba los cuatro giros y se queda con el que mejor casa en posición y señal;
// si empatan, gana p.facing (0-3 cuartos de vuelta). Devuelve el grupo donde dibujar.
function mount(parent, pins, pads, facing = 0) {
  const g = new THREE.Group(); parent.add(g);
  const mid = (l, i) => (Math.min(...l.map(q => q[i])) + Math.max(...l.map(q => q[i]))) / 2;
  const P = pins.map(q => [q.x, q.z, q.net]);
  const named = pads.some(q => q[2]); // con señales en el módulo, cada pin debe caer en la suya
  let best = null;
  for (let r = 0; r < 4; r++) {
    const c = [1, 0, -1, 0][r], n = [0, 1, 0, -1][r];
    const T = pads.map(([x, z, net]) => [x * c + z * n, -x * n + z * c, net]);
    const ox = P.length ? mid(P, 0) - mid(T, 0) : 0, oz = P.length ? mid(P, 1) - mid(T, 1) : 0;
    let cost = r === facing ? 0 : 0.01;
    for (const [x, z, net] of P) cost += Math.min(...T.map(([a, b, m]) => (a + ox - x) ** 2 + (b + oz - z) ** 2 + (named && net && !(m && net.includes(m)) ? 30 : 0)));
    if (!best || cost < best.cost) best = { cost, r, ox, oz };
  }
  g.rotation.y = best.r * Math.PI / 2;
  g.position.set(best.ox, 0, best.oz);
  g.userData.mount = { pins, pads }; // lo lee tools/simulate.js para comprobar la posición y la orientación
  return g;
}
const tinPads = (g, k, y, pads, s = 2.2) => { for (const [x, z] of pads) box(g, s, 0.04, s, k.tin(), x, y, z); };

// etiqueta blanca de los módulos de radio y GPS: modelo, marca y un código QR de adorno. cut: esquina sin blindaje
function moduleTex(name, brand, lines, { aspect, bg = '#eceeef', fg = '#33363a', cut = null, big = 0.15, art = null }) {
  const key = JSON.stringify(['mod', name, brand, lines, aspect, bg, fg, cut, big]);
  if (texCache.has(key)) return texCache.get(key);
  const W = 1024, H = Math.round(W / aspect), c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), font = (w, px) => { x.font = `${w} ${px}px "Segoe UI", Arial, sans-serif`; };
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textBaseline = 'middle';
  const qr = (qx, qy, q) => {
    const n = 21, u = q / n;
    const eye = (i, j) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => i >= a - 1 && i <= a + 7 && j >= b - 1 && j <= b + 7);
    let seed = 7;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { seed = (seed * 1103515245 + 12345) % 2147483648; if (!eye(i, j) && seed / 2147483648 > 0.5) x.fillRect(qx + i * u, qy + j * u, u + 0.5, u + 0.5); }
    for (const [a, b] of [[0, 0], [n - 7, 0], [0, n - 7]]) { x.lineWidth = u; x.strokeStyle = fg; x.strokeRect(qx + (a + 0.5) * u, qy + (b + 0.5) * u, 6 * u, 6 * u); x.fillRect(qx + (a + 2) * u, qy + (b + 2) * u, 3 * u, 3 * u); }
  };
  if (art) art(x, W, H, name, font, qr); else {
  font(600, H * big); x.fillText(name, W * 0.04, H * 0.15, W * (brand ? 0.62 : cut === 'tr' ? 0.94 - CUTS.tr[0] : 0.92));
  if (brand) { x.textAlign = 'right'; font(800, H * big * 0.8); x.fillText(brand, W * 0.96, H * 0.15, W * 0.28); x.textAlign = 'left'; }
  const right = cut === 'bl', q = H * 0.46, qx = right ? W * 0.5 : W * 0.04, qy = H * 0.46;
  qr(qx, qy, q);
  font(500, H * 0.085);
  lines.forEach((l, i) => x.fillText(l, right ? W * 0.08 : qx + q + W * 0.03, H * (right ? 0.4 : 0.56) + i * H * 0.13, right ? W * 0.36 : W - q - W * 0.1));
  }
  if (cut) {
    const [cw, ch] = CUTS[cut], cx = cut.startsWith('bl') ? 0 : W * (1 - cw);
    if (cut !== 'tr') x.clearRect(cx, H * (1 - ch), W * cw, H * ch);
    if (cut === 'tr' || cut === 'both') x.clearRect(cx, 0, W * cw, H * ch);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const CUTS = { br: [0.18, 0.22], tr: [0.28, 0.33], bl: [0.3, 0.36], bl2: [0.22, 0.34], vg: [0.16, 0.27], both: [0.1, 0.185] }; // fracción del blindaje que ocupa el hueco del IPEX

// Tira macho estándar: corto 3 mm, separador 2.5 mm, largo 6 mm. Con el largo dentro de la PCB (1.6 mm)
// y a ras por abajo, el separador queda a 4.4 mm de la placa y la punta a ~9.9 mm.
const SPACER_Y = 6 - 1.6, HDR_TOP = SPACER_Y + 2.5 + 3;

// ---------- modelos ----------
export const MODELS = {
  none() {},

  resistor(g, w, d, p, k) {
    const top = k.tex(labelTex([p.text || ''], { bg: '#121314', fg: '#e8e8e8', aspect: 2, size: 0.42 }));
    lbox(g, w * 0.64, 0.55, d * 0.8, k.black(), top);
    for (const s of [-1, 1]) box(g, w * 0.17, 0.57, d * 0.82, k.tin(), s * (w / 2 - w * 0.1));
  },

  // diodo SOD-123: la banda (cátodo) va en el lado del primer pin
  diode(g, w, d, p, k, ctx) {
    const s = ctx.pins[0]?.x > 0 ? 1 : -1;
    rbox(g, 2.7, 1.1, 1.6, 0.1, k.black());
    box(g, 0.45, 1.12, 1.62, k.M(0xe4e6e8), s * 0.85);
    for (const t of [-1, 1]) box(g, 0.7, 0.3, 0.7, k.tin(), t * 1.6);
  },

  // condensador de tántalo caja B (3528): cuerpo amarillo, banda en el lado + (pad de 5 V o p.plus = ±1)
  cap(g, w, d, p, k, ctx) {
    const plus = ctx.pins.find(q => q.net === '5V');
    const s = p.plus || (plus && plus.x < 0 ? -1 : 1);
    rbox(g, 3.5, 1.9, 2.8, 0.12, k.M(0xd9a520, { roughness: 0.55 }));
    box(g, 0.7, 1.92, 2.82, k.M(0x7a4a12, { roughness: 0.5 }), s * 1.25);
    for (const t of [-1, 1]) box(g, 0.5, 1.0, 2.2, k.tin(), t * 1.85, 0, 0);
  },

  button(g, w, d, p, k) {
    box(g, 3.6, 0.9, 2.8, k.M(0x2b2c2f), 0, 0, 0);
    box(g, 3.7, 0.35, 2.9, k.metal(), 0, 0.9, 0);
    cyl(g, 0.75, 0.55, k.black(), 0, 1.25, 0);
    for (const s of [-1, 1]) box(g, 0.9, 0.3, 1.4, k.tin(), s * 2.1, 0, 0);
  },

  // SS12D10: deslizante 12,7 × 6,7 mm, patas a 4,8 mm, palanca de 4 mm
  switch(g, w, d, p, k, ctx) {
    box(g, 12.7, 1.4, 6.7, k.plastic(), 0, 0, 0);
    rbox(g, 12.7, 5.2, 6.7, 0.3, k.metal(), 0, 1.4, 0);
    for (const s of [-1, 1]) box(g, 2.2, 1.6, 0.4, k.metal(), s * 4.2, 0.2, 3.45);
    box(g, 3.2, 0.3, 2.2, k.M(0x2a2a2a), 0, 6.6, 0);
    box(g, 1.8, 4.0, 1.9, k.black(), 0.8, 6.6, 0);
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.2, 0.3);
  },

  jumper(g, w, d, p, k, ctx) {
    // puente de estaño: cubre el pad central y el elegido
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10), k.tin());
    if (p.three) {
      const dir = ctx.bridge === 'up' ? -1 : ctx.bridge === 'down' ? 1 : 0;
      m.scale.set(w * 0.75, 0.55, d * 0.55); m.position.set(0, 0.12, dir * d * 0.2);
    } else { m.scale.set(w * 0.85, 0.55, d * 0.8); m.position.y = 0.12; }
    g.add(m);
  },

  // ---- Pro Micro y pines ----
  promicro(g, w, d, p, k, ctx) {
    // apoyado en el separador mientras está puesto; luego sobre las hembras (zócalo) o hasta el fondo.
    // p.smd: sin pines, plano contra la placa y soldado por las almenas.
    // p.direct: placa sin separador; plano si va soldado directo o sobre las hembras (de altura p.socketH).
    // p.keep: el separador se queda contra la placa y el Pro Micro va apoyado en él
    const sock = p.socketH ?? 8.8;
    const flat = p.smd || (p.direct && !ctx.cfg.socket);
    const y = flat ? 0.12 : p.keep ? 2.5 : p.direct || ctx.flags.spacerOff ? (ctx.cfg.socket ? sock : 1.0) : SPACER_Y + 2.5, t = 1.0;
    if (flat) for (const q of ctx.pins) cyl(g, 0.55, 1.0, k.tin(), q.x, 0, q.z, 'y', 0.35, 12);
    if (EXTERNAL.promicro) {
      // modelo detallado: copia con materiales propios (el resaltado y el modo fantasma los modifican)
      const m = EXTERNAL.promicro.clone(true);
      m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
      m.position.y = y;
      g.add(m);
      if (ctx.cfg.socket && !flat) for (const q of ctx.pins) box(g, 0.5, 0.7, 0.5, k.gold(), q.x, y + t, q.z);
      return;
    }
    const top = k.tex(labelTex(['nRF52840'], { bg: '#121315', fg: '#2a2b2e', aspect: w / d, size: 0.12 }));
    rbox(g, w, t, d, 0.4, k.pcb(0x141517), 0, y, 0);
    lbox(g, w - 1, 0.01, d - 4.5, k.pcb(0x141517), top, 0, y + t, 0);
    // pads con agujero + soldadura
    for (const q of ctx.pins) {
      cyl(g, 0.85, t + 0.04, k.gold(), q.x, y - 0.02, q.z, 'y', 0.85, 16);
      cyl(g, 0.8, 0.7, k.tin(), q.x, y + t, q.z, 'y', 0.25, 16);
    }
    // USB-C
    rbox(g, 7.4, 3.1, 9.0, 1.2, k.metal(), -w / 2 + 3.3, y + t, 0);
    box(g, 0.2, 1.6, 7.2, k.M(0x0b0b0b), -w / 2 - 0.42, y + t + 0.75, 0);
    // QFN nRF52840, cristales, reguladores, pasivos
    rbox(g, 7, 0.85, 7, 0.1, k.M(0x1c1c1e, { roughness: 0.35 }), 4.5, y + t, 0.5);
    rbox(g, 3.2, 0.8, 2.5, 0.2, k.metal(), -3.2, y + t, 3.4);
    rbox(g, 2.0, 0.6, 1.2, 0.15, k.metal(), -1.0, y + t, -4.6);
    ic(g, k, -6.5, y + t, -3.6, 2.9, 1.6, 6, { h: 1 });
    ic(g, k, -2.0, y + t, -0.8, 2.9, 1.6, 6, { h: 1 });
    box(g, 3.2, 1.2, 1.6, k.M(0x8f2f2a, { roughness: 0.45 }), w / 2 - 3.5, y + t, -5.2);
    led(g, k, -9.8, y + t, -5.4, 0xff4422);
    led(g, k, -9.8, y + t, 5.4, 0x33ff66);
    [[0.5, -5.5], [1.6, 5.4], [-4.8, 0.6], [9.5, 4.8], [10.5, -3.5], [-0.5, 3.6], [8.2, -5.2]].forEach(([a, b], i) =>
      smd(g, k, a, y + t, b, 1.0, 0.5, i % 2 ? 0x7b5e3d : 0x1c1c1c, i % 3 === 0));
    for (const [a, b] of [[w / 2 - 6.5, -2.5], [w / 2 - 6.5, 0], [w / 2 - 6.5, 2.5]]) cyl(g, 0.8, t + 0.04, k.gold(), a, y - 0.02, b, 'y', 0.8, 16);
    if (ctx.cfg.socket && !flat) for (const q of ctx.pins) box(g, 0.5, 0.7, 0.5, k.gold(), q.x, y + t, q.z);
  },

  // Lado LARGO dentro de la PCB, a ras de la cara inferior (que queda plana); separador por encima
  // de la placa y lado corto arriba, donde se apoya el Pro Micro. Se suelda por la cara de arriba.
  maleHeaders(g, w, d, p, k, ctx) {
    // p.keep: separador contra la placa, lado corto dentro de la PCB y el Pro Micro en el largo; al cortar, a ras por los dos lados
    if (p.keep) {
      const top = ctx.flags.trimmed ? 4.1 : 8.5, bot = ctx.flags.trimmed ? 1.6 : 3.0;
      for (const q of ctx.pins) {
        box(g, 0.64, top + bot, 0.64, k.gold(), q.x, -bot, q.z);
        if (ctx.flags.pinsSoldered) cyl(g, 0.3, 0.75, k.tin(), q.x, -1.6 - 0.75, q.z, 'y', 1.05, 14);
      }
      return;
    }
    const pm = !ctx.cfg.socket && ctx.flags.trimmed ? 2.6 : ctx.cfg.socket && ctx.flags.spacerOff ? 8.3 : HDR_TOP;
    // flags.pinsThrough: las puntas largas asoman por la cara de abajo (soldadura por debajo); flags.pinsTrimmed: ya cortadas
    const thr = !ctx.flags.pinsThrough ? 0 : ctx.flags.pinsTrimmed ? 0.4 : 2.2;
    for (const q of ctx.pins) {
      box(g, 0.64, pm + 1.6 + thr, 0.64, k.gold(), q.x, -1.6 - thr, q.z);
      if (ctx.flags.pinsSoldered) cyl(g, 0.95, 0.7, k.tin(), q.x, 0, q.z, 'y', 0.3, 14);
      if (ctx.flags.pinsThrough) cyl(g, 0.3, 0.8, k.tin(), q.x, -2.4, q.z, 'y', 1.0, 14);
    }
  },
  spacer(g, w, d, p, k, ctx) {
    for (const z of rows(ctx.pins)) {
      const xs = ctx.pins.filter(q => Math.abs(q.z - z) < 0.1).map(q => q.x);
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      box(g, x1 - x0 + 2.54, 2.5, 2.5, k.plastic(), (x0 + x1) / 2, p.keep ? 0 : SPACER_Y, z);
    }
  },
  // p.h: altura del plástico (8,5 mm las normales; menos las de perfil bajo)
  femaleHeaders(g, w, d, p, k, ctx) {
    const h = p.h ?? 8.5;
    for (const z of rows(ctx.pins)) {
      const xs = ctx.pins.filter(q => Math.abs(q.z - z) < 0.1).map(q => q.x);
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      box(g, x1 - x0 + 2.54, h, 2.54, k.plastic(), (x0 + x1) / 2, 0.3, z);
      for (const x of xs) {
        box(g, 0.95, 0.02, 0.95, k.M(0x000000), x, h + 0.3, z);
        box(g, 0.64, 1.0, 0.64, k.gold(), x, 0, z); // hueco visible abajo
      }
    }
  },

  // p.turn: el módulo se monta girado 180° sobre su tira de pines (el cuerpo sale hacia el otro lado)
  bme(g0, w, d, p, k, ctx) {
    const y = 2.5;
    const zs = ctx.pins.map(q => q.z), xh = ctx.pins[0].x, zc = (Math.max(...zs) + Math.min(...zs)) / 2;
    box(g0, 2.5, 2.5, Math.max(...zs) - Math.min(...zs) + 2.54, k.plastic(), xh, 0, zc);
    for (const q of ctx.pins) { pinStub(g0, k, q.x, q.z, y + 1.6); cyl(g0, 0.85, 0.6, k.tin(), q.x, y + 1, q.z, 'y', 0.25, 14); }
    // el cuerpo se dibuja en coordenadas del módulo y se gira alrededor de la tira
    const pivot = new THREE.Group(); pivot.position.set(xh, 0, zc); if (p.turn) pivot.rotation.y = Math.PI; g0.add(pivot);
    const g = new THREE.Group(); g.position.set(-xh, 0, -zc); pivot.add(g);
    const top = k.tex(labelTex([p.title || 'GY-BME280', p.pinText || 'VIN  GND  SCL  SDA'], { bg: '#5b2a8c', fg: '#e9dcf5', aspect: w / d, size: 0.13 }));
    const hole = (x, z, r = 1.5) => { cyl(g, r + 0.5, 1.02, k.gold(), x, y - 0.01, z); cyl(g, r, 1.06, k.M(0x0f1412), x, y - 0.02, z); };
    const sensor = (x, z, a, b) => { rbox(g, a, 0.9, b, 0.12, k.metal(), x, y + 1, z); cyl(g, 0.2, 0.92, k.M(0x111111), x + a * 0.22, y + 1, z - b * 0.22, 'y', 0.2, 12); };
    rbox(g, w * 0.96, 1.0, d * 0.96, 0.6, k.pcb(0x5b2a8c), 0, y, 0);
    if (/^AHT/.test(p.title || '')) {
      // AHT20 + BMP280: los dos sensores en el lado opuesto a los pines y un taladro en cada borde
      for (const s of [-1, 1]) hole(0.6, s * (d / 2 - 1.9), 0.95);
      sensor(w / 2 - 1.9, -1.9, 3, 3); sensor(w / 2 - 1.6, 2.2, 2.0, 2.5);
      for (const z of [-0.9, 0, 0.9]) smd(g, k, 0.6, y + 1, z, 1, 0.5, 0x2a2c30);
      silk(g, k, 'AHT20+BMP280', -1.6, y + 1, 0, 7, 1.1, Math.PI / 2, '#e9dcf5');
      return;
    }
    if (ctx.pins.length >= 6) {
      // versión de 6 pines a 3,3 V: dos taladros en el lado opuesto y el sensor entre ellos
      for (const s of [-1, 1]) hole(w / 2 - 2.7, s * (d / 2 - 2.8));
      sensor(w / 2 - 3.4, 0, 2.5, 2.5);
      for (const z of [-3.2, -1.1, 1.1, 3.2]) smd(g, k, 0.2, y + 1, z, 1.2, 0.6, z > 0 ? 0x2a2c30 : 0x7b5e3d);
      silk(g, k, (p.title || 'BME/BMP280').replace('GY-', ''), -1.9, y + 1, 0, 6.5, 1.3, Math.PI / 2, '#e9dcf5');
      return;
    }
    lbox(g, w * 0.55, 0.01, d * 0.5, k.pcb(0x5b2a8c), top, 1.2, y + 1, d * 0.18);
    sensor(3.2, -2.2, 2.5, 2.5);
    smd(g, k, 0.5, y + 1, -3.0, 1, 0.5, 0x7b5e3d);
    smd(g, k, 0.5, y + 1, -1.6, 1, 0.5, 0x7b5e3d);
    ic(g, k, -1.5, y + 1, 1.6, 2.9, 1.6, 6, { h: 1 });
    hole(w / 2 - 2.2, d / 2 - 2.2, 1.0);
  },

  // XIAO nRF52840 soldado plano por las almenas, con el USB-C hacia -z
  xiao(g, w, d, p, k, ctx) {
    for (const q of ctx.pins) box(g, 2.0, 0.3, 1.4, k.tin(), q.x, 0, q.z);
    rbox(g, w, 1.0, d, 0.5, k.pcb(0x141517), 0, 0.15, 0);
    for (const q of ctx.pins) box(g, 1.7, 0.03, 1.5, k.gold(), Math.sign(q.x) * (w / 2 - 0.85), 1.15, q.z); // almenas
    usbC(g, k, 0, 1.15, -d / 2 - 1.2, 7.3);
    for (const s of [-1, 1]) { box(g, 1.9, 0.7, 2.6, k.metal(), s * 6.0, 1.15, -d / 2 + 4.6); box(g, 0.8, 0.25, 1.3, k.black(), s * 6.0, 1.85, -d / 2 + 4.6); } // reset y usuario
    const top = k.texMetal(labelTex(['XIAO', 'nRF52840'], { bg: '#c9ccd1', fg: '#43474d', aspect: 1.1, size: 0.18 }));
    rbox(g, 11.6, 1.8, 10.4, 0.3, k.metal(), 0, 1.15, 4.0);
    lbox(g, 10.8, 0.02, 9.6, k.metal(), top, 0, 2.95, 4.0);
  },

  // reed relay HFD4/3
  relay(g, w, d, p, k, ctx) {
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.4, 0.5);
    rbox(g, w, 5.4, d, 0.4, k.M(0xd9c48f, { roughness: 0.55 }), 0, 0.3, 0);
    const top = k.tex(labelTex(['HFD4/3'], { bg: '#d9c48f', fg: '#2c2b29', aspect: w / d, size: 0.3 }));
    lbox(g, w * 0.9, 0.02, d * 0.85, k.M(0xd9c48f), top, 0, 5.7, 0);
  },

  // ---- energía ----
  mppt(g, w, d, p, k, ctx) {
    const lift = p.lift ?? 1.6, t = 1.6, y = lift + t;
    if (p.variant === 'sd30') return sd30(g, w, d, p, k, lift, t, ctx.pins);
    for (const q of ctx.pins) { pinStub(g, k, q.x, q.z, lift + t + 0.5); cyl(g, 1.0, 0.7, k.tin(), q.x, y, q.z, 'y', 0.35, 14); }
    if (p.variant === 'cn3791') return cn3791(g, k, lift, t, ctx.pins);
    if (p.variant === 'cn3065') return cn3065(g, k, lift, t, ctx.pins);
    if (p.variant === 'sd05') return sd05(g, w, d, k, lift, t, ctx.pins);
    if (p.variant === 'cn3795') return cn3795(g, w, d, p, k, lift, t, ctx.pins);
    // cargador genérico
    const top = k.tex(labelTex([p.title || 'MPPT', 'IN+  IN−      OUT+  OUT−'], { bg: '#1f4fa6', fg: '#e8eef8', aspect: w / d, size: 0.1 }));
    rbox(g, w, t, d, 0.5, k.pcb(0x1f4fa6), 0, lift, 0);
    lbox(g, w * 0.98, 0.01, d * 0.98, k.pcb(0x1f4fa6), top, 0, y, 0);
    inductor(g, k, -4, y, -1, 10, 4.5, '100');
    ecap(g, k, 8, y, -2.5, 3.2, 6.5);
    ic(g, k, 3, y, 4.5, 4.9, 3.9, 8);
    led(g, k, 10, y, 4.5, 0xff3322);
  },

  boost(g, w, d, p, k, ctx) {
    const lift = p.lift ?? 0, t = p.variant === 'boost3a' ? 1.6 : 1.0, y = lift + t;
    for (const q of ctx.pins) {
      if (q.th) { pinStub(g, k, q.x, q.z, lift + t + 0.5); cyl(g, 0.9, 0.6, k.tin(), q.x, y, q.z, 'y', 0.3, 14); }
      // pads SMD: el estaño sube desde la placa hasta el pad del módulo (más alto si va boca abajo)
      else box(g, 2.0, (p.flipped ? lift : 0) + t + 0.08, 2.0, k.tin(), q.x, p.flipped ? -0.02 : lift - 0.02, q.z);
    }
    const draw = BOOSTS[p.variant];
    if (draw) return draw(g, w, d, p, k, lift, t, ctx.pins);
    // elevador genérico
    const top = k.tex(labelTex([p.title || ''], { bg: '#1f4fa6', fg: '#e6eef5', aspect: w / d, size: 0.12 }));
    rbox(g, w, t, d, 0.4, k.pcb(0x1f4fa6), 0, lift, 0);
    lbox(g, w * 0.96, 0.01, d * 0.96, k.pcb(0x1f4fa6), top, 0, y, 0);
    inductor(g, k, 0, y, -2, 5, 2.8, '4R7');
    ic(g, k, 0, y, 3.5, 2.9, 1.6, 6, { h: 1 });
  },

  // PCM 1S verde: pads B−, P−, P+, B+ por detrás; el MOSFET doble queda junto a B− (P− es la masa de la placa)
  bms(g0, w, d, p, k, ctx) {
    for (const q of ctx.pins) box(g0, 2.2, 0.85, 1.8, k.tin(), q.x, -0.02, q.z);
    const L = Math.max(w, d) * 0.97, W = Math.min(w, d) * 0.92, t = 0.8, f = L / 40;
    const e = L * 0.4, i = L * 0.11;
    const g = mount(g0, ctx.pins, [[-e, 0, 'B-'], [-i, 0, 'GND'], [i, 0, 'P+'], [e, 0, 'B+']], d > w ? 1 : 0);
    rbox(g, L, t, W, 0.2, k.pcb(0x0f6b45), 0, 0, 0);
    for (const s of [-1, 1]) box(g, 5.6 * f, 0.12, W * 0.86, k.tin(), s * (L / 2 - 3.3 * f), t, 0);
    const n = Math.min(1, W / 4.6);
    ic(g, k, -8.6 * f, t, 0, 4.4 * f + 1.2, 3.0 * n, 8, { h: 1 });
    ic(g, k, 5 * f, t, 0, 2.9, 1.6 * n, 6, { h: 1 });
    smd(g, k, 1.4 * f, t, 0, 1.6 * n, 0.8, 0x1c1c1e, true); smd(g, k, 8.6 * f, t, 0, 1.6 * n, 0.8, 0xa07c4f, true); smd(g, k, 10.4 * f, t, 0, 1.6 * n, 0.8, 0x1c1c1e, true);
  },

  // portapilas SMD de una 18650: marco de plástico abierto por abajo y contactos de latón en los extremos
  holder(g, w, d, p, k, ctx) {
    const P = k.plastic(), brass = k.M(0xc9a040, { metalness: 1, roughness: 0.32 });
    for (const q of ctx.pins) box(g, 5.5, 0.4, 5.2, k.tin(), q.x, -0.05, q.z);
    for (const s of [-1, 1]) {
      rbox(g, 2.6, 9, d * 0.9, 0.5, P, s * (w / 2 - 1.5), 0, 0);            // largueros
      rbox(g, 5.2, 1.6, d * 0.9, 0.4, P, s * (w / 2 - 3), 0, 0);            // apoyo de la celda
      rbox(g, w * 0.94, 11.5, 3.0, 0.6, P, 0, 0, s * (d / 2 - 1.6));        // extremos
      box(g, 6.4, 0.5, 4.4, brass, 0, 0.35, s * (d / 2 + 0.2));             // patilla hacia el pad
      box(g, 6.4, 9.6, 0.4, brass, 0, 0.4, s * (d / 2 - 3.4));              // contacto
      const lip = box(g, 6.4, 0.4, 3.4, brass, 0, 11.5, s * (d / 2 - 1.8)); // abraza el extremo por arriba
      const m = add(g, new THREE.SphereGeometry(1.7, 18, 12), brass, 0, 10.2, s * (d / 2 - 3.6)); m.scale.z = 0.5;
      lip.castShadow = true;
    }
    silk(g, k, '+', w / 2 - 1.5, 9, -d * 0.36, 2, 2.4, 0, '#8a8d92'); silk(g, k, '−', w / 2 - 1.5, 9, d * 0.36, 2, 2.4, 0, '#8a8d92');
    if (ctx.cfg.cells) {
      const wrap = labelTex(['18650  Li-ion  3.7V', '⊕  3000 mAh'], { bg: '#2367c9', fg: '#dfe9f7', aspect: 65 / 57.5, size: 0.085, rot: -Math.PI / 2 });
      wrap.wrapS = THREE.RepeatWrapping; wrap.offset.x = 0.5; // el texto, en la cara de arriba
      const L = 65, r = 9.15, cz = -0.8;
      const bat = cyl(g, r, L, k.M(0xffffff, { map: wrap, roughness: 0.3 }), 0, 1.3 + r, cz, 'z', r, 48);
      bat.rotation.y = Math.PI;
      cyl(g, r * 0.98, 0.6, k.M(0xf2f2f2), 0, 1.3 + r, cz - L / 2 - 0.3, 'z');
      cyl(g, 3.2, 1.2, k.metal(), 0, 1.3 + r, cz - L / 2 - 1.0, 'z');
      cyl(g, r * 0.9, 0.4, k.metal(), 0, 1.3 + r, cz + L / 2 + 0.2, 'z');
    }
  },

  // ---- radios ----
  radio(g, w, d, p, k, ctx) {
    const names = p.text || (p.label || '').split(/[·/]/).map(x => x.trim());
    const fam = RADIO_MODULES.find(m => names.some(n => m.test.test(n)));
    if (fam) {
      // sólo los pads del borde: bajo el módulo puede haber taladros o pads de otras piezas
      const edge = ctx.pins.filter(q => !q.th && Math.min(w / 2 - Math.abs(q.x), d / 2 - Math.abs(q.z)) < 2);
      return radioModule(g, k, fam, names.find(n => fam.test.test(n)), edge, p.facing);
    }
    const t = 0.9;
    for (const q of ctx.pins) {
      // almenas (medio agujero dorado en el borde) + filete de estaño sobre el pad
      const onX = Math.abs(Math.abs(q.x) - w / 2) < Math.abs(Math.abs(q.z) - d / 2);
      const ex = onX ? Math.sign(q.x) * (w / 2) : q.x, ez = onX ? q.z : Math.sign(q.z) * (d / 2);
      box(g, onX ? 0.5 : 1.0, t + 0.02, onX ? 1.0 : 0.5, k.gold(), ex, 0, ez);
      box(g, onX ? 1.6 : 1.2, 0.35, onX ? 1.2 : 1.6, k.tin(), ex + (onX ? Math.sign(q.x) * 0.4 : 0), 0, ez + (onX ? 0 : Math.sign(q.z) * 0.4));
    }
    rbox(g, w, t, d, 0.2, k.pcb(p.pcb || 0x1d5e3c), 0, 0, 0);
    const [sx0, sz0, sx1, sz1] = p.shield || [0.06, 0.08, 0.8, 0.92];
    const sw = w * (sx1 - sx0), sd = d * (sz1 - sz0), cx = -w / 2 + w * (sx0 + sx1) / 2, cz = -d / 2 + d * (sz0 + sz1) / 2;
    const top = k.texMetal(labelTex(p.text || [p.label], { bg: '#c9ccd1', fg: '#43474d', aspect: sw / sd, size: 0.16 }));
    const sh = p.h - t;
    rbox(g, sw, sh - 0.05, sd, 0.35, k.metal(), cx, t, cz);
    lbox(g, sw - 0.8, 0.05, sd - 0.8, k.metal(), top, cx, t + sh - 0.06, cz);
    // p.ipex: false en módulos sin conector (la RF sale por un pad)
    if (p.ipex !== false) {
      const [ix, iz] = p.ipex || [w / 2 - 2.6, -d / 2 + 2.6];
      ipex(g, k, ix, t, iz);
    }
    if (p.extra === 'xtal') rbox(g, 2.5, 0.8, 2, 0.2, k.metal(), cx + sw / 2 + 2, t, cz);
  },

  // ---- piezas pequeñas ----
  // Puente de soldadura de 2 o 3 pads según sus pines: une el central con el pad cuya net es p.bridgeNet
  // (o el de un extremo con p.bridge = 'up' / 'down' sobre el eje largo); con 2 pads los une a los dos.
  sjumper(g, w, d, p, k, ctx) {
    const ps = ctx.pins.slice();
    if (ps.length < 2) return MODELS.jumper(g, w, d, p, k, ctx);
    const along = Math.abs(ps[0].x - ps[ps.length - 1].x) > Math.abs(ps[0].z - ps[ps.length - 1].z) ? 'x' : 'z';
    ps.sort((a, b) => a[along] - b[along]);
    let a = ps[0], b = ps[ps.length - 1];
    if (ps.length === 3) {
      const by = ctx.bridgeNet ? ps.find(q => q.net === ctx.bridgeNet) : ctx.bridge === 'up' ? ps[0] : ctx.bridge === 'down' ? ps[2] : null;
      if (!by || by === ps[1]) return;
      a = ps[1]; b = by;
    }
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10), k.tin());
    const len = Math.hypot(a.x - b.x, a.z - b.z) + 1.1;
    m.scale.set(along === 'x' ? len : 1.1, 0.55, along === 'x' ? 1.1 : len);
    m.position.set((a.x + b.x) / 2, 0.12, (a.z + b.z) / 2);
    g.add(m);
  },

  // SOT-23 / SOT-23-5 (supervisor, mosfet)
  sot(g, w, d, p, k) { ic(g, k, 0, 0, 0, 2.9, 1.6, p.n || 6, { h: 1.1, rot: true }); },

  // SOT-23 de 3 patas (MOSFET): el cuerpo se orienta con sus pads (dos a un lado, uno al otro)
  sot23(g, w, d, p, k, ctx) {
    const P = ctx.pins;
    if (P.length !== 3) return MODELS.sot(g, w, d, { n: 4 }, k);
    const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const pairs = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].sort((a, b) => dist(P[a[0]], P[a[1]]) - dist(P[b[0]], P[b[1]]));
    const [i, j, s] = pairs[0], a = P[i], b = P[j], one = P[s];
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    const cx = (mx + one.x) / 2, cz = (mz + one.z) / 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.0, 1.3), k.black());
    m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    m.position.set(cx, 0.6, cz);
    g.add(m);
    for (const q of P) {
      box(g, 0.5, 0.25, 0.5, k.tin(), q.x, 0, q.z);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, dist(q, { x: cx, z: cz }) - 0.4), k.tin());
      leg.rotation.y = Math.atan2(cx - q.x, cz - q.z);
      leg.position.set((q.x + cx) / 2, 0.3, (q.z + cz) / 2);
      g.add(leg);
    }
  },

  // condensador cerámico (MLCC)
  mlcc(g, w, d, p, k) {
    box(g, w * 0.7, 0.8, d * 0.8, k.M(0xb59a6a, { roughness: 0.6 }));
    for (const s of [-1, 1]) box(g, w * 0.16, 0.82, d * 0.82, k.tin(), s * (w / 2 - w * 0.1));
  },

  // electrolítico pasante de pie (Ø p.dia × p.h): el primer pin es el + y la banda clara marca el −
  ecapRadial(g, w, d, p, k, ctx) {
    const [a, b] = ctx.pins, r = (p.dia || Math.min(w, d)) / 2, h = p.h || 16;
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, n = Math.hypot(b.x - a.x, b.z - a.z);
    const ux = (b.x - a.x) / n, uz = (b.z - a.z) / n; // del + al −
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.6, 0.6);
    cyl(g, r, h - 0.3, k.M(0x16302c, { roughness: 0.4 }), cx, 0.5, cz);
    cyl(g, r * 0.88, 0.32, k.metal(), cx, 0.5 + h - 0.3, cz);
    const band = add(g, new THREE.CylinderGeometry(r + 0.04, r + 0.04, h - 0.6, 12, 1, true, -0.45, 0.9), k.M(0xd9c877, { roughness: 0.5 }), cx, 0.5 + (h - 0.3) / 2, cz);
    band.rotation.y = Math.atan2(ux, uz);
    for (let i = 0; i < 3; i++) { // signos −
      const m = box(g, 0.12, 0.5, 1.6, k.black(), cx + ux * (r + 0.05), 3 + i * 4.5, cz + uz * (r + 0.05));
      m.rotation.y = -Math.atan2(uz, ux);
    }
  },

  // condensador de gota pasante (tántalo o cerámico); con p.polar, el primer pin es el + y lleva la banda
  bead(g, w, d, p, k, ctx) {
    const [a, b] = ctx.pins, e = new THREE.Group();
    e.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
    e.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); // +z local: del primer pin al segundo
    g.add(e);
    const L = Math.hypot(b.x - a.x, b.z - a.z), cy = 3.9, body = k.M(0xd98a1e, { roughness: 0.45 });
    for (const s of [-1, 1]) {
      cyl(e, 0.25, 4.6, k.tin(), 0, 0.3, s * L / 2);
      cyl(e, 0.3, 0.75, k.tin(), 0, -2.35, s * L / 2, 'y', 1.05, 14);
      box(e, 0.5, 0.5, L / 2 - 1.2, k.tin(), 0, 2.3, s * (L / 4 + 0.6));
    }
    const m = add(e, new THREE.SphereGeometry(1, 28, 18), body, 0, cy, 0); m.scale.set(1.5, 2.3, 2.3);
    if (p.polar) { // + a los dos lados del cuerpo, hacia el primer pin
      for (const s of [-1, 1]) { box(e, 0.12, 0.3, 1.1, k.black(), s * 1.42, cy - 0.15, -0.9); box(e, 0.12, 1.1, 0.3, k.black(), s * 1.42, cy - 0.55, -0.9); }
      const t = add(e, new THREE.SphereGeometry(1.012, 28, 18, 0, Math.PI * 2, 0, 0.45), k.M(0x5a2f0a), 0, cy, 0); t.scale.set(1.5, 2.3, 2.3); t.rotation.x = -0.9;
    }
  },

  // circuito integrado DIP en su zócalo: la muesca queda hacia −z (arriba en la placa)
  dip(g, w, d, p, k, ctx) {
    const xs = ctx.pins.map(q => q.x), zs = ctx.pins.map(q => q.z);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const L = Math.max(...zs) - Math.min(...zs) + 2.4;
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.4, 0.6);
    rbox(g, x1 - x0 + 2.4, 4.2, L + 0.4, 0.3, k.plastic(), cx, 0.2, cz);
    const top = k.tex(labelTex([p.title || 'DIP-8'], { bg: '#18191b', fg: '#a9acb0', aspect: 1.5, size: 0.24, rot: -Math.PI / 2 }));
    box(g, 6.3, 3.3, L, k.black(), cx, 4.7, cz);
    lbox(g, 4.4, 0.02, L * 0.7, k.black(), top, cx, 8, cz + 0.6);
    cyl(g, 0.9, 0.04, k.M(0x4a4c50), cx, 7.99, cz - L / 2 + 0.95, 'y', 0.9, 20);
    for (const q of ctx.pins) {
      const s = Math.sign(q.x - cx);
      box(g, 1.0, 0.25, 1.3, k.tin(), q.x - s * 0.35, 6.2, q.z);
      box(g, 0.25, 2.2, 1.3, k.tin(), q.x + s * 0.05, 4.2, q.z);
    }
  },

  // conector SMA hembra acodado pasante (KH-SMA): 5 patas y rosca hacia −z (el borde de la placa)
  sma(g, w, d, p, k, ctx) {
    const gold = k.gold(), y = 3.6, s = 6.4;
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.4, 0.4);
    rbox(g, s, 7.0, s, 0.3, gold, 0, 0.3, 0);
    const L = p.len || 13, z0 = -s / 2;
    cyl(g, 4.0, 1.6, gold, 0, y, z0 - 0.8, 'z', 4.0, 6);              // hexágono
    cyl(g, 2.85, L, gold, 0, y, z0 - L / 2, 'z');                     // caña
    for (let z = 2.2; z < L - 0.4; z += 0.72) cyl(g, 3.17, 0.38, gold, 0, y, z0 - z, 'z', 3.17, 24); // rosca
    cyl(g, 2.1, 0.05, k.M(0xf3f3ee), 0, y, z0 - L - 0.02, 'z');       // teflón
    cyl(g, 0.6, 0.1, k.M(0x2a2417), 0, y, z0 - L - 0.05, 'z', 0.6, 16); // contacto hembra
  },

  // bornera de tornillo azul: un polo por pin, entrada de cables hacia +z
  terminal(g, w, d, p, k, ctx) {
    const blue = k.M(0x1f5fd0, { roughness: 0.5 }), h = 9;
    rbox(g, w, h, d, 0.3, blue, 0, 0, 0);
    for (const q of ctx.pins) {
      box(g, 1.2, 0.5, 1.2, k.tin(), q.x, -0.1, q.z);
      cyl(g, 1.9, 0.05, k.M(0x12336f), q.x, h, q.z);
      cyl(g, 1.6, 0.12, k.metal(), q.x, h, q.z);
      box(g, 2.8, 0.04, 0.45, k.M(0x33363a), q.x, h + 0.11, q.z);
      box(g, 3.2, 3.4, 0.05, k.M(0x0c1f45), q.x, 1.2, d / 2);
    }
  },

  // módulo INA219 sobre su tira de 6 pines, con el shunt R100 y el hueco de la bornera Vin±
  ina219(g, w, d, p, k, ctx) {
    const y = 2.5, xs = ctx.pins.map(q => q.x), zh = ctx.pins[0].z, s = -Math.sign(zh); // s: lado opuesto a los pines
    const pcb = k.pcb(0x0f5aa8), at = y + 1.6;
    box(g, Math.max(...xs) - Math.min(...xs) + 2.54, y, 2.5, k.plastic(), (Math.max(...xs) + Math.min(...xs)) / 2, 0, zh);
    rbox(g, w, 1.6, d, 0.5, pcb, 0, y, 0);
    for (const q of ctx.pins) { pinStub(g, k, q.x, q.z, at + 0.6); cyl(g, 0.85, 0.6, k.tin(), q.x, at, q.z, 'y', 0.25, 14); }
    const tx = k.tex(labelTex(['INA219'], { bg: '#0f5aa8', fg: '#eaf2fb', aspect: 3, size: 0.6 }));
    const flip = m => { if (s > 0) m.rotation.y = Math.PI; }; // el texto se lee con los pines abajo
    flip(lbox(g, 7, 0.01, 2.4, pcb, tx, -7.5, at, s * 3));
    const r100 = k.tex(labelTex(['R100'], { bg: '#121314', fg: '#e8e8e8', aspect: 2, size: 0.45 }));
    flip(lbox(g, 4.4, 0.6, 3.0, k.black(), r100, 0, at, s * 2.4));
    for (const t of [-1, 1]) box(g, 0.9, 0.62, 3.0, k.tin(), t * 2.7, at, s * 2.4);
    ic(g, k, 0, at, -s * 3.2, 4.9, 3.9, 8);
    for (const x of [-9, -7, -5, 5, 7]) smd(g, k, x, at, -s * 2.6, 1.6, 0.8, 0x7b5e3d, true);
    for (const x of [-1.75, 1.75]) cyl(g, 1.0, 0.06, k.tin(), x, at, s * 7.4);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      cyl(g, 1.8, 0.02, k.tin(), a * (w / 2 - 2.4), at, b * (d / 2 - 2.4));
      cyl(g, 1.4, 0.04, k.M(0x0a1420), a * (w / 2 - 2.4), at, b * (d / 2 - 2.4));
    }
  },

  // electrolítico SMD (lata sobre base de plástico); p.plus = ±1 en z
  ecapSmd(g, w, d, p, k) {
    const s = Math.min(w, d);
    box(g, s * 0.95, 0.9, s * 0.95, k.plastic());
    cyl(g, s * 0.45, p.h || 7.7, k.M(0xbfc3c8, { metalness: 0.9, roughness: 0.3 }), 0, 0.9, 0);
    box(g, s * 0.3, 0.02, s * 0.5, k.M(0x111111), 0, 0.9 + (p.h || 7.7), -(p.plus || -1) * s * 0.18);
    for (const t of [-1, 1]) box(g, 1.2, 0.3, 2.2, k.tin(), 0, 0, t * (d / 2 - 1.2));
  },

  // electrolítico pasante tumbado: patas en los pines, cuerpo a lo largo de z alejándose de ellas
  ecapLying(g, w, d, p, k, ctx) {
    const r = Math.min(w, 13) / 2, L = d - 1.5;
    const zp = ctx.pins.length ? ctx.pins[0].z : -d / 2;
    const dir = zp < 0 ? 1 : -1; // el cuerpo va hacia el lado contrario de las patas
    const zc = zp + dir * (L / 2 + 1.2);
    const body = cyl(g, r, L, k.M(0x1c2a4a, { roughness: 0.4 }), 0, r + 0.3, zc, 'z');
    cyl(g, r * 0.97, 0.5, k.metal(), 0, r + 0.3, zc + dir * (L / 2 - 0.2), 'z');
    box(g, r * 0.5, 0.2, L, k.M(0xd0d4dc), r * 0.75, r * 1.75 + 0.3, zc); // banda del −
    for (const q of ctx.pins) { pinStub(g, k, q.x, q.z, r + 0.3, 0.8); box(g, 0.6, 0.6, 1.6, k.metal(), q.x, r + 0.0, q.z + dir * 0.8); }
    body.castShadow = true;
  },

  // separadores M3 entre la placa y un hat (p.h de alto) con sus tornillos
  standoffs(g, w, d, p, k, ctx) {
    const brass = k.M(0xc9a54a, { metalness: 1, roughness: 0.35 });
    for (const q of ctx.pins) {
      cyl(g, 2.75, p.h, brass, q.x, 0, q.z, 'y', 2.75, 6);
      cyl(g, 2.7, 1.8, k.metal(), q.x, -1.6 - 1.8, q.z, 'y', 2.7, 24);       // tornillo por abajo
      if (p.hatOn) cyl(g, 2.7, 1.8, k.metal(), q.x, p.h + 1.6, q.z, 'y', 2.7, 24); // y por encima del hat
    }
  },

  // PCB secundaria con sus texturas (hat apilado). rect = contorno completo del hat.
  hatpcb(g, w, d, p, k) {
    const s = new THREE.Shape(), r = 5, x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.56, bevelEnabled: false }), k.M(0xb8a774, { roughness: 0.8 }));
    body.rotation.x = -Math.PI / 2; body.position.y = 0.02; g.add(body);
    for (const [url, top] of [[p.texTop, true], [p.texBottom, false]]) {
      const t = hatTex(url, top);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), k.M(0xffffff, { map: t, transparent: true, roughness: 0.55, metalness: 0.05 }));
      m.rotation.x = top ? -Math.PI / 2 : Math.PI / 2; m.position.y = top ? 1.61 : -0.01;
      g.add(m);
    }
  },

  // módulo GPS sobre tira de pines: ATGM336H, o GY-NEO6MV2 con p.variant 'neo6m'
  gps(g, w, d, p, k, ctx) {
    if (p.variant === 'neo6m') return gyNeo6m(g, w, d, k, ctx);
    const y = 2.5;
    const xs = ctx.pins.map(q => q.x), zh = ctx.pins[0]?.z ?? 0;
    if (!p.noHdr) box(g, Math.max(...xs) - Math.min(...xs) + 2.54, 2.5, 2.5, k.plastic(), (Math.max(...xs) + Math.min(...xs)) / 2, 0, zh);
    for (const q of ctx.pins) { if (!p.noHdr) pinStub(g, k, q.x, q.z, y + 1.6); cyl(g, 0.85, 0.6, k.tin(), q.x, y + 1, q.z, 'y', 0.25, 14); }
    // placa negra con el ATGM336H a la vista; el IPEX y la pila de respaldo quedan por debajo
    rbox(g, w * 0.96, 1.0, d * 0.96, 0.4, k.pcb(0x14171d), 0, y, 0);
    const mz = -zh * 0.22;
    box(g, 9.9, 0.7, 10.3, k.pcb(0x1d5e3c), 0, y + 1, mz);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(g, 0.7, 0.72, 0.6, k.gold(), s * 4.8, y + 1, mz - 4.4 + i * 1.1);
    rbox(g, 8.9, 1.7, 9.5, 0.3, k.metal(), 0, y + 1.7, mz);
    const face = lbox(g, 8.3, 0.02, 8.9, k.metal(), k.tex(moduleTex('ATGM336H', '', ['GPS', 'BDS'], { aspect: 8.3 / 8.9 })), 0, y + 3.4, mz);
    if (zh < 0) face.rotation.y = Math.PI;
    for (const x of [-1.4, 0, 1.4]) smd(g, k, x * 1.6, y + 1, zh * 0.72, 1, 0.5, 0x7b5e3d, true);
    ipex(g, k, w / 2 - 2.5, y - 1.6, mz);
  },

  // pantalla OLED 0,96" (o 1,3" con p.size = 1.3) sobre tira de pines (los pines van en una columna en x = pin.x)
  // p.pinText: serigrafía de los pines del módulo, si no es la de siempre
  oled(g, w, d, p, k, ctx) {
    const y = p.h ?? 8.5;
    // cristal: largo (perpendicular a los pines) y desplazamiento; zona activa: ancho, largo y desplazamiento; escala del texto
    const S = p.size === 1.3
      ? { gl: 23.4, go: 1.75, cab: 12.6, aw: 14.7, ad: 29.4, ao: 0.8, ts: 1.4 }
      : { gl: 19.3, go: 0.4, cab: 10.9, aw: 10.9, ad: 21.8, ao: 2.2, ts: 1 };
    const zs = ctx.pins.map(q => q.z), xh = ctx.pins[0]?.x ?? w / 2 - 1.3;
    box(g, 2.5, y, Math.max(...zs) - Math.min(...zs) + 2.54, k.plastic(), xh, 0, (Math.max(...zs) + Math.min(...zs)) / 2);
    for (const q of ctx.pins) { pinStub(g, k, q.x, q.z, y + 1.2); cyl(g, 0.85, 0.6, k.tin(), q.x, y + 1, q.z, 'y', 0.25, 14); }
    const e = xh > 0 ? 1 : -1, up = -e * Math.PI / 2; // los pines quedan en el borde de arriba de la pantalla
    rbox(g, w, 1.0, d, 0.5, k.pcb(0x12406f), 0, y, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      cyl(g, 1.9, 0.03, k.tin(), a * (w / 2 - 2.2), y + 1, b * (d / 2 - 2.2));
      cyl(g, 1.2, 0.05, k.M(0x0a1420), a * (w / 2 - 2.2), y + 1, b * (d / 2 - 2.2));
    }
    // la 0,96" se lee con los pines arriba; la 1,3" con los pines abajo (p.pinText en el orden en que se lee así)
    const f = p.size === 1.3 ? -1 : 1, tu = f > 0 ? up : up + Math.PI;
    silk(g, k, p.pinText || 'GND VCC SCL SDA', xh - e * 1.9, y + 1, (Math.max(...zs) + Math.min(...zs)) / 2, 10, 1.1, tu);
    const gx = -e * S.go, glass = k.M(0x07080b, { roughness: 0.12, metalness: 0.2 });
    box(g, S.gl, 1.5, d - 0.8, glass, gx, y + 1, 0);
    box(g, 2.6, 0.35, 12, k.M(0x1b1712, { roughness: 0.5 }), gx - e * S.cab, y + 1, 0); // cable plano hacia la otra cara
    box(g, S.aw, 0.02, S.ad, k.M(0x02050a, { roughness: 0.1, emissive: 0x06131f, emissiveIntensity: 0.6 }), gx + e * S.ao, y + 2.5, 0);
    silk(g, k, 'Meshtastic', gx + e * (S.ao + f * 3 * S.ts), y + 2.53, 0, 17 * S.ts, 3 * S.ts, tu, '#8fd8ff');
    silk(g, k, 'LongFast', gx + e * (S.ao - f * S.ts), y + 2.53, 0, 19 * S.ts, 2 * S.ts, tu, '#d6f1ff');
  },

  // ---- KeiMesh ----
  // pulsador táctil SMD de 6 × 6 mm (TC-6601): base negra, tapa metálica, botón redondo hasta p.h mm y patas hasta los pads
  tact6(g, w, d, p, k, ctx) {
    const h = p.h || 5, base = 3.1;
    box(g, 6, base - 0.3, 6, k.black());
    box(g, 6.1, 0.3, 6.1, k.metal(), 0, base - 0.3, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, 0.45, 0.06, k.M(0x2a2b2d), a * 2.2, base, b * 2.2, 'y', 0.45, 12);
    cyl(g, 1.75, h - base, k.black(), 0, base, 0, 'y', 1.75, 28);
    for (const q of ctx.pins) {
      const s = Math.sign(q.x) || 1, len = Math.abs(q.x) - 2.6;
      box(g, len, 0.3, 0.7, k.metal(), s * (2.6 + len / 2), 0, q.z);
      box(g, 1.4, 0.06, 1.0, k.tin(), q.x, 0, q.z);
    }
  },

  // rueda de scroll lateral con pulsador (WS-003CB): disco estriado tumbado que asoma por el borde de la placa.
  // p.cx: centro del disco (x local; negativo = hacia −x) · p.r: radio
  wheel(g, w, d, p, k, ctx) {
    const r = p.r || 4.5, cx = p.cx ?? -1.7, y0 = 0.6, t = 2.0;
    rbox(g, 3.4, 1.4, 9.0, 0.2, k.metal(), 1.0, 0, 0);
    box(g, 2.4, y0, 2.4, k.plastic(), cx, 0, 0);
    cyl(g, r, t, k.M(0x1a1a1c, { roughness: 0.8 }), cx, y0, 0, 'y', r, 40);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, m = box(g, 0.4, t, 0.45, k.M(0x0b0b0c, { roughness: 0.9 }), cx + Math.cos(a) * r, y0, Math.sin(a) * r);
      m.rotation.y = -a;
    }
    cyl(g, 1.1, 0.25, k.metal(), cx, y0 + t, 0, 'y', 1.1, 20);
    for (const q of ctx.pins) box(g, 0.9, 0.06, 0.9, k.tin(), q.x, 0, q.z);
  },

  // resistencia axial pasante de 1/4 W tumbada sobre la placa; p.bands: colores de las bandas (de un extremo al otro)
  axial(g, w, d, p, k, ctx) {
    const [a, b] = ctx.pins, e = new THREE.Group();
    e.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
    e.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); // +z local: del primer pin al segundo
    g.add(e);
    const L = Math.hypot(b.x - a.x, b.z - a.z), r = 1.2, cy = r + 0.2, len = 6.3, lead = (L - len) / 2;
    cyl(e, r, len, k.M(p.body || 0x3d7cc9, { roughness: 0.45 }), 0, cy, 0, 'z');
    // bandas de valor juntas en un extremo y la de tolerancia sola en el otro
    const bands = p.bands || [];
    bands.forEach((c, i) => cyl(e, r * 1.03, 0.45, k.M(c, { roughness: 0.5 }), 0, cy, i === bands.length - 1 ? len / 2 - 0.9 : -len / 2 + 0.9 + i * 0.8, 'z'));
    for (const s of [-1, 1]) {
      box(e, 0.5, 0.5, lead + 0.25, k.tin(), 0, cy - 0.25, s * (L / 2 - lead / 2 + 0.125));
      box(e, 0.5, cy, 0.5, k.tin(), 0, 0, s * L / 2);
      cyl(e, 0.25, 2.4, k.tin(), 0, -2.4, s * L / 2);
      cyl(e, 0.3, 0.75, k.tin(), 0, -2.35, s * L / 2, 'y', 1.05, 14);
    }
  },

  // zumbador SMD de 7,5 × 7,5 mm (MLT-7525) con su agujero de sonido
  buzzer(g, w, d, p, k) {
    rbox(g, 7.5, 2.5, 7.5, 0.3, k.black());
    cyl(g, 0.9, 0.04, k.M(0x020202), 0, 2.5, 0, 'y', 0.9, 20);
    silk(g, k, '+', -2.6, 2.5, -2.6, 1.4, 1.4); // en la esquina del + de la serigrafía (arriba a la izquierda)
  },

  // QFN de p.s mm (por defecto 3): cuerpo plano y sus pads. p.dot = [±1, ±1]: esquina del punto del pin 1 (x, z locales)
  qfn(g, w, d, p, k, ctx) {
    const s = p.s || 3, h = 0.75;
    box(g, s, h, s, k.black());
    for (const q of ctx.pins) box(g, 0.25, 0.2, 0.25, k.tin(), q.x, 0, q.z);
    if (p.dot) cyl(g, 0.22, 0.02, k.M(0x55575a), p.dot[0] * (s / 2 - 0.5), h, p.dot[1] * (s / 2 - 0.5), 'y', 0.22, 12);
  },

  // SMA hembra de borde (BWSMA-KE): pinza la placa con las patas de masa y la rosca sale por −z (el borde de la placa)
  smaEdge(g, w, d, p, k, ctx) {
    const gold = k.gold(), ay = -0.8, edge = -d / 2, z0 = edge - 1.6, L = p.len || 9.5;
    for (const q of ctx.pins) {
      const len = q.z - edge + 0.6, wd = q.net === 'GND' ? 1.4 : 0.8;
      box(g, wd, 0.4, len, gold, q.x, 0, edge + len / 2 - 0.6);
      if (q.net === 'GND') box(g, wd, 0.4, len, gold, q.x, -2.0, edge + len / 2 - 0.6); // la pata de abajo, por la otra cara
    }
    rbox(g, 6.35, 6.35, 1.6, 0.3, gold, 0, ay - 3.175, edge - 0.8);
    cyl(g, 4.0, 1.6, gold, 0, ay, z0 - 0.8, 'z', 4.0, 6);                           // hexágono
    cyl(g, 2.85, L, gold, 0, ay, z0 - L / 2, 'z');                                    // caña
    for (let z = 2.2; z < L - 0.4; z += 0.72) cyl(g, 3.17, 0.38, gold, 0, ay, z0 - z, 'z', 3.17, 24); // rosca
    cyl(g, 2.1, 0.05, k.M(0xf3f3ee), 0, ay, z0 - L - 0.02, 'z');
    cyl(g, 0.6, 0.1, k.M(0x2a2417), 0, ay, z0 - L - 0.05, 'z', 0.6, 16);
  },

  // deslizante lateral (SK12D07VG3): cuerpo metálico tumbado con la palanca saliendo por −x (el borde de la placa)
  slideSide(g, w, d, p, k, ctx) {
    const bw = w - 0.3;
    box(g, bw, 3.4, d - 0.7, k.metal(), 0.15, 0, 0);
    box(g, 3.4, 1.4, 1.5, k.black(), -w / 2 - 1.5, 1.0, 0);
    box(g, 0.6, 1.0, 3.6, k.plastic(), -w / 2 + 0.1, 1.2, 0);
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.3, 0.3);
  },

  // conector JST PH 2.0 de entrada lateral: la boca mira hacia −z (p.open = 1: hacia +z)
  jstSide(g, w, d, p, k, ctx) {
    const e = p.open || -1, h = 4.5;
    rbox(g, w, h, d, 0.3, k.M(0xeee6cc, { roughness: 0.6 }));
    box(g, w - 1.6, 2.8, 0.06, k.M(0x2e2c26), 0, 0.9, e * (d / 2 + 0.01));
    for (const q of ctx.pins) pinStub(g, k, q.x, q.z, 0.3, 0.3);
  },

  // batería LiPo plana (pouch) con su BMS en el lado de los cables.
  // p.leads: { z: [rojo, negro] (z local), len, y } para llevar los cables hasta el conector de la placa
  lipo(g, w, d, p, k) {
    const t = p.h || 6;
    rbox(g, w, t, d, 1.2, k.M(0xc7ccd3, { metalness: 0.6, roughness: 0.45 }), 0, 0.6, 0);
    const top = k.tex(labelTex(['LiPo 1S 3.7V', p.title || 'pouch'], { bg: '#d6dbe2', fg: '#4a5260', aspect: w / d, size: 0.14 }));
    lbox(g, w * 0.8, 0.02, d * 0.6, k.metal(), top, 0, 0.6 + t, 0);
    rbox(g, 6, 1.0, 22, 0.3, k.pcb(0x1f4fa6), -w / 2 + 3.5, 0.6 + t, 0); // BMS
    const L = p.leads || {}, len = L.len ?? 18, ly = L.y ?? 0.6 + t + 0.2, [zr, zb] = L.z || [-2, 2];
    for (const [c, dz] of [[0xc42020, zr], [0x111111, zb]]) box(g, len, 0.9, 0.9, k.M(c, { roughness: 0.5 }), -w / 2 + 2 - len / 2, ly, dz);
  },
};

// GY-NEO6MV2: PCB azul, u-blox NEO-6M y antena cerámica de 25 × 25 mm montada encima con su PCB verde
function gyNeo6m(g, w, d, k, ctx) {
  const y = 2.5, t = 1.2, at = y + t, xs = ctx.pins.map(q => q.x), zh = ctx.pins[0].z, s = Math.sign(zh) || -1;
  const xc = (Math.max(...xs) + Math.min(...xs)) / 2, blue = k.pcb(0x14264f);
  box(g, Math.max(...xs) - Math.min(...xs) + 2.54, y, 2.5, k.plastic(), xc, 0, zh);
  for (const q of ctx.pins) { pinStub(g, k, q.x, q.z, at + 0.6); cyl(g, 0.85, 0.6, k.tin(), q.x, at, q.z, 'y', 0.25, 14); }
  rbox(g, w, t, d, 0.4, blue, 0, y, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, 1.5, 0.03, k.M(0xd9dde2), a * (w / 2 - 2.1), at, b * (d / 2 - 2.1));
  // NEO-6M (12,2 × 16 mm) bajo la antena, batería de respaldo y conector IPEX
  const shield = k.texMetal(labelTex(['u-blox', 'NEO-6M'], { bg: '#c9ccd1', fg: '#43474d', aspect: 12 / 16, size: 0.14 }));
  rbox(g, 12.2, 2.4, 16, 0.3, k.metal(), 0, at, 0);
  lbox(g, 11.4, 0.02, 15.2, k.metal(), shield, 0, at + 2.4, 0);
  // antena
  const ay = at + 3.0, az = -s * 1.0;
  rbox(g, 28.5, 0.8, 28.5, 0.4, k.pcb(0x1c5a34), 0, ay, az);
  rbox(g, 25, 4, 25, 1.0, k.M(0xd9a070, { roughness: 0.75 }), 0, ay + 0.8, az);
  box(g, 20.5, 0.05, 20.5, k.M(0xc9b07a, { metalness: 0.7, roughness: 0.45 }), 0, ay + 4.8, az);
  cyl(g, 1.1, 0.35, k.tin(), 0.6, ay + 4.85, az + 0.6, 'y', 0.7, 20);
  const name = k.tex(labelTex(['GY-NEO6MV2'], { bg: '#14264f', fg: '#eef2fa', aspect: 6, size: 0.7 }));
  lbox(g, 12, 0.01, 1.7, blue, name, 0, at, -s * (d / 2 - 1.2));
}

// USB-C tumbado con la boca hacia -z
function usbC(g, k, x, y, z, len) {
  const slot = (W, H) => {
    const r = H / 2, s = new THREE.Shape();
    s.absarc(W / 2 - r, r, r, -Math.PI / 2, Math.PI / 2); s.absarc(-W / 2 + r, r, r, Math.PI / 2, Math.PI * 1.5); return s;
  };
  add(g, new THREE.ExtrudeGeometry(slot(8.94, 3.2), { depth: len, bevelEnabled: false, curveSegments: 10 }), k.metal(), x, y, z);
  add(g, new THREE.ShapeGeometry(slot(8.3, 2.56), 10), new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.8, side: THREE.DoubleSide }), x, y + 0.32, z - 0.02);
  box(g, 6.6, 0.7, 0.06, k.M(0x2a2b2d), x, y + 1.25, z - 0.05);
}

// conector JST PH de 2 pines; e = -1 / 1: hacia qué extremo (z) mira
function jst(g, k, x, y, z, e) {
  rbox(g, 7.6, 5.2, 6.6, 0.3, k.M(0xeee6cc, { roughness: 0.6 }), x, y, z);
  for (const a of [-1, 1]) {
    box(g, 0.4, 0.05, 3.2, k.M(0x3a372e), x + a * 2.1, y + 5.2, z);
    box(g, 0.5, 0.4, 2.4, k.tin(), x + a, y, z - e * 4.2);
  }
}

// CN3065 "Solar Charger v1.0": micro USB y SOLAR en un extremo, BATT IN y SYS OUT en el otro, y los cuatro
// taladros (solar + −, batería − +) en el borde largo. Medidas del módulo tomadas de su foto (aprox.).
function cn3065(parent, k, lift, t, pins) {
  const w = 19, d = 41, px = -w / 2 + 1.5, pz = 0.6;
  const mx = pins.reduce((a, q) => a + q.x, 0) / pins.length, mz = pins.reduce((a, q) => a + q.z, 0) / pins.length;
  const g = new THREE.Group(); g.position.set(mx - px, 0, mz - pz); parent.add(g);
  for (const e of [-1, 1]) box(g, 2.5, lift, 5.08, k.plastic(), px, 0, pz + e * 3.81);
  const y = lift + t, blue = 0x174a94, css = '#174a94', pcb = k.pcb(blue);
  rbox(g, w, t, d, 0.4, pcb, 0, lift, 0);
  const txt = (s, x, z, L, rot = 0) => lbox(g, rot ? 1.6 : L, 0.01, rot ? L : 1.6, pcb,
    k.tex(labelTex([s], { bg: css, fg: '#e8eef8', aspect: rot ? 1.6 / L : L / 1.6, size: rot ? 0.75 * 1.6 / L : 0.75, rot })), x, y, z);
  jst(g, k, -4.6, y, -d / 2 + 3.6, -1);                       // SOLAR
  jst(g, k, -4.6, y, d / 2 - 3.6, 1); jst(g, k, 4.6, y, d / 2 - 3.6, 1); // BATT IN y SYS OUT
  rbox(g, 7.6, 2.6, 5.4, 0.3, k.metal(), 4.8, y, -d / 2 + 2.2);  // micro USB
  box(g, 6.2, 1.5, 0.05, k.black(), 4.8, y + 0.55, -d / 2 - 0.52);
  txt('SOLAR', -4.4, -8.6, 5); txt('USB', 4.8, -d / 2 + 6.4, 3.2); txt('BATT IN', -4.4, 8.6, 6); txt('SYS OUT', 4.4, 8.6, 6);
  rbox(g, 4.4, 2.2, 5.6, 0.2, k.black(), 1.6, y, -5.4);          // diodo de entrada
  for (const e of [-1, 1]) box(g, 2.4, 1.0, 0.9, k.tin(), 1.6, y, -5.4 + e * 3.0);
  rbox(g, 3.0, 0.9, 3.0, 0.08, k.black(), 1.4, y, 2.6);          // CN3065
  rbox(g, 2.8, 1.9, 3.5, 0.12, k.M(0xd9a520, { roughness: 0.55 }), -3.4, y, -1.2); // tántalo
  box(g, 2.82, 1.92, 0.7, k.M(0x7a4a12, { roughness: 0.5 }), -3.4, y, -2.4);
  smd(g, k, 1.4, y, 6.4, 1.6, 0.9, 0xa07c4f);
  for (const z of [-1.4, 0.4]) smd(g, k, 6.4, y, z, 1.6, 0.8, 0x2a2c30);
  led(g, k, 6.4, y, 2.4, 0xff3322); led(g, k, 6.4, y, 4.0, 0x22ff55);
}

// SD30CRMA (45 × 19 mm): VIN a la izquierda y BAT a la derecha, positivos arriba. Posiciones medidas en su foto.
function sd30(parent, w, d, p, k, lift, t, pins) {
  const L = Math.max(w, d), W = Math.min(w, d), y = lift + t;
  for (const q of pins) {
    if (q.th) { pinStub(parent, k, q.x, q.z, y + 0.5); cyl(parent, 1.0, 0.7, k.tin(), q.x, y, q.z, 'y', 0.35, 14); }
    else box(parent, 2.6, y + 0.1, 2.6, k.tin(), q.x, 0, q.z);
  }
  const pads = [[-20.3, -2.8, 'SOLAR'], [-20.3, 2.8, 'GND'], [20.3, -2.8, 'BAT'], [20.3, 2.8, 'GND']];
  const g = mount(parent, pins, pads, d > w ? 1 : 0);
  g.scale.z = Math.min(1, W / 18.2);
  rbox(g, L, t, 18.2, 0.4, k.pcb(0x17181b), 0, lift, 0);
  tinPads(g, k, y, pads);
  silk(g, k, 'VIN', -L / 2 + 2.6, y, -7.2, 3.4); silk(g, k, 'GND', -L / 2 + 2.6, y, 7.2, 3.4);
  silk(g, k, 'BAT', L / 2 - 2.4, y, -7.2, 3.4); silk(g, k, 'GND', L / 2 - 2.4, y, 7.2, 3.4);
  for (const x of [-11.3, 16]) { // electrolíticos verdes
    cyl(g, 3, 7.2, k.M(0x1f6a3a, { roughness: 0.4 }), x, y, -5.9);
    cyl(g, 2.8, 0.15, k.metal(), x, y + 7.2, -5.9);
  }
  ic(g, k, -3.4, y, -5.6, 4.9, 3.9, 8);
  ic(g, k, -8, y, 4.6, 4.9, 3.9, 8);
  rbox(g, 4.4, 2.2, 5.0, 0.2, k.black(), 7.2, y, -5.4);                  // diodo
  box(g, 4.8, 10, 9.5, k.M(0x2a5fbf, { roughness: 0.5 }), 0, y, 3.6);     // potenciómetro multivuelta
  cyl(g, 1.1, 0.8, k.M(0xc9a24a, { metalness: 1, roughness: 0.3 }), 0, y + 10, 0.6);
  greyCoil(g, k, 8.8, y, 3.6, 10, 4, '470');
  led(g, k, -13.4, y, 1.2, 0xff3322); led(g, k, -13.4, y, 3.2, 0x22ff55);
}

// bobina blindada gris con su valor
function greyCoil(g, k, x, y, z, s, h, label, rot = 0) {
  rbox(g, s, h, s, Math.min(0.8, s * 0.1), k.M(0x8d8a84, { roughness: 0.6 }), x, y, z);
  silk(g, k, label, x, y + h, z, s * 0.75, s * 0.4, rot, '#2c2b29');
}
// diodo SMA/SMB: cuerpo negro con banda y patillas; largo en x, banda en el lado s
function smaDiode(g, k, x, y, z, L, W, s = 1, vert = false) {
  const e = new THREE.Group(); e.position.set(x, 0, z); if (vert) e.rotation.y = -Math.PI / 2; g.add(e);
  rbox(e, L, 1.9, W, 0.15, k.black(), 0, y, 0);
  box(e, L * 0.12, 1.92, W * 1.01, k.M(0xb9bcc0), s * L * 0.36, y, 0);
  for (const a of [-1, 1]) box(e, 1.0, 0.5, W * 0.6, k.tin(), a * (L / 2 + 0.3), y, 0);
}

// CN3795 MPPT 2 A (37 × 21 mm): PCB verde, BAT a la izquierda con los dos potenciómetros, VIN a la derecha
function cn3795(parent, w, d, p, k, lift, t, pins) {
  const pads = [];
  for (const [e, a, b] of [[-1, 'GND', 'BAT'], [1, 'GND', 'SOLAR']]) for (const x of [16.5, 14]) { pads.push([e * x, -8.9, a]); pads.push([e * x, 8.9, b]); }
  // sólo los pines con señal conocida deciden el giro: los de al lado son NC en algunas placas
  const g = mount(parent, pins.map(q => (/^NET_/.test(q.net || '') ? { ...q, net: null } : q)), pads, d > w ? 3 : 0);
  const y = lift + t;
  rbox(g, 36.9, t, 20.8, 0.4, k.pcb(0x12693c), 0, lift, 0);
  for (const e of [-1, 1]) for (const z of [-8.9, 8.9]) box(g, 5, 0.04, 2.2, k.tin(), e * 15.3, y, z);
  silk(g, k, 'BAT−', -11, y, -8.9, 3.6); silk(g, k, 'BAT+', -10.8, y, 8.9, 3.6); silk(g, k, 'VIN−', 15.2, y, -6.9, 3.6); silk(g, k, 'VIN+', 15.2, y, 6.9, 3.6);
  silk(g, k, 'MPPT CN3795-2A', 3.6, y, -9.3, 14, 1.3);
  for (const z of [-5.6, -0.4]) { // potenciómetros VBAT y MPPT
    box(g, 7, 6.6, 4.8, k.M(0x2456c4, { roughness: 0.5 }), -15.1, y, z);
    cyl(g, 1.1, 0.5, k.M(0xd9c79a, { metalness: 1, roughness: 0.3 }), -12.9, y + 6.6, z + 0.9);
  }
  rbox(g, 3.2, 1.8, 2.6, 0.15, k.M(0xa07c4f), -14.6, y, 4.6);
  box(g, 1.7, 0.6, 3.2, k.black(), -10.7, y, 4.5); for (const a of [-1, 1]) box(g, 1.7, 0.62, 0.6, k.tin(), -10.7, y, 4.5 + a * 1.6); // shunt R050
  greyCoil(g, k, -2.5, y, 4.9, 10.2, 4.2, '100');
  ic(g, k, 0.2, y, -5.6, 5.0, 3.9, 10);                                    // CN3795
  ic(g, k, 8.6, y, 7.0, 4.6, 3.6, 8); ic(g, k, 15.4, y, 2.4, 4.6, 3.6, 8); // MOSFET
  rbox(g, 1.7, 1.1, 2.9, 0.1, k.black(), 5.5, y, 1.6);
  rbox(g, 2.8, 1.8, 3.0, 0.15, k.M(0xa07c4f), 9.4, y, 1.2);
  for (const z of [-7.4, -5.6, -3.8]) { smd(g, k, -9.6, y, z, 1.6, 0.8, 0x1c1c1e); smd(g, k, -6.3, y, z, 1.6, 0.8, z < -7 ? 0xa07c4f : 0x1c1c1e); }
  led(g, k, 12.4, y, -5.2, 0xfff2d8); silk(g, k, 'CHRG', 15.8, y, -5.1, 2.8, 1.1);
}

const BOOSTS = {
  // HW-085 / MT3608 mini (22 × 11 mm): IN a la izquierda (− arriba), OUT a la derecha (+ arriba)
  hw085(parent, w, d, p, k, lift, t, pins) {
    const pads = [[-9.1, -0.1, 'GND'], [-9.1, 3.9, 'BAT'], [9.0, -4.0, '5V'], [9.0, 3.9, 'GND']], y = lift + t;
    const g = mount(parent, pins, pads);
    rbox(g, 21.8, t, 11, 0.3, k.pcb(0x141517), 0, lift, 0);
    for (const [x, z] of pads) cyl(g, 1.35, 0.03, k.tin(), x, y, z);
    silk(g, k, 'A', -9.7, y, -4.4, 1.2, 1.2); silk(g, k, 'B', -9.7, y, -2.8, 1.2, 1.2); silk(g, k, '→', -7.4, y, 1.9, 1.6, 1.4);
    silk(g, k, '+', 6.9, y, -4.2, 1.2, 1.2); silk(g, k, '−', 6.9, y, 4.2, 1.2, 1.2);
    for (const z of [-4.4, -2.8]) box(g, 1.7, 0.03, 0.8, k.tin(), -7.9, y, z);        // puentes de tensión A y B
    for (const z of [-4.4, -3.1, -1.8]) smd(g, k, -4.7, y, z, 1.4, 0.7, 0x1c1c1e);
    rbox(g, 1.6, 1.2, 3.1, 0.1, k.M(0xc79a3a), -5.7, y, 2.0);
    ic(g, k, -2.9, y, 1.7, 2.9, 1.6, 6, { h: 1.1 });                                 // MT3608
    cyl(g, 2.75, 2.9, k.M(0x232426, { roughness: 0.55 }), 1.8, y, 1.2, 'y', 2.75, 8); // bobina octogonal
    cyl(g, 1.9, 0.1, k.M(0x3a3c40, { roughness: 0.4 }), 1.8, y + 2.9, 1.2); silk(g, k, '3R3', 1.8, y + 3.0, 1.2, 3.2, 1.5, Math.PI / 2, '#c9ccd1');
    smaDiode(g, k, 2.2, y, -3.7, 4.2, 2.4, -1); silk(g, k, 'SS24', 2.5, y + 1.9, -3.7, 2.4, 1, 0, '#9a9ca0');
    rbox(g, 2.3, 1.8, 3.3, 0.12, k.M(0xc79a3a), 6.0, y, 1.0);
    led(g, k, 9.2, y, -1.4, 0xfff2d8);
  },
  // Boost 5 V 3 A (13,6 × 21 mm): OUT arriba, IN abajo con el + a la izquierda
  boost3a(parent, w, d, p, k, lift, t, pins) {
    const pads = [[-5.2, -9, '5V'], [5.2, -9, 'GND'], [-5.2, 9, 'BAT'], [5.2, 9, 'GND']], y = lift + t;
    const g = mount(parent, pins, pads, 3);
    rbox(g, 13.6, t, 21.1, 0.3, k.pcb(0x141a2c), 0, lift, 0);
    for (const [x, z] of pads) { box(g, 3.0, 0.03, 2.9, k.tin(), x, y, z); }
    for (const z of [-9.5, -7.6]) { rbox(g, 4.4, 1.6, 1.6, 0.1, k.M(0x7a5140), 0.6, y, z); for (const a of [-1, 1]) box(g, 0.7, 1.62, 1.62, k.tin(), 0.6 + a * 1.9, y, z); }
    ic(g, k, 3.1, y, -2.3, 4.6, 3.6, 8);                                              // conversor
    for (const x of [-5.1, -1.8]) { smaDiode(g, k, x, y, -1.7, 4.2, 2.5, -1, true); silk(g, k, 'SS54', x, y + 1.9, -1.3, 2.4, 1, Math.PI / 2, '#9a9ca0'); }
    for (const x of [-4.7, -1.8]) smd(g, k, x, y, -5.5, 1.6, 0.8, 0x1c1c1e);
    greyCoil(g, k, 0.1, y, 5.2, 6.3, 3, '2R2');
    for (const a of [-1, 1]) box(g, 0.9, 1.2, 2.8, k.tin(), 0.1 + a * 3.5, y, 5.2);
    smd(g, k, 5.9, y, 3.9, 1.6, 0.8, 0x1c1c1e, true); smd(g, k, 0.6, y, 9.6, 2.4, 1.1, 0x7a5140);
    silk(g, k, 'L1', -5.6, y, 5.0, 1.8, 1.5, Math.PI / 2); silk(g, k, 'IN+', -2.6, y, 9.5, 2, 1.1, Math.PI / 2); silk(g, k, 'IN−', 3.2, y, 9.5, 2, 1.1, Math.PI / 2);
  },
  // Mini buck-boost TPS63802 (7,5 × 10,2 mm): IN arriba, OUT abajo, + a la izquierda
  minibb(parent, w, d, p, k, lift, t, pins) {
    const pads = [[-2.54, -3.8, 'BAT'], [2.54, -3.8, 'GND'], [-2.54, 3.8, 'BB_OUT'], [2.54, 3.8, 'GND']], y = lift + t;
    const g = mount(parent, pins, pads);
    rbox(g, 7.6, t, 10.2, 0.25, k.pcb(0x121314), 0, lift, 0);
    for (const [x, z] of pads) cyl(g, 1.15, 0.03, k.gold(), x, y, z);
    for (const z of [-4.1, -2.8, 2.8, 4.1]) { rbox(g, 1.9, 1.0, 1.0, 0.08, k.M(0xa58b62), 0.1, y, z); for (const a of [-1, 1]) box(g, 0.4, 1.02, 1.02, k.tin(), 0.1 + a * 0.8, y, z); }
    box(g, 2.1, 0.8, 3.0, k.black(), 0.1, y, 0);                                      // TPS63802
    for (const a of [-1, 1]) for (let i = 0; i < 5; i++) box(g, 0.25, 0.1, 0.25, k.gold(), 0.1 + a * 1.15, y, -1.2 + i * 0.6);
    rbox(g, 1.7, 1.2, 2.8, 0.1, k.M(0x8f9296, { metalness: 0.4, roughness: 0.5 }), 2.5, y, 0);
    for (const z of [-1.2, -0.3, 0.6, 1.5]) smd(g, k, -2.4, y, z, 1.0, 0.5, z > 1 ? 0xa07c4f : 0x1c1c1e);
    silk(g, k, '+', -2.6, y, -2.2, 0.9, 0.9); silk(g, k, '−', 2.6, y, -2.2, 0.9, 0.9); silk(g, k, '+', -2.6, y, 2.3, 0.9, 0.9); silk(g, k, '−', 2.6, y, 2.3, 0.9, 0.9);
  },
  // TPS63020 / XL63020 (17,5 × 26,5 mm): OUT arriba, VIN abajo, GND a la izquierda. p.flipped: boca abajo (se ve la espalda)
  tps(parent, w, d, p, k, lift, t, pins) {
    const f = p.flipped ? -1 : 1, sx = Math.min(1, Math.min(w, d) / 17.5), y = lift + t;
    const pads = [];
    for (const [z, o] of [[-11.75, 'BB_OUT'], [11.75, 'BAT']]) for (const x of [7.25, 4.7]) { pads.push([-f * x * sx, z, 'GND']); pads.push([f * x * sx, z, o]); }
    const g = mount(parent, pins, pads);
    rbox(g, 17.5 * sx, t, 26.5, 0.3, k.pcb(0x17181b), 0, lift, 0);
    tinPads(g, k, y, pads, 1.7);
    if (p.flipped) {
      silk(g, k, 'V1.0', 0, y, -4.5, 6, 2.2); silk(g, k, 'BUCK-BOOST', 0, y, 4, 10 * sx + 1, 1.5); silk(g, k, '↑', 0, y, 0, 4, 4.5);
      silk(g, k, 'OUT', -6 * sx, y, -9.4, 3); silk(g, k, 'GND', 6 * sx, y, -9.4, 3); silk(g, k, 'VIN', -6 * sx, y, 9.4, 3); silk(g, k, 'GND', 6 * sx, y, 9.4, 3);
      // los componentes miran a la PCB, en el hueco bajo el módulo
      rbox(g, 6.4 * sx, lift - 0.05, 6.4, 0.2, k.M(0x8d8a84, { roughness: 0.6 }), 5 * sx, 0.02, 4);
      for (const z of [-6.9, -4.9, -3, -1.1]) box(g, 3.4, 0.9, 1.4, k.M(0xa07c4f), 0, lift - 0.9, z);
      return;
    }
    silk(g, k, 'GND', -2.8 * sx, y, -11.8, 2.8, 1.3); silk(g, k, 'OUT', 1.8 * sx, y, -11.8, 2.8, 1.3); silk(g, k, 'GND', -2.6 * sx, y, 11.6, 2.8, 1.3); silk(g, k, 'VIN', 2.4 * sx, y, 11.6, 2.8, 1.3);
    silk(g, k, 'TPS63020', -6.1 * sx, y, -5.6, 8.6, 1.4, Math.PI / 2); silk(g, k, 'BUCK-BOOST', -4.3 * sx, y, -5.6, 8.6, 1.3, Math.PI / 2);
    [-6.9, -4.95, -3, -1.05].forEach((z, i) => { rbox(g, 3.4, 1.6, 1.5, 0.08, k.M(i % 2 ? 0xc79a3a : 0x8a6248), -0.1, y, z); for (const a of [-1, 1]) box(g, 0.5, 1.62, 1.52, k.tin(), -0.1 + a * 1.5, y, z); });
    greyCoil(g, k, -4.8 * sx, y, 4, 6.4 * Math.max(sx, 0.8), 3, '1R5', Math.PI / 2);
    box(g, 3.6, 0.8, 3.0, k.black(), 2.2, y, 2.9);
    for (const a of [-1, 1]) for (let i = 0; i < 5; i++) box(g, 0.3, 0.1, 0.35, k.tin(), 1.0 + i * 0.6, y, 2.9 + a * 1.65);
    for (const [z, s] of [[-6.4, '5V'], [-4.2, '4V2'], [-2, '3V3'], [5.7, 'EN'], [8.6, 'PS']]) { box(g, 1.2, 0.03, 1.4, k.tin(), 7.8 * sx, y, z); silk(g, k, s, 5.6 * sx, y, z, 2.2, 1.2); }
    for (const z of [7.2, 8.7]) smd(g, k, 0.8, y, z, 1.6, 0.8, 0xc79a3a);
  },
};

// grabado láser de los blindajes de G-NiceRF y Vollgo
function nicerfArt(x, W, H, name, font) {
  x.textAlign = 'center';
  font(700, H * 0.17); x.fillText(name, W * 0.5, H * 0.41, W * 0.8);
  x.font = `700 ${H * 0.16}px "Times New Roman", serif`; x.fillText('G-NiceRF', W * 0.48, H * 0.66);
  font(500, H * 0.08); x.fillText('®', W * 0.685, H * 0.6);
}
function vollgoArt(x, W, H, name, font, qr) {
  font(500, H * 0.105); x.fillText('VOLLGO®', W * 0.05, H * 0.13);
  font(600, H * 0.14); x.fillText(name, W * 0.23, H * 0.32, W * 0.72);
  font(500, H * 0.09); x.fillText('ISM: 2.4GHz', W * 0.62, H * 0.48); x.fillText('Made in China', W * 0.6, H * 0.6);
  qr(W * 0.05, H * 0.62, H * 0.32);
}
// grabado claro del blindaje, con el extremo de la antena arriba; el sufijo -IPEX no se graba
function vg6244Art(x, W, H, name, font, qr) {
  // cepillado del metal
  const ink = x.fillStyle;
  for (let i = 0, s = 11; i < 420; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    x.fillStyle = i % 2 ? 'rgba(255,250,235,0.07)' : 'rgba(60,50,30,0.06)';
    x.fillRect((s % 997) / 997 * W, ((s >> 8) % 991) / 991 * H, W * 0.3, 2);
  }
  x.fillStyle = x.strokeStyle = ink;
  font(700, H * 0.075); x.fillText('VOLLGO®', W * 0.5, H * 0.1, W * 0.45);
  qr(W * 0.5, H * 0.19, H * 0.34);
  // contenedor tachado y su barra
  x.lineWidth = H * 0.01;
  const cx = W * 0.22, cy = H * 0.33, a = H * 0.065, b = H * 0.095;
  x.beginPath();
  x.moveTo(cx - a * 0.8, cy - b * 0.6); x.lineTo(cx - a * 0.55, cy + b * 0.7); x.lineTo(cx + a * 0.55, cy + b * 0.7); x.lineTo(cx + a * 0.8, cy - b * 0.6);
  x.moveTo(cx - a, cy - b * 0.6); x.lineTo(cx + a, cy - b * 0.6);
  x.moveTo(cx - a, cy - b); x.lineTo(cx + a, cy + b); x.moveTo(cx + a, cy - b); x.lineTo(cx - a, cy + b);
  x.stroke();
  x.fillRect(cx - a, cy + b * 1.25, a * 2, H * 0.028);
  font(700, H * 0.098); x.fillText(name.replace('-IPEX', ''), W * 0.07, H * 0.66, W * 0.86);
  font(600, H * 0.062); x.fillText('ISM: 5.8GHz', W * 0.07, H * 0.77); x.fillText('Made in China', W * 0.07, H * 0.86);
}
// PCB negra cosida de vías, patillas del blindaje y, según la variante, IPEX dorado o las dos antenas impresas
function vg6244Detail(g, k, t, ipexed) {
  const via = k.M(0x34363a, { roughness: 0.5 });
  for (let x = -7.2; x <= 7.3; x += 0.9) for (let z = -10.4; z <= -6.4; z += 0.8) cyl(g, 0.11, 0.02, via, x, t, z, 'y', 0.11, 6);
  for (const x of [-7.38, 7.38]) for (const z of [-4.6, -1, 2.6, 6.2, 9.2]) box(g, 0.3, 0.45, 0.8, k.tin(), x, t, z);
  if (ipexed) {
    const gold = k.gold();
    for (const [x, z, w, d] of [[-6.95, -8.3, 0.5, 1.5], [-3.65, -8.3, 0.5, 1.5], [-5.3, -6.7, 1.1, 0.6]]) box(g, w, 0.16, d, k.tin(), x, t, z);
    box(g, 2.8, 0.35, 2.8, k.M(0xe6e2d6, { metalness: 0.7, roughness: 0.3 }), -5.3, t, -8.3);
    cyl(g, 1.05, 0.85, gold, -5.3, t + 0.35, -8.3, 'y', 1.0, 24);
    cyl(g, 0.78, 0.04, k.M(0x6b5523, { metalness: 0.8, roughness: 0.4 }), -5.3, t + 1.2, -8.3, 'y', 0.78, 24);
    cyl(g, 0.26, 0.3, gold, -5.3, t + 1.2, -8.3);
    return;
  }
  const bar = (x0, z0, x1, z1) => box(g, x1 - x0, 0.05, z1 - z0, k.gold(), (x0 + x1) / 2, t, (z0 + z1) / 2);
  // dos antenas en espejo, con las cotas del dibujo de la hoja de datos
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    for (const [a, z0, b, z1] of [[1.0, -10.45, 7.95, -9.95], [1.0, -10.45, 1.5, -8.95], [1.0, -9.45, 4.87, -8.95], [3.37, -9.45, 4.87, -6.5]]) {
      const [x0, x1] = span(a, b); bar(x0, z0, x1, z1);
    }
  }
}function elecrowArt(x, W, H, name, font, qr) {
  x.lineWidth = H * 0.012; x.strokeStyle = x.fillStyle;
  x.beginPath(); x.arc(W * 0.2, H * 0.12, H * 0.045, 0, Math.PI * 2); x.stroke();
  font(700, H * 0.09); x.fillText('ELECROW', W * 0.27, H * 0.125, W * 0.62);
  x.textAlign = 'center'; font(500, H * 0.08); x.fillText(name, W * 0.5, H * 0.24); x.textAlign = 'left';
  font(400, H * 0.055);
  ['LoRa Transceiver Module', 'S/N: MTR62626000000', 'FCC ID: 2BDMA-LRCC6X-ELE'].forEach((l, i) => x.fillText(l, W * 0.08, H * (0.36 + i * 0.08), W * 0.86));
  font(600, H * 0.11); x.fillText('FC', W * 0.08, H * 0.68); x.fillText('CE', W * 0.08, H * 0.84);
  qr(W * 0.62, H * 0.6, H * 0.28);
}
function ra01Art(x, W, H, name, font) {
  x.lineWidth = H * 0.014; x.strokeStyle = x.fillStyle; x.textAlign = 'center';
  x.beginPath(); x.arc(W * 0.28, H * 0.23, H * 0.15, 0, Math.PI * 2); x.stroke();
  font(700, H * 0.17); x.fillText('Ai', W * 0.28, H * 0.24);
  font(600, H * 0.15); x.fillText('Ra-01', W * 0.7, H * 0.18); font(500, H * 0.1); x.fillText('Ai-Thinker', W * 0.7, H * 0.33);
  x.textAlign = 'left'; font(500, H * 0.11);
  ['ISM:410-525MHz', 'PA:+18dBm', 'LoRa/FSK/OOK'].forEach((l, i) => x.fillText(l, W * 0.29, H * (0.52 + i * 0.145), W * 0.66));
}

// Módulos de radio dibujados como en su foto: pads [x, z, net?], blindaje con un hueco en la esquina del IPEX
const ebytePads = (xs, h) => xs.flatMap(x => [[x, -h], [x, h]]);
const RADIO_MODULES = [
  { test: /^E22/, w: 38.5, d: 24, h: 3.9, pcb: 0x1d5e3c, shield: [-18.6, -11.1, 18.6, 11.1], cut: 'br', ipex: [[15.4, 8.8]], brand: 'EBYTE',
    pads: ebytePads([13.2, 10.7, 8.1, 0.5, -2, -4.6, -7.1, -9.6, -12.2, -14.7, -17.3], 11.7) },
  { test: /^E80/, w: 26, d: 16, h: 3.0, pcb: 0x1d6b3c, shield: [-12.5, -7.4, 7.4, 7.4], ipex: [[10.1, -5], [10.1, 5]], brand: 'EBYTE', silk: [['Sub-G', 10.1, -1.6], ['2.4G', 10.1, 1.6]],
    pads: ebytePads([11.3, 10, 8.8, -2.4, -3.7, -4.9, -6.2, -7.5, -8.8, -10, -11.3], 8) },
  { test: /^E28/, w: 20, d: 16, h: 2.8, pcb: 0xa5181c, shield: [-9.3, -7.3, 9.3, 7.3], cut: 'tr', ipex: [[7, -5.1]], brand: '',
    // señales del manual de Ebyte: sin ellas las dos filas son simétricas y el módulo puede salir girado 180°
    pads: [-7.3, -6.1, -4.8, -3.5, -2.2, -1, 0.3, 1.6].flatMap((x, i) => [
      [x, -8, ['GND', , , 'DIO1', 'BUSY', 'NRST', 'GND', 'TXEN'][i]],
      [x, 8, [, 'GND', 'MISO', 'MOSI', 'SCK', 'CS', 'GND', 'RXEN'][i]]]) },
  { test: /^HT-RA62/, w: 17, d: 16.4, h: 2.6, pcb: 0x141517, shield: [-7.9, -7.4, 7.9, 7.4], cut: 'bl', ipex: [[-5.7, 4.9]], brand: '', metal: true,
    pads: [...[-7, -5, -3, -1, 1, 3, 5, 7].map((x, i) => [x, 7.7, [, 'GND', '3V3', 'NRST'][i]]), ...[-7, -5, -3, -1, 1, 3, 5, 7].map((x, i) => [x, -7.8, i === 0 || i === 7 ? 'GND' : undefined])] },
  // Ai-Thinker Ra-01 (SX1278): 17 × 16 mm, sin IPEX; el pad ANT (muelle o pista) y cuatro SMD quedan en el hueco del blindaje
  { test: /^RA-01/i, w: 17, d: 16, h: 3.2, pcb: 0x141517, shield: [-7.8, -7.1, 7.8, 6.2], cut: 'bl2', ipex: [], metal: true, art: ra01Art, bg: '#a5a49b', fg: '#f3eed8',
    smds: [[-6.9, 2.6], [-5.8, 2.6], [-6.9, 4.2], [-5.6, 4.6]],
    pads: [[, 'GND', '3V3', 'NRST', , 'DIO1', , ,], ['GND', 'CS', 'MOSI', 'MISO', 'SCK', , , 'GND']].flatMap((row, r) => Array.from(row, (net, i) => [i * 2 - 7, r ? -7.75 : 7.75, net])) },
  // G-NiceRF LoRa1121F33-2G4 / LoRa2021F33-2G4: 39 × 21 mm, dos IPEX en un extremo
  { test: /^LoRa(1121|2021)F33/, w: 39, d: 21, h: 3.3, pcb: 0x0b2a5c, shield: [-19.2, -9.2, 19.4, 9.2], cut: 'both', ipex: [[17.5, -8.0], [17.5, 8.0]], metal: true, art: nicerfArt, fg: '#75787c',
    pads: [[, 'GND', 'SCK', 'CS', 'BUSY', 'MOSI', 'MISO', 'NRST', 'DIO1'], [, 'GND', 'GND', 'GND', , 'GND', 'GND', 'GND', '5V']].flatMap((row, r) => Array.from(row, (net, i) => [15.72 - i * 3.93, r ? 10.5 : -10.5, net])) },
  // Elecrow LR1262 (CIL13262L, SX1262): 10 × 10 mm, almenas en los cuatro lados y pegatina blanca sobre el blindaje
  // nets de cada lado con los nombres de la PCB de la KeiMesh (DI01 es DIO1; el último pad de la derecha es la antena)
  { test: /^LR1262/, w: 10, d: 10, h: 2.2, pcb: 0x141517, shield: [-4.8, -4.8, 4.8, 4.8], ipex: [], art: elecrowArt, bg: '#eef0ee', fg: '#2b2d30',
    pads: [
      ...['GND', 'GND', 'GND', 'GND', 'VCC'].map((net, i) => [-2.54 + i * 1.27, -5.3, net]),
      ...['GND', 'RXEN', 'DI01', 'BUSY', 'RESET'].map((net, i) => [-2.54 + i * 1.27, 5.3, net]),
      ...['VCC', 'NSS', 'SCK', 'MOSI', 'MISO'].map((net, i) => [-5.3, -2.54 + i * 1.27, net]),
      ...['RXEN', 'GND', 'GND', 'GND', undefined].map((net, i) => [5.3, -2.54 + i * 1.27, net]),
    ] },
  // Vollgo VG2392S240X0M3 (SX1281 + PA de 1 W, 5 V): 29,9 × 20,5 mm
  { test: /^VG239/, w: 29.9, d: 20.5, h: 3.2, pcb: 0x17181a, shield: [-13.8, -9.2, 14.6, 8.4], cut: 'vg', ipex: [[12.6, 6.4]], metal: true, art: vollgoArt, fg: '#6a6750',
    pads: ebytePads([12.3, 10.3, -2.3, -4.3, -6.3, -8.3, -10.3, -12.3], 10) },
  // Vollgo VG6244S580X0M1 (A5133, 5,8 GHz): 16,7 × 22 mm, con IPEX (-IPEX) o con dos antenas impresas
  ...[true, false].map(ipexed => ({ test: ipexed ? /^VG6244.*IPEX/ : /^VG6244/, w: 16.7, d: 22, h: 2.4, pcb: 0x101113, shield: [-7.3, -5.9, 7.3, 10.4], ipex: [],
    metal: true, can: 0xc2b9a2, art: vg6244Art, bg: '#aca48e', fg: '#f4efdc', extra: (g, k, t) => vg6244Detail(g, k, t, ipexed),
    pads: [['GND', 'CS', 'SCK', 'MOSI', 'DIO1', 'MISO', 'GND'], ['GND', 'RXEN', 'RXEN', 'TXEN', , '5V', 'GND']]
      .flatMap((row, r) => Array.from(row, (net, i) => [r ? 8.25 : -8.25, -2.4 + i * 2, net])) })),
];
function radioModule(parent, k, m, name, pins, facing) {
  const t = 0.9, g = mount(parent, pins, m.pads, facing);
  for (const q of pins) box(parent, 0.85, 0.35, 0.85, k.tin(), q.x, 0, q.z);
  rbox(g, m.w, t, m.d, 0.15, k.pcb(m.pcb), 0, 0, 0);
  for (const [x, z] of m.pads) {
    if (Math.abs(x) > m.w / 2 - 1) box(g, 0.8, t + 0.03, 0.9, k.gold(), Math.sign(x) * (m.w / 2 - 0.35), 0, z); // almenas de los lados
    else box(g, 0.9, t + 0.03, 0.8, k.gold(), x, 0, Math.sign(z) * (m.d / 2 - 0.35));
  }
  const [x0, z0, x1, z1] = m.shield, W = x1 - x0, D = z1 - z0, sh = m.h - t;
  const part = (a0, b0, a1, b1) => rbox(g, a1 - a0, sh, b1 - b0, 0.25, m.can ? k.M(m.can, { metalness: 0.85, roughness: 0.42 }) : m.metal ? k.metal() : k.M(0xdfe2e4, { metalness: 0.35, roughness: 0.4 }), (a0 + a1) / 2, t, (b0 + b1) / 2);
  if (m.cut) {
    const [cw, ch] = CUTS[m.cut], left = m.cut.startsWith('bl'), xc = left ? x0 + W * cw : x1 - W * cw, top = m.cut === 'tr';
    if (left) part(xc, z0, x1, z1); else part(x0, z0, xc, z1);
    const zt = z0 + D * ch, zb = z1 - D * ch;
    const [a, b] = left ? [x0, xc + 0.6] : [xc - 0.6, x1];
    if (top) part(a, zt, b, z1); else part(a, m.cut === 'both' ? zt : z0, b, zb);
  } else part(x0, z0, x1, z1);
  const map = m.metal || m.art
    ? moduleTex(name, '', ['HF'], { aspect: W / D, bg: m.bg || '#c9ccd1', fg: m.fg || '#2e3136', cut: m.cut, big: 0.17, art: m.art })
    : moduleTex(name, m.brand, ['Manufacturer:', 'EBYTE', 'SN: XXXXXXXX'], { aspect: W / D, cut: m.cut });
  const face = add(g, new THREE.PlaneGeometry(W - 0.5, D - 0.5), k.M(0xffffff, { map, transparent: true, alphaTest: 0.5, metalness: m.metal ? 0.8 : 0.1, roughness: m.metal ? 0.38 : 0.5 }), (x0 + x1) / 2, m.h + 0.02, (z0 + z1) / 2);
  face.rotation.x = -Math.PI / 2;
  for (const [x, z] of m.ipex) ipex(g, k, x, t, z);
  m.extra?.(g, k, t);
  for (const [x, z] of m.smds || []) smd(g, k, x, t, z, 0.5, 1.0, 0x8a6a45);
  for (const [text, x, z] of m.silk || []) silk(g, k, text, x, t, z, 4, 1.3);
}

// SD05CRMA: 10 × 18,7 mm, CN3168 en SO-8, LEDs en un extremo y los cuatro pads cuadrados en el otro
function sd05(g, w, d, k, lift, t, pins) {
  const y = lift + t, z1 = pins[0].z, e = z1 > 0 ? 1 : -1, xs = pins.map(q => q.x);
  box(g, Math.max(...xs) - Math.min(...xs) + 2.5, lift, 2.5, k.plastic(), (Math.max(...xs) + Math.min(...xs)) / 2, 0, z1);
  rbox(g, w, t, d, 0.3, k.pcb(0x174a78), 0, lift, 0);
  for (const q of pins) box(g, 2.1, 0.04, 2.1, k.tin(), q.x, y, q.z);
  for (const x of [-2.4, 2.4]) smd(g, k, x, y, z1 - e * 3.9, 2.0, 1.25, 0x8a6a45);  // C1, C2
  ic(g, k, 0, y, z1 - e * 8.0, 4.9, 3.9, 8);                                        // CN3168
  for (const x of [-2.4, 2.4]) smd(g, k, x, y, z1 - e * 12.3, 2.0, 1.25, 0x18191b); // R1, R2
  led(g, k, -2.4, y, z1 - e * 15.3, 0xff3322); led(g, k, 2.4, y, z1 - e * 15.3, 0x22ff55);
}

// Módulo CN3791 de 19 × 44 mm con 2 JST-PH por extremo. Se coloca por su tira de 4 pines (VIN GND GND BAT),
// que va pegada a un borde largo; el módulo se extiende desde los pines hacia el centro de la pieza.
function cn3791(parent, k, lift, t, pins) {
  const w = 19.14, d = 44.16, px = -8.29, pz = -4.23; // centro de la tira respecto al centro del módulo
  const mx = pins.reduce((a, q) => a + q.x, 0) / pins.length, mz = pins.reduce((a, q) => a + q.z, 0) / pins.length;
  const a = pins[0], b = pins[pins.length - 1];
  const rot = Math.abs(b.x - a.x) > Math.abs(b.z - a.z) ? (mz > 0 ? Math.PI / 2 : -Math.PI / 2) : (mx < 0 ? 0 : Math.PI);
  const g = new THREE.Group(), c = Math.cos(rot), s = Math.sin(rot);
  g.rotation.y = rot;
  g.position.set(mx - (px * c + pz * s), 0, mz - (-px * s + pz * c));
  parent.add(g);
  box(g, 2.5, lift, 10.16, k.plastic(), px, 0, pz);
  const y = lift + t, navy = k.pcb(0x142846), cream = k.M(0xeee6cc, { roughness: 0.6 });
  rbox(g, w, t, d, 0.4, navy, 0, lift, 0);
  for (const e of [-1, 1]) for (const x of [-4.4, 4.7]) {
    const z = e * (d / 2 - 3.7);
    rbox(g, 7.6, 5.2, 6.6, 0.3, cream, x, y, z);
    for (const a of [-1, 1]) {
      box(g, 0.4, 0.05, 3.2, k.M(0x3a372e), x + a * 2.1, y + 5.2, z);
      box(g, 0.5, 0.4, 2.4, k.tin(), x + a, y, z - e * 4.2);
    }
  }
  const txt = (s, x, z, L) => lbox(g, L, 0.01, 1.7, navy, k.tex(labelTex([s], { bg: '#142846', fg: '#e8eef8', aspect: L / 1.7, size: 0.75 })), x, y, z);
  txt('SOLAR IN', -4.2, -11.6, 7.5); txt('BAT', 0.2, 12.6, 3.6);
  ['VIN', 'GND', 'GND', 'BAT'].forEach((s, i) => txt(s, -5.4, -d / 2 + 14.05 + i * 2.54, 2.6));
  // condensador 47 µF 50 V
  box(g, 6.6, 0.8, 6.6, k.plastic(), 4.2, y, -9);
  cyl(g, 3.15, 5.4, k.metal(), 4.2, y + 0.8, -9);
  lbox(g, 3.4, 0.02, 3.8, k.metal(), k.tex(labelTex(['47', '50V'], { bg: '#d0d4d9', fg: '#222428', aspect: 0.9, size: 0.3 })), 4.8, y + 6.2, -9);
  ic(g, k, 3.2, y, -1.0, 4.9, 3.9, 10);                                  // CN3791
  for (let i = 0; i < 4; i++) smd(g, k, -2.2, y, -7.6 + i * 2.3, 1.8, 1.0, i === 2 ? 0x2a2c30 : 0x5a4a35);
  ic(g, k, 7.6, y, 1.2, 1.3, 2.9, 4, { h: 1 });
  // inductor 100, shunt R050, diodo y tántalo
  rbox(g, 6.2, 3.0, 6.2, 0.5, k.M(0x8d8a84, { roughness: 0.6 }), 2.9, y, 8.1);
  lbox(g, 4.6, 0.02, 4.6, k.metal(), k.tex(labelTex(['100'], { bg: '#8d8a84', fg: '#2c2b29', aspect: 1, size: 0.34 })), 2.9, y + 3.0, 8.1);
  box(g, 3.2, 0.6, 5.2, k.black(), -2.4, y, 7.5);
  for (const e of [-1, 1]) box(g, 3.2, 0.62, 1.3, k.tin(), -2.4, y, 7.5 + e * 3.2);
  box(g, 2.3, 2.0, 4.2, k.black(), 7.6, y, 7.9); box(g, 2.32, 2.02, 0.6, k.M(0xd8d8d8), 7.6, y, 6.4);
  rbox(g, 3.4, 1.9, 2.8, 0.12, k.M(0xd9a520, { roughness: 0.55 }), -7.2, y, 8.4);
}

// texturas de los hats (se cargan una vez)
const hatTexCache = new Map();
function hatTex(url, flipY) {
  const key = url + flipY;
  if (!hatTexCache.has(key)) {
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = flipY; t.anisotropy = 8;
    hatTexCache.set(key, t);
  }
  return hatTexCache.get(key);
}

function rows(pins) {
  const zs = [];
  for (const q of pins) if (!zs.some(z => Math.abs(z - q.z) < 0.1)) zs.push(q.z);
  return zs;
}
