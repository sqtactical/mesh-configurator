import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOARDS } from '../boards/index.js';
import { MODELS, kit, loadExternalModels } from './models.js';
import { tr } from './i18n.js';

// ---------- estado ----------
const $ = s => document.querySelector(s);
const params = Object.fromEntries(new URLSearchParams(location.search));
const BOARD = BOARDS.find(b => b.id === params.board) || BOARDS[0];
const D = await BOARD.load();
let tab = params.tab || 'cfg';
delete params.board; delete params.tab; delete params.lang; // no son opciones de la placa
for (const k of D.BOOL_KEYS) if (k in params) params[k] = params[k] === '1';
let cfg = D.normalize(params);

// cabecera y pie según la placa
document.title = `${D.META.name} · Mesh Configurator`;
$('#board-name').textContent = D.META.name;
$('#board-author').innerHTML = `${tr('Autor', 'Author')}: <a href="${BOARD.author.url}" target="_blank" rel="noopener">${BOARD.author.name}</a>`;
$('#source').innerHTML = `PCB: <a href="${D.META.source.url}" target="_blank" rel="noopener">${D.META.source.label}</a>.`;
const pick = $('#board-pick');
for (const b of BOARDS) pick.add(new Option(b.name, b.id, false, b.id === BOARD.id));
pick.onchange = () => { location.search = '?board=' + pick.value; };
pick.closest('.field').hidden = BOARDS.length < 2;
let steps = [], stepIdx = 0;
const pinsCache = {}, texCache = {};

// ---------- three ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1412);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;
const camera = new THREE.PerspectiveCamera(35, 1, 1, 3000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.minDistance = 20; controls.maxDistance = 600;
scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3a33, 0.5));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(50, 140, 70); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 400 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
scene.add(sun);
const under = new THREE.DirectionalLight(0xffffff, 0.9); under.position.set(-50, -120, -60); scene.add(under);

const boardG = new THREE.Group(); scene.add(boardG);
const partsG = new THREE.Group(); boardG.add(partsG);
const padsG = new THREE.Group(); boardG.add(padsG);
let parts = {}; let B = null; // B: { w, h, cx, cy }
const toWorld = (x, y) => [x - B.cx, -(y - B.cy)];

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
// en móvil la barra del navegador cambia el alto del contenedor sin disparar siempre 'resize'
new ResizeObserver(resize).observe(canvas.parentElement);

// ---------- piezas ----------
// Pines de una pieza: los del JSON de EasyEDA (por referencia), una lista explícita (p.pins: [[x, y]...])
// o, en placas sin datos de componentes (KiCad), los taladros y pads que caen dentro de su rectángulo.
const pinsOf = ref => {
  const V = D.VERSIONS[cfg.ver];
  const p0 = V.parts[ref];
  const geo = pinsCache[cfg.ver];
  if (!p0 || !geo) return [];
  const p = (p0.pinsFrom && V.parts[p0.pinsFrom]) || p0;
  if (p.pins) return p.pins.map(([x, y, net]) => ({ x, y, th: !p.smdPins, net, side: p.side === 'B' ? 'B' : 'T' }));
  const named = geo.pins?.[p0.pinsFrom || ref];
  if (named) return named;
  if (!geo.holes) return [];
  const [x0, y0, x1, y1] = p.pinRect || p.rect, m = 0.3;
  const inR = (x, y) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
  const side = p.side === 'B' ? 'B' : 'T';
  const holes = geo.holes.filter(h => h[2] >= 0.6 && h[2] < 1.6 && inR(h[0], h[1])).map(([x, y]) => ({ x, y, th: true }));
  if (p.thOnly) return holes;
  const pads = (geo.pads?.[side] || []).filter(q => inR(q[0], q[1]) && !holes.some(h => Math.hypot(h.x - q[0], h.y - q[1]) < 0.2))
    .map(([x, y]) => ({ x, y, th: false, side }));
  return [...holes, ...pads];
};

