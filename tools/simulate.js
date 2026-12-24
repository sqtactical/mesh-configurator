// Simula el montaje en el navegador: recorre las configuraciones de la placa abierta y todos sus pasos,
// construye los modelos 3D y comprueba que ninguno falla y que los módulos caen sobre sus pads.
// Simulates the assembly in the browser: goes through the open board's configurations and all their steps,
// builds the 3D models and checks that none fails and that the modules land on their pads.
//
// Uso, en la consola de http://localhost:8000/?board=<id> / usage, in that page's console:
//   await (await import('./tools/simulate.js')).run()
//   await (await import('./tools/simulate.js')).run({ all: false })   (sólo la configuración abierta / only the open one)
//
// No sustituye a mirar el 3D: no sabe si un modelo se parece a la pieza real.
// It does not replace looking at the 3D view: it cannot tell whether a model resembles the real part.
import * as THREE from 'three';
import { tr } from '../js/i18n.js';

const MAX_OFF = 2; // mm entre un pad de la placa y el pad más cercano del módulo
const named = net => net && !/^(\$|NET_)/.test(net); // $1N123 y NET_xxx son redes sin nombre: no dicen nada

// Las mismas configuraciones que tools/check-boards.mjs: cada versión, cambiando una opción cada vez
function configs(D) {
  const out = new Map(), put = c => out.set(JSON.stringify(c), c);
  for (const ver of Object.keys(D.VERSIONS)) {
    const base = D.normalize({ ver }); put(base);
    for (const f of D.form(base)) {
      if (f.type === 'checks') for (const it of f.items) put(D.normalize({ ...base, [it.key]: !base[it.key] }));
      else for (const [v] of f.options || []) put(D.normalize({ ...base, [f.key]: v }));
    }
  }
  return [...out.values()];
}

// Módulos colocados con mount(): distancia y señal de cada pad de la placa frente al pad del módulo que le toca
function checkMounts(g, ref, error, note) {
  g.traverse(o => {
    const mt = o.userData.mount;
    if (!mt || !mt.pins.length) return;
    const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y);
    const pads = mt.pads.map(([x, z, net]) => ({ x: x * c + z * s + o.position.x, z: -x * s + z * c + o.position.z, net }));
    let nets = 0;
    for (const q of mt.pins) {
      const near = pads.map(p => ({ ...p, d: Math.hypot(p.x - q.x, p.z - q.z) })).sort((a, b) => a.d - b.d)[0];
      if (near.d > MAX_OFF) error(tr(`${ref}: un pad de la placa (${q.net || 'sin red'}) queda a ${near.d.toFixed(1)} mm del pad más cercano del módulo`,
        `${ref}: a board pad (${q.net || 'no net'}) is ${near.d.toFixed(1)} mm away from the module's nearest pad`));
      else if (named(q.net) && near.net) {
        nets++;
        if (!q.net.includes(near.net)) error(tr(`${ref}: el pad ${near.net} del módulo cae sobre la red ${q.net} de la placa (¿girado?)`,
          `${ref}: the module's ${near.net} pad lands on the board's ${q.net} net (rotated?)`));
      }
    }
    if (!nets) note(tr(`${ref}: orientación sin comprobar (faltan las redes en la placa o en el modelo): mírala con la foto o el esquema`,
      `${ref}: orientation not checked (no nets on the board or in the model): check it against the photo or schematic`));
  });
}

export async function run({ all = true } = {}) {
  const mc = window.__mc, D = mc?.board;
  if (!D) throw new Error(tr('Abre antes una placa: ?board=<id>', 'Open a board first: ?board=<id>'));
  const start = { cfg: mc.cfg, tab: mc.tab }, list = all ? configs(D) : [start.cfg];
  const found = { errors: new Map(), notes: new Map() };
  const shown = new Set();
  let where = '', nSteps = 0;
  const put = kind => msg => { if (!found[kind].has(msg)) found[kind].set(msg, where); };
  const error = put('errors'), note = put('notes');
  const box = new THREE.Box3();

  // lo que la página escriba como error mientras se simula también cuenta
  const orig = { error: console.error, warn: console.warn };
  console.error = (...a) => { error(`console.error: ${a.map(x => x?.message || x).join(' ')}`); orig.error(...a); };
  console.warn = (...a) => { note(`console.warn: ${a.map(x => x?.message || x).join(' ')}`); orig.warn(...a); };
  try {
    for (const cfg of list) {
      where = Object.entries(cfg).map(([k, v]) => `${k}=${v}`).join(' ');
      try {
        if (mc.tab !== 'cfg') mc.setTab('cfg');
        await mc.setCfg(cfg); // placa terminada
        const used = new Set(D.partsUsed(cfg)), seen = new Set();
        for (const [i, s] of mc.steps.entries()) {
          // en 3D, cada paso una vez por versión: en las demás configuraciones, sólo los que no se han visto
          const key = JSON.stringify([cfg.ver, s.title, s.targets, s.removes, s.ghost, s.sets]);
          if (!shown.has(key)) {
            shown.add(key); nSteps++;
            if (mc.tab !== 'build') mc.setTab('build');
            mc.goStep(i);
          }
          for (const r of s.targets) {
            seen.add(r);
            if (!used.has(r)) error(tr(`el paso "${s.title}" coloca ${r}, que no está en partsUsed: no se verá`, `step "${s.title}" places ${r}, which is not in partsUsed: it will not show`));
          }
        }
        for (const r of used) if (!seen.has(r)) error(tr(`${r} está en partsUsed, pero ningún paso lo coloca`, `${r} is in partsUsed, but no step places it`));
        for (const r of used) {
          const g = mc.parts[r]; if (!g) continue;
          let meshes = 0; g.traverse(o => { if (o.isMesh) meshes++; });
          box.setFromObject(g);
          if (!meshes) note(tr(`${r}: el modelo está vacío`, `${r}: the model is empty`));
          else if (![...box.min, ...box.max].every(Number.isFinite)) error(tr(`${r}: el modelo tiene coordenadas no válidas (NaN)`, `${r}: the model has invalid coordinates (NaN)`));
          const p = { ...D.VERSIONS[cfg.ver].parts[r], ...D.partOverrides(cfg)[r] }, model = p.variant || [].concat(p.text || []).join(' ');
          checkMounts(g, model ? `${r} (${model})` : r, error, note);
        }
      } catch (x) { error(tr(`falla: ${x.message}`, `fails: ${x.message}`)); }
    }
  } finally {
    Object.assign(console, orig);
    await mc.setCfg(start.cfg); mc.setTab(start.tab);
  }
  const rows = m => [...m].map(([msg, cfg]) => ({ msg, cfg }));
  const out = { board: D.META.id, configs: list.length, steps: nSteps, errors: rows(found.errors), notes: rows(found.notes) };
  for (const e of out.errors) console.log(`✗ ${e.msg} [${e.cfg}]`);
  for (const n of out.notes) console.log(`! ${n.msg} [${n.cfg}]`);
  console.log(tr(`${D.META.name}: ${list.length} configuraciones y ${nSteps} pasos simulados, ${out.errors.length} errores, ${out.notes.length} avisos`,
    `${D.META.name}: ${list.length} configurations and ${nSteps} steps simulated, ${out.errors.length} errors, ${out.notes.length} warnings`));
  return out;
}
