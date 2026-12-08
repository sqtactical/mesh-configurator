// PLANTILLA DE PLACA · cópiala a boards/<tu-id>/board.js y sustituye todo lo marcado con TODO.
// (English version of this template: board.en.js)
// Guía completa: CONTRIBUTING.md y boards/README.md. Ejemplos reales: boards/micro (sencilla),
// boards/compact (varias versiones y hat) y boards/scout (la más completa).
//
// Coordenadas: mm en el sistema de tus Gerbers. Saca los rectángulos de boards/<id>/assets/<ver>_pins.json
// (que genera tools/build-assets.js) o del Pick & Place. Comprueba tu placa con:
//   node tools/check-boards.mjs <tu-id>
//
// Idiomas: cada texto que ve el usuario va como tr('español', 'English'). Si no sabes inglés,
// deja sólo el español (tr('Suelda R1')): se mostrará tal cual y el checker avisará de que falta.
// T y G (boards/common.js) traen textos ya traducidos que se repiten entre placas.
import { tr, RADIOS, BANDS, DIVIDERS, BUY, SAFETY, G, T, proMicroSteps, radioStep, dividerRows } from '../common.js';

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
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rect: PM, pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect: PM, label: 'U5 · nRF52840 Pro Micro' },
  R1: { kind: 'resistor', rect: [36, 2, 39.2, 3.6], label: `R1 · ${T.dividerLabel}` }, // TODO
  R2: { kind: 'resistor', rect: [36, 6, 39.2, 7.6], label: `R2 · ${T.dividerLabel}` }, // TODO
};

// ---- versiones de la PCB ----
// tex: prefijo de las texturas y pines generados con tools/build-assets.js
// (<tex>_top.png, <tex>_bottom.png, <tex>_pins.json)
export const VERSIONS = {
  v10: { name: 'V1.0', note: tr('V1.0: primera versión.', 'V1.0: first version.'), tex: 'boards/miplaca/assets/v10', parts: PARTS, radios: ['e22p', 'e22'] }, // TODO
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
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: T.bandField, type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]), hidden: !RADIOS[cfg.radio].bands },
    { key: 'div', label: T.dividerField, type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [{ key: 'socket', label: T.socketOpt }] },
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
    { group: G.base, ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: BUY.promicro, note: '' },
    { group: G.base, ref: 'U5', name: tr('Tira de pines macho 2,54 mm', '2.54 mm male header strip'), qty: 2, link: null, note: T.comesWithPM },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U5', name: tr('Tira de pines hembra 2,54 mm', '2.54 mm female header strip'), qty: 2, link: null,
    note: tr('Zócalo desmontable.', 'Removable socket.') });
  rows.push(...dividerRows(d),
    { group: G.radio, ref: 'U1', name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: T.ant, qty: 1, link: null, note: T.essential });
  return rows;
}

// Pasos de montaje, de lo más bajo a lo más alto.
// { title, text, targets (se colocan), ghost (guía transparente), removes, side: 'T' | 'B' | 'S', warn, tips, photo }
export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('TODO: orden general del montaje.', 'TODO: overall assembly order.'), warn: [SAFETY] });
  add({ title: T.dividerStep, targets: ['R1', 'R2'], text: tr(`Suelda ${d.r1} en R1 y ${d.r2} en R2.`, `Solder ${d.r1} on R1 and ${d.r2} on R2.`) });
  add(radioStep(r, 'U1'));
  S.push(...proMicroSteps(cfg, { side: 'T', rows: '2 × 13', boardName: META.name, usb: T.usbEdge })
    .map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));
  add({ title: T.finalCheck, text: tr('Conecta la antena, enciende y comprueba que el firmware arranca.', 'Connect the antenna, power on and check that the firmware boots.'), warn: [SAFETY] });
  return S;
}

// Referencias de las piezas que se montan con esta configuración
export function partsUsed(cfg) {
  const p = ['U1', 'U5', 'U5_PINS', 'U5_SPACER', 'R1', 'R2'];
  if (cfg.socket) p.push('U5_SOCKET');
  return p;
}