// p.rot: giro de la pieza sobre la placa (grados) · p.elev: altura extra sobre la cara superior
// (piezas de un hat apilado) · p.flip: la pieza cuelga hacia abajo desde esa altura.
function buildPart(ref, base, ctxExtra) {
  const p = { ...base, ...(D.partOverrides(cfg)[ref] || {}) };
  const [x0, y0, x1, y1] = p.rect;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const down = p.side === 'B' || p.flip;
  const rot = (p.rot || 0) * Math.PI / 180;
  const q90 = Math.round((p.rot || 0) / 90) % 2 !== 0;
  const w = q90 ? y1 - y0 : x1 - x0, d = q90 ? x1 - x0 : y1 - y0;
  // pines en coordenadas locales de la pieza (deshaciendo el giro)
  const c = Math.cos(rot), s = Math.sin(rot);
  const pins = pinsOf(ref).map(q => {
    const lx = q.x - cx, lz = down ? q.y - cy : -(q.y - cy);
    return { x: c * lx - s * lz, z: s * lx + c * lz, th: q.th, net: q.net };
  });
  const inner = new THREE.Group();
  const k = kit();
  MODELS[p.kind](inner, w, d, p, k, { pins, cfg, bridge: p.bridge, bridgeNet: p.bridgeNet, ...ctxExtra });
  inner.traverse(o => { if (o.isMesh) { o.userData.ref = ref; o.castShadow = true; o.receiveShadow = true; } });
  const spin = new THREE.Group(); spin.rotation.y = rot; spin.add(inner);
  const outer = new THREE.Group();
  outer.add(spin);
  const [wx, wz] = toWorld(cx, cy);
  const y = p.elev != null ? 0.8 + p.elev : down ? -0.8 : 0.8;
  outer.position.set(wx, y, wz);
  if (down) outer.rotation.x = Math.PI;
  outer.userData = { ref, label: p.label, inner, side: p.side || 'T' };
  return outer;
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Forma de la placa: el contorno real de los Gerbers (con ventanas) o, si no lo hay, un rectángulo redondeado.
function boardShape(loops) {
  if (!loops?.length) return roundedRect(B.w, B.h, 5);
  const pts = l => l.map(([x, y]) => new THREE.Vector2(x - B.cx, y - B.cy));
  const s = new THREE.Shape(pts(loops[0]));
  for (const l of loops.slice(1)) s.holes.push(new THREE.Path(pts(l)));
  return s;
}

async function loadTex(url, flipY) {
  if (texCache[url]) return texCache[url];
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = flipY;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return (texCache[url] = t);
}

let builtVer = null, boardMeshes = [];
async function buildBoard() {
  const V = D.VERSIONS[cfg.ver];
  if (!pinsCache[cfg.ver]) pinsCache[cfg.ver] = await fetch(`${V.tex}_pins.json`).then(r => r.json());
  const b = pinsCache[cfg.ver].board;
  B = { w: b.w, h: b.h, cx: b.x0 + b.w / 2, cy: b.y0 + b.h / 2 };
  if (builtVer === cfg.ver) return;
  boardMeshes.forEach(m => boardG.remove(m));
  const [top, bot] = await Promise.all([loadTex(`${V.tex}_top.png`, true), loadTex(`${V.tex}_bottom.png`, false)]);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(boardShape(pinsCache[cfg.ver].outline), { depth: 1.58, bevelEnabled: false, curveSegments: 4 }),
    new THREE.MeshStandardMaterial({ color: 0xb8a774, roughness: 0.8 }));
  body.rotation.x = -Math.PI / 2; body.position.y = -0.79;
  const mk = (tex, rx, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(B.w, B.h),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, metalness: 0.05 }));
    m.rotation.x = rx; m.position.y = y; m.receiveShadow = true; return m;
  };
  boardMeshes = [body, mk(top, -Math.PI / 2, 0.801), mk(bot, Math.PI / 2, -0.801)];
  boardMeshes.forEach(m => boardG.add(m));
  builtVer = cfg.ver;
  $('#loading').style.display = 'none';
}

function disposeParts() {
  partsG.traverse(o => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    for (const m of [].concat(o.material)) m.dispose(); // las CanvasTexture se comparten y no se liberan
  });
  partsG.clear(); parts = {};
}
function rebuildParts(flags) {
  disposeParts();
  for (const [ref, p] of Object.entries(D.VERSIONS[cfg.ver].parts)) {
    const g = buildPart(ref, p, { flags }); parts[ref] = g; partsG.add(g);
  }
}

