// PLANTILLA DE PLACA · cópiala a boards/<tu-id>/board.js y sustituye todo lo marcado con TODO.
// Guía completa: CONTRIBUTING.md y boards/README.md. Ejemplos reales: boards/micro (sencilla),
// boards/compact (varias versiones y hat) y boards/scout (la más completa).
//
// Coordenadas: mm en el sistema de tus Gerbers. Saca los rectángulos de boards/<id>/assets/<ver>_pins.json
// (que genera tools/build-assets.js) o del Pick & Place. Comprueba tu placa con:
//   node tools/check-boards.mjs <tu-id>
import { RADIOS, BANDS, DIVIDERS, BUY, SAFETY, proMicroSteps, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'miplaca', // TODO: el mismo id que en boards/index.js (minúsculas y números)
  name: 'Mi Placa', // TODO
  source: { label: 'usuario/repositorio', url: 'https://github.com/usuario/repositorio' }, // TODO: dónde están los Gerbers
};

// Opciones sí/no de la configuración (viajan como 0/1 en la URL)
export const BOOL_KEYS = ['socket'];

// Fotos opcionales para los pasos (clave → URL). Los pasos las usan con `photo: 'clave'`.
export const PHOTOS = {};

// ---- piezas (huellas) ----
// kind: modelo 3D de js/models.js (promicro, radio, resistor, button, cap, boost, mppt, bme, gps, oled, sjumper…)
// rect: [x0, y0, x1, y1] centrado sobre los pines de la huella · side: 'B' si va por la cara de abajo
// rot: giro en grados · pinsFrom: toma los pines de otra pieza · label: lo que se ve al pasar el ratón
const PM = [0, 0, 33.6, 18]; // TODO: rectángulo del Pro Micro
const PARTS = {
  U1: { kind: 'radio', rect: [0, 25, 24, 41], h: 3.2, pcb: 0x1d5e3c, label: 'U1 · Radio' }, // TODO
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: 'Pines macho del Pro Micro' },
  U5_SPACER: { kind: 'spacer', rect: PM, pinsFrom: 'U5', label: 'Separador de plástico de los pines' },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U5', label: 'Tiras hembra (zócalo)' },
  U5: { kind: 'promicro', rect: PM, label: 'U5 · nRF52840 Pro Micro' },
  R1: { kind: 'resistor', rect: [36, 2, 39.2, 3.6], label: 'R1 · divisor batería' }, // TODO
  R2: { kind: 'resistor', rect: [36, 6, 39.2, 7.6], label: 'R2 · divisor batería' }, // TODO
};

// ---- versiones de la PCB ----
// tex: prefijo de las texturas y pines generados con tools/build-assets.js
// (<tex>_top.png, <tex>_bottom.png, <tex>_pins.json)
export const VERSIONS = {
  v10: { name: 'V1.0', note: 'V1.0: primera versión.', tex: 'boards/miplaca/assets/v10', parts: PARTS, radios: ['e22p', 'e22'] }, // TODO
};

export const DEFAULTS = { ver: 'v10', radio: 'e22p', band: 'b', div: 'r680k', socket: false };

// Rellena valores por defecto y corrige combinaciones imposibles
export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = VERSIONS[cfg.ver].radios[0];
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  return cfg;
}

// Campos del formulario. type: 'seg' (botones), 'cards' (tarjetas con descripción) o 'checks'
export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: 'Versión de PCB', type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: 'Banda E22/E22P', type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]), hidden: !RADIOS[cfg.radio].bands },
    { key: 'div', label: 'Divisor de batería', type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [{ key: 'socket', label: 'Pro Micro desmontable (zócalo)' }] },
  ];
}

// Cambios en las piezas según la configuración (texto serigrafiado, puentes de soldadura…)
export function partOverrides(cfg) {
  const d = DIVIDERS[cfg.div];
  return { R1: { text: d.c1 }, R2: { text: d.c2 }, U1: { text: RADIOS[cfg.radio].mark(cfg.band) } };
}

// Lista de materiales: filas { group, ref, name, qty, link, note }
export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const rows = [
    { group: 'Base', ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: BUY.promicro, note: '' },
    { group: 'Base', ref: 'U5', name: 'Tira de pines macho 2,54 mm', qty: 2, link: null, note: 'Suelen venir con el Pro Micro.' },
  ];
  if (cfg.socket) rows.push({ group: 'Base', ref: 'U5', name: 'Tira de pines hembra 2,54 mm', qty: 2, link: null, note: 'Zócalo desmontable.' });
  rows.push(...dividerRows(d),
    { group: 'Radio', ref: 'U1', name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: 'Radio', ref: '—', name: 'Antena + pigtail', qty: 1, link: null, note: 'Imprescindible antes de encender.' });
  return rows;
}

// Pasos de montaje, de lo más bajo a lo más alto.
// { title, text, targets (se colocan), ghost (guía transparente), removes, side: 'T' | 'B' | 'S', warn, tips, photo }
export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: 'Antes de empezar', text: 'TODO: orden general del montaje.', warn: [SAFETY] });
  add({ title: 'Resistencias del divisor', targets: ['R1', 'R2'], text: `Suelda ${d.r1} en R1 y ${d.r2} en R2.` });
  add(radioStep(r, 'U1'));
  S.push(...proMicroSteps(cfg, { side: 'T', rows: '2 × 13', boardName: META.name, usb: 'hacia el borde' })
    .map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));
  add({ title: 'Verificación final', text: 'Conecta la antena, enciende y comprueba que el firmware arranca.', warn: [SAFETY] });
  return S;
}

// Referencias de las piezas que se montan con esta configuración
export function partsUsed(cfg) {
  const p = ['U1', 'U5', 'U5_PINS', 'U5_SPACER', 'R1', 'R2'];
  if (cfg.socket) p.push('U5_SOCKET');
  return p;
}