// ---------- marcas de pads ----------
const padMat = new THREE.MeshBasicMaterial({ color: 0x3ddc97, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false });
function showPads(refs, side) {
  padsG.children.forEach(m => m.geometry.dispose());
  padsG.clear();
  const seen = new Set();
  const V = D.VERSIONS[cfg.ver];
  for (const ref of refs.filter(r => V.parts[r]?.elev == null)) for (const p of pinsOf(ref)) {
    const key = p.x + ',' + p.y; if (seen.has(key)) continue; seen.add(key);
    if (!p.th && p.side !== side) continue;
    const geo = p.th ? new THREE.RingGeometry(0.8, 1.15, 24) : new THREE.RingGeometry(0.5, 0.75, 4, 1);
    const m = new THREE.Mesh(geo, padMat);
    const [x, z] = toWorld(p.x, p.y);
    m.rotation.x = side === 'B' ? Math.PI / 2 : -Math.PI / 2;
    m.position.set(x, side === 'B' ? -0.83 : 0.83, z);
    m.renderOrder = 10;
    padsG.add(m);
  }
}

// ---------- animaciones ----------
const anims = [];
function animate(ref, type) {
  const g = parts[ref]; if (!g) return;
  anims.push({ g, type, t0: performance.now(), dur: type === 'unplug' ? 2200 : 750 });
}
let camTween = null;
function flyTo(pos, target, dur = 900) {
  camTween = { p0: camera.position.clone(), t0v: controls.target.clone(), p1: pos, t1: target, s: performance.now(), dur };
}
controls.addEventListener('start', () => { camTween = null; });
const ease = t => 1 - Math.pow(1 - t, 3);

function overview(side = 'T') {
  const s = side === 'B' ? -1 : 1;
  const v = new THREE.Vector3(-70, 130 * s, 120);
  // las placas largas necesitan alejarse más para caber enteras
  const fit = Math.hypot(B.w, B.h) / 2 / Math.sin(camera.fov * Math.PI / 360);
  flyTo(v.setLength(Math.max(v.length(), Math.min(fit, controls.maxDistance))), new THREE.Vector3(0, 0, 0));
}
function focusRefs(refs, side = 'T') {
  const V = D.VERSIONS[cfg.ver];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, ey = 0;
  const ov = D.partOverrides(cfg);
  for (const r of refs) {
    if (!V.parts[r]) continue;
    const p = { ...V.parts[r], ...(ov[r] || {}) };
    x0 = Math.min(x0, p.rect[0]); y0 = Math.min(y0, p.rect[1]); x1 = Math.max(x1, p.rect[2]); y1 = Math.max(y1, p.rect[3]);
    if (Math.abs(p.elev || 0) > Math.abs(ey)) ey = p.elev; // la altura más alejada de la placa (un hat puede ir debajo)
  }
  if (!isFinite(x0)) return overview(side);
  const [cx, cz] = toWorld((x0 + x1) / 2, (y0 + y1) / 2);
  const size = Math.max(x1 - x0, y1 - y0, 12);
  const dist = size * 2.2 + 55;
  // 'S': vista casi lateral (para ver entre la placa y un hat apilado)
  const s = side === 'B' ? -1 : side === 'S' ? 0.12 : 1;
  const t = new THREE.Vector3(cx, side === 'S' ? ey / 2 : ey, cz);
  flyTo(t.clone().add(new THREE.Vector3(-0.3, 1 * s, 0.8).normalize().multiplyScalar(dist)), t);
}

// ---------- estado de la escena ----------
function setLook(g, mode) { // 'normal' | 'hl' | 'ghost'
  g.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      m.emissive?.set(mode === 'hl' ? 0xe3b341 : 0x000000);
      m.emissiveIntensity = mode === 'hl' ? 0.3 : 0;
      m.transparent = mode === 'ghost'; m.opacity = mode === 'ghost' ? 0.25 : 1; m.depthWrite = mode !== 'ghost';
    }
    o.castShadow = mode !== 'ghost';
  });
  g.userData.mode = mode;
}

// En la pestaña Montaje se muestra el estado hasta el paso actual; fuera de ella, la placa terminada.
function applyScene(animateIn = true) {
  if (!B) return;
  const building = tab === 'build';
  const i = building ? stepIdx : steps.length;
  const cur = building ? steps[i] : null;
  const flags = Object.assign({}, ...steps.slice(0, building ? i + 1 : steps.length).map(s => s.sets || {}));
  rebuildParts(flags);
  anims.length = 0;
  const used = new Set(D.partsUsed(cfg));
  const placed = new Set(steps.slice(0, i).flatMap(s => s.targets));
  const removed = new Set(steps.slice(0, i).flatMap(s => s.removes));
  const xray = $('#xray').checked;
  for (const [ref, g] of Object.entries(parts)) {
    g.visible = false;
    if (!used.has(ref) || removed.has(ref)) continue;
    if (cur?.removes.includes(ref)) { g.visible = true; setLook(g, 'ghost'); continue; }
    if (cur?.targets.includes(ref)) {
      g.visible = true; setLook(g, 'hl');
      if (cur.anim) animate(ref, cur.anim);
      else if (animateIn && !cur.noDrop) animate(ref, 'drop');
      continue;
    }
    if (cur?.ghost.includes(ref)) { g.visible = true; setLook(g, 'ghost'); continue; }
    if (placed.has(ref)) g.visible = !xray;
  }
  if (!cur) { padsG.clear(); return; }
  const refs = [...cur.targets, ...cur.removes];
  showPads(refs.filter(r => !cur.removes.includes(r)), cur.side);
  if (refs.length) focusRefs(refs, cur.side); else overview(cur.side);
}

// ---------- hover ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const vis = []; partsG.traverseVisible(o => { if (o.isMesh) vis.push(o); });
  const hit = ray.intersectObjects(vis, false)[0];
  const tip = $('#tip');
  if (hit) {
    tip.textContent = D.VERSIONS[cfg.ver].parts[hit.object.userData.ref].label;
    tip.style.display = 'block'; tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 10) + 'px';
  } else tip.style.display = 'none';
});

// ---------- bucle ----------
renderer.setAnimationLoop(now => {
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i], t = Math.min(1, (now - a.t0) / a.dur);
    const inner = a.g.userData.inner;
    if (a.type === 'unplug') inner.position.y = 14 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 2;
    else inner.position.y = 30 * (1 - ease(t));
    if (t >= 1) { inner.position.y = 0; anims.splice(i, 1); }
  }
  if (camTween) {
    const t = Math.min(1, (now - camTween.s) / camTween.dur), k = ease(t);
    camera.position.lerpVectors(camTween.p0, camTween.p1, k);
    controls.target.lerpVectors(camTween.t0v, camTween.t1, k);
    if (t >= 1) camTween = null;
  }
  const pulse = 0.55 + 0.45 * Math.sin(now / 250);
  padMat.opacity = pulse;
  for (const g of Object.values(parts)) if (g.userData.mode === 'hl') g.traverse(o => {
    if (o.isMesh) for (const m of [].concat(o.material)) m.emissiveIntensity = 0.1 + 0.25 * pulse;
  });
  controls.update();
  renderer.render(scene, camera);
});

// ---------- UI: configurar ----------
function seg(el, opts, val, on) {
  el.innerHTML = '';
  for (const [k, label] of opts) {
    const b = document.createElement('button');
    b.textContent = label; b.className = k === val ? 'on' : '';
    b.onclick = () => on(k); el.appendChild(b);
  }
}
function cards(el, opts, val, on) {
  el.innerHTML = '';
  for (const [k, o] of opts) {
    const b = document.createElement('button');
    b.className = 'card' + (k === val ? ' on' : '');
    b.innerHTML = `<b>${o.name}</b><span>${o.desc || ''}</span>`;
    b.onclick = () => on(k); el.appendChild(b);
  }
}
function set(patch) {
  const prevVer = cfg.ver;
  cfg = D.normalize({ ...cfg, ...patch });
  update(prevVer !== cfg.ver);
}

// El formulario lo describe la placa (D.form) y aquí sólo se dibuja.
function renderCfg() {
  const root = $('#form');
  root.innerHTML = '';
  for (const f of D.form(cfg)) {
    if (f.hidden) continue;
    const div = document.createElement('div');
    div.className = 'field' + (f.type === 'checks' ? ' checks' : '');
    if (f.type === 'checks') {
      for (const it of f.items) {
        const l = document.createElement('label'), c = document.createElement('input');
        c.type = 'checkbox'; c.checked = !!cfg[it.key]; c.onchange = () => set({ [it.key]: c.checked });
        l.append(c, ' ' + it.label); div.appendChild(l);
      }
    } else {
      const lab = document.createElement('label'); lab.textContent = f.label;
      const box = document.createElement('div'); box.className = f.type === 'cards' ? 'cards' : 'seg';
      (f.type === 'cards' ? cards : seg)(box, f.options, cfg[f.key], k => set({ [f.key]: k }));
      div.append(lab, box);
      if (f.hint) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = f.hint; div.appendChild(p); }
    }
    root.appendChild(div);
  }
}

// ---------- UI: BOM ----------
let bom = [];
function renderBOM() {
  bom = D.buildBOM(cfg);
  let html = `<table><tr><th>Ref</th><th>${tr('Componente', 'Part')}</th><th>${tr('Ud.', 'Qty')}</th><th></th></tr>`;
  let g = '';
  for (const r of bom) {
    if (r.group !== g) { g = r.group; html += `<tr class="grp"><td colspan="4">${g}</td></tr>`; }
    html += `<tr data-ref="${r.parts?.join() || r.ref}"><td>${r.ref}</td><td>${r.name}<span class="n">${r.note}</span></td><td class="q">${r.qty}</td>
      <td>${r.link ? `<a href="${r.link}" target="_blank" rel="noopener" title="${tr('Comprar', 'Buy')}">🛒</a>` : ''}</td></tr>`;
  }
  $('#bom').innerHTML = html + '</table>';
  $('#bom').querySelectorAll('tr[data-ref]').forEach(tr => tr.onclick = e => {
    if (e.target.closest('a')) return;
    const refs = tr.dataset.ref.split(/[,/]\s*/).filter(r => parts[r]?.visible);
    if (!refs.length) return;
    refs.forEach(r => setLook(parts[r], 'hl'));
    const side = D.VERSIONS[cfg.ver].parts[refs[0]].side || 'T';
    focusRefs(refs, side);
    setTimeout(() => refs.forEach(r => parts[r] && setLook(parts[r], 'normal')), 2500);
  });
}
const bomText = () => bom.map(r => `${r.qty}× ${r.name} [${r.ref}]${r.link ? ' — ' + r.link : ''}`).join('\n');
$('#copybom').onclick = () => navigator.clipboard.writeText(bomText());
$('#csv').onclick = () => {
  const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const csv = [tr('Grupo,Ref,Componente,Cantidad,Enlace,Notas', 'Group,Ref,Part,Quantity,Link,Notes'), ...bom.map(r => [r.group, r.ref, r.name, r.qty, r.link, r.note].map(q).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `${D.META.id}-${cfg.ver}-bom.csv`; a.click();
};

// ---------- UI: montaje ----------
// El progreso se guarda por placa y configuración (números de paso, para que no dependa del idioma)
const progKey = () => 'mc:' + D.META.id + ':' + Object.keys(cfg).sort().map(k => cfg[k]).join('|') + ':n';
const getDone = () => new Set(JSON.parse(localStorage.getItem(progKey()) || '[]'));
const saveDone = s => localStorage.setItem(progKey(), JSON.stringify([...s]));

function renderStep() {
  const s = steps[stepIdx], done = getDone();
  $('#step').innerHTML = `<div class="num">${tr(`Paso ${stepIdx + 1} de ${steps.length}`, `Step ${stepIdx + 1} of ${steps.length}`)}${s.side === 'B' ? tr(' · cara inferior', ' · bottom side') : ''}</div>
    <h2>${s.title}</h2><p>${s.text}</p>
    ${s.warn.map(w => `<div class="warn">${w}</div>`).join('')}
    ${s.tips.map(t => `<div class="tipbox">${t}</div>`).join('')}
    ${s.anim === 'unplug' ? `<button id="replay">${tr('▶ Repetir animación', '▶ Replay animation')}</button>` : ''}
    ${s.photo && D.PHOTOS?.[s.photo] ? `<img src="${D.PHOTOS[s.photo]}" alt="" loading="lazy" onerror="this.remove()">` : ''}`;
  $('#replay')?.addEventListener('click', () => s.targets.forEach(r => animate(r, 'unplug')));
  $('#prev').disabled = stepIdx === 0;
  $('#next').textContent = stepIdx === steps.length - 1 ? tr('✓ Terminar', '✓ Finish') : tr('Siguiente →', 'Next →');
  $('#bar').style.width = (100 * done.size / steps.length) + '%';
  $('#steplist').innerHTML = steps.map((st, i) => `<li data-i="${i}" class="${i === stepIdx ? 'cur' : ''} ${done.has(i) ? 'ok' : ''}"><span class="i">${done.has(i) ? '✓' : i + 1}</span>${st.title}</li>`).join('');
  $('#steplist').querySelectorAll('li').forEach(li => li.onclick = () => goStep(+li.dataset.i));
}
function goStep(i) { stepIdx = Math.max(0, Math.min(steps.length - 1, i)); renderStep(); applyScene(); }
$('#prev').onclick = () => goStep(stepIdx - 1);
$('#next').onclick = () => {
  const d = getDone(); d.add(stepIdx); saveDone(d);
  if (stepIdx < steps.length - 1) goStep(stepIdx + 1); else { renderStep(); overview(); }
};
$('#reset').onclick = () => { localStorage.removeItem(progKey()); goStep(0); };
addEventListener('keydown', e => {
  if (tab !== 'build' || e.target.matches('input, textarea')) return;
  if (e.key === 'ArrowRight') $('#next').click();
  if (e.key === 'ArrowLeft') goStep(stepIdx - 1);
});

// ---------- pestañas / vista ----------
function setTab(t) {
  tab = t;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('on', s.id === 'tab-' + t));
  if (t === 'build') renderStep();
  applyScene();
  if (t !== 'build') overview();
  syncURL();
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => setTab(b.dataset.go));
$('#flip').onclick = () => {
  camTween = null;
  const p = camera.position.clone(), t = controls.target.clone();
  flyTo(new THREE.Vector3(p.x, -p.y, p.z), t);
};
$('#home').onclick = () => overview(camera.position.y < 0 ? 'B' : 'T');
$('#xray').onchange = () => applyScene(false);

function syncURL() {
  const c = { ...cfg };
  for (const k of D.BOOL_KEYS) c[k] = +!!c[k];
  const q = new URLSearchParams({ board: D.META.id, ...c, tab });
  history.replaceState(null, '', '?' + q);
}
$('#share').onclick = async () => {
  syncURL();
  await navigator.clipboard.writeText(location.href);
  const label = $('#share').textContent;
  $('#share').textContent = tr('✓ Enlace copiado', '✓ Link copied');
  setTimeout(() => ($('#share').textContent = label), 1800);
};

async function update(verChanged) {
  steps = D.buildSteps(cfg);
  stepIdx = Math.min(stepIdx, steps.length - 1);
  renderCfg(); renderBOM();
  if (tab === 'build') renderStep();
  await buildBoard();
  applyScene(false);
  if (verChanged) overview();
  syncURL();
}

// acceso para depuración desde la consola y para tools/simulate.js
window.__mc = {
  get parts() { return parts; }, get steps() { return steps; }, get cfg() { return cfg; }, get tab() { return tab; },
  camera, controls, scene, board: D, setTab, goStep,
  setCfg(c) { cfg = D.normalize(c); return update(true); },
};

resize();
camera.position.set(-70, 130, 120);
loadExternalModels().then(() => update(true)).then(() => setTab(tab)).catch(err => {
  $('#loading').textContent = tr('Error cargando la placa: ', 'Error loading the board: ') + err.message;
  console.error(err);
});
