// Placa: Albatastic Compact (https://github.com/sqtactical/Albatastic_Node)
// Coordenadas en mm en el sistema de cada Gerber (V1.2 es KiCad; V1.3.1 y V2.2.1 son EasyEDA).
// El Pro Micro va por la cara de ABAJO: el E22 ocupa la de arriba y tapa sus agujeros.
import { AE, RADIOS, BANDS, REGULATORS, DIVIDERS, BUY, SAFETY, proMicroSteps, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'compact',
  name: 'Albatastic Compact',
  source: { label: 'sqtactical/Albatastic_Node', url: 'https://github.com/sqtactical/Albatastic_Node' },
};
export const BOOL_KEYS = ['socket', 'reset', 'tant'];
const RAW = f => `https://raw.githubusercontent.com/sqtactical/Albatastic_Node/main/imagenes/${f}`;
export const PHOTOS = { pins: RAW('Montaje_1.jpg'), promicro: RAW('Montaje_2.jpg'), socket: RAW('Montaje_3.jpg') };

// ---- Hat solar v1.0 (coordenadas KiCad, iguales a las de la V1.2) ----
const HAT_H = 20; // separadores de latón M3 (el 3300 µF tumbado bajo el hat pasa por encima del E22)
function hatParts(dx = 0, dy = 0) {
  const R = ([a, b, c, d]) => [a + dx, b + dy, c + dx, d + dy];
  const P = l => l.map(([x, y, n]) => [x + dx, y + dy, n]);
  const full = R([118.93, -117.05, 171.65, -87.5]);
  return {
    HAT_STANDOFFS: { kind: 'standoffs', rect: full, h: HAT_H, hatOn: true, label: 'Separadores M3 (5V, B+, GND, GND)',
      pins: P([[122.2, -90.44], [168.36, -90.44], [122.72, -114.68], [167.92, -114.68]]) },
    HAT_PCB: { kind: 'hatpcb', rect: full, elev: HAT_H, texTop: 'boards/compact/assets/hat_top.png', texBottom: 'boards/compact/assets/hat_bottom.png', label: 'Hat solar v1.0' },
    HAT_C100N: { kind: 'mlcc', rect: R([132.65, -91.6, 134.35, -88.4]), rot: 90, elev: HAT_H + 1.6, label: 'Hat · 100 nF' },
    HAT_SD05: { kind: 'mppt', variant: 'sd30', title: 'SD05CRMA', rect: R([123.4, -112.3, 168.3, -92.6]), lift: 0, elev: HAT_H + 1.6, smdPins: true,
      pins: P([[125.5, -100], [125.5, -104.5], [166.5, -99.5], [166.5, -104]]), label: 'Hat · MPPT SD05CRMA' },
    HAT_CN3791: { kind: 'mppt', variant: 'cn3791', title: 'CN3791 MPPT', rect: R([123.4, -112.3, 168.3, -92.6]), lift: 2.5, elev: HAT_H + 1.6,
      pins: P([[138, -110.73], [140.54, -110.73], [143.08, -110.73], [145.62, -110.73]]), label: 'Hat · MPPT CN3791' },
    HAT_C470: { kind: 'ecapSmd', rect: R([125.0, -97.4, 132.0, -90.2]), flip: true, elev: HAT_H, plus: 1, h: 7.7, label: 'Hat · 470 µF (debajo)' },
    HAT_C3300: { kind: 'ecapLying', rect: R([132.3, -114.0, 145.3, -91.0]), flip: true, elev: HAT_H,
      pins: P([[136.5, -92], [141.5, -92]]), label: 'Hat · 3300 µF (debajo, tumbado)' },
    HAT_BOOST: { kind: 'boost', variant: 'hw085', title: 'BOOST 5V', rect: R([149.24, -110.28, 163.73, -88.06]), flip: true, elev: HAT_H,
      pins: P([[151.12, -90], [162, -90], [151.13, -108.36], [161.98, -108.35]]), label: 'Hat · Boost 5 V (debajo)' },
  };
}

// ---- piezas por versión ----
const row = (x0, y, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [+(x0 + i * pitch).toFixed(2), y]);
const pmStack = (rect, extra = {}) => ({
  U5_PINS: { kind: 'maleHeaders', rect, side: 'B', pinsFrom: 'U5', label: 'Pines macho del Pro Micro' },
  U5_SPACER: { kind: 'spacer', rect, side: 'B', pinsFrom: 'U5', label: 'Separador de plástico de los pines' },
  U5_SOCKET: { kind: 'femaleHeaders', rect, side: 'B', pinsFrom: 'U5', label: 'Tiras hembra (zócalo)' },
  U5: { kind: 'promicro', rect, side: 'B', rot: 180, label: 'U5 · nRF52840 Pro Micro (cara de abajo)', ...extra },
});
const E22 = (rect, label = 'U1 · E22 / E22P') => ({ kind: 'radio', rect, h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label });
const RA62 = (rect, label = 'U4 · HT-RA62') => ({ kind: 'radio', rect, h: 2.6, pcb: 0x1d1f22, shield: [0.06, 0.06, 0.94, 0.8], ipex: [6.5, 6.3], label });

const PARTS_V131 = {
  U1: E22([7.28, 3.31, 45.87, 27.6]),
  U4: RA62([27.35, 5.49, 44.55, 21.65]),
  ...pmStack([10.25, 6.62, 43.85, 24.62]),
  C1: { kind: 'cap', rect: [2.72, 12.84, 5.92, 14.84], label: 'C1 · tántalo 100 µF' },
  R1: { kind: 'resistor', rect: [48.22, 19.86, 49.82, 23.06], rot: 90, label: 'R1 · divisor batería (1004)' },
  R2: { kind: 'resistor', rect: [50.89, 19.86, 52.49, 23.06], rot: 90, label: 'R2 · divisor batería (6803)' },
  SW1: { kind: 'button', rect: [39.28, 25.6, 43.28, 28.5], side: 'B', label: 'SW1 · Reset' },
  SWE22P1: { kind: 'sjumper', rect: [10.6, 2.1, 14.55, 3.5], side: 'B', label: 'Selector E22 / E22P' },
  JP2: { kind: 'sjumper', rect: [49.4, 8.0, 50.7, 10.5], label: 'JP2 · BAT− a GND' },
  JP1: { kind: 'sjumper', rect: [46.1, 25.5, 47.4, 27.9], side: 'B', label: 'JP1 · Pro Micro a 5 V' },
  JPBAT: { kind: 'sjumper', rect: [46.0, 21.8, 48.5, 23.2], side: 'B', pinsFrom: 'BAT', label: 'Jumper BAT (todo a batería)' },
  ...hatParts(-118.24, 117.73),
};

export const VERSIONS = {
  v12: {
    name: 'V1.2 (THT, estable)',
    note: 'V1.2: testeada con éxito. La recomendada para nodos fijos. Pro Micro con pines (THT) por la cara de abajo.',
    tex: 'boards/compact/assets/v12',
    rows: '13 + 8',
    parts: {
      U1: E22([126.46, -114.61, 164.86, -90.7]),
      U4: RA62([146.0, -112.5, 163.0, -95.5]),
      ...pmStack([128.46, -111.1, 162.06, -93.12], {
        pins: [...row(130.02, -94.5, 13), ...[140.16, 142.7, 145.24, 147.8, 150.34, 152.88, 155.39, 157.93].map(x => [x, -109.72])] }),
      R1: { kind: 'resistor', rect: [166.44, -99.5, 168.04, -96.3], rot: 90, label: 'R2 (serigrafía) · divisor 1004' },
      R2: { kind: 'resistor', rect: [168.85, -99.5, 170.45, -96.3], rot: 90, label: 'R1 (serigrafía) · divisor 6803' },
      SW1: { kind: 'button', rect: [151.0, -92.95, 155.0, -90.05], side: 'B', label: 'RST · Reset' },
      SWE22P1: { kind: 'sjumper', rect: [142.9, -103.1, 145.6, -101.7], side: 'B', smdPins: true,
        pins: [[143.25, -102.4], [144.2, -102.4], [145.15, -102.4]], label: 'Selector E22 / E22P' },
      ...hatParts(),
    },
    radios: ['e22p', 'e22', 'ra62'],
  },
  v131: {
    name: 'V1.3.1 (THT)',
    note: 'V1.3.1: plano de GND, bus I2C, jumper BAT− y jumper 5 V. Corrige el ruteado del RA62. Sin testear todavía.',
    tex: 'boards/compact/assets/v131',
    rows: '2 × 13',
    parts: PARTS_V131,
    radios: ['e22p', 'e22', 'ra62'],
  },
  v221: {
    name: 'V2.2.1 (Pro Micro SMD)',
    note: 'V2.2.1: Pro Micro sin pines (SMD) por abajo, con ventana para el selector de carga. Admite E80, E28 y HW-085. Sin testear.',
    tex: 'boards/compact/assets/v221',
    smdPM: true,
    parts: {
      U1: E22([7.28, 3.31, 45.87, 27.6]),
      U2: { kind: 'radio', rect: [25.0, 6.86, 44.9, 22.86], h: 2.8, pcb: 0x1d5e3c, shield: [0.3, 0.06, 0.97, 0.94], ipex: [-7.5, 0], label: 'U2 · E28-2G4M27SX' },
      U3: { kind: 'radio', rect: [30.23, 1.86, 46.23, 27.86], h: 3.2, pcb: 0x1d5e3c, shield: [0.1, 0.05, 0.91, 0.95], label: 'U3 · E80' },
      U4: RA62([9.42, 8.2, 26.48, 24.39]),
      U5: { kind: 'promicro', rect: [19.78, 6.62, 53.38, 24.62], side: 'B', rot: 180, smd: true, label: 'U5 · nRF52840 Pro Micro (SMD, cara de abajo)' },
      U8: { kind: 'boost', variant: 'hw085', title: 'MT3608', rect: [8.03, 6.13, 19.14, 27.78], side: 'B', lift: 0, label: 'U8 · HW-085 (sólo E22/E22P)' },
      C1: PARTS_V131.C1, R1: PARTS_V131.R1, R2: PARTS_V131.R2, SW1: PARTS_V131.SW1,
      SWE22P1: PARTS_V131.SWE22P1, JP2: PARTS_V131.JP2, JP1: PARTS_V131.JP1,
      ...hatParts(-118.24, 117.73),
    },
    radios: ['e22p', 'e22', 'e80', 'e28', 'ra62'],
  },
};

const REF = { e22p: 'U1', e22: 'U1', ra62: 'U4', e80: 'U3', e28: 'U2' };

export const POWER = {
  bat: { name: 'Sólo batería', desc: 'Batería directa (o 5 V regulados) al pad 5V. Nodo portátil.' },
  hat: { name: 'Solar con hat', desc: 'Hat solar v1.0 con separadores de latón, MPPT, condensadores y boost a 5 V.' },
};
export const HAT_POS = {
  top: { name: 'Encima', desc: 'Hat sobre la cara del E22.' },
  bottom: { name: 'Debajo', desc: 'Hat bajo la cara del Pro Micro.' },
};
// hat debajo: la misma pila desplazada bajo la cara de abajo (el hat no se gira, sólo baja)
const HAT_TOP_PARTS = ['HAT_C100N', 'HAT_SD05', 'HAT_CN3791'];
const HAT_LOW_PARTS = ['HAT_PCB', 'HAT_C470', 'HAT_C3300', 'HAT_BOOST'];
function hatPosOverrides(cfg) {
  if (cfg.power !== 'hat' || cfg.hatPos !== 'bottom') return {};
  const o = { HAT_STANDOFFS: { side: 'B' } };
  for (const r of HAT_TOP_PARTS) o[r] = { elev: -(HAT_H + 1.6) };
  for (const r of HAT_LOW_PARTS) o[r] = { elev: -(HAT_H + 3.2) };
  return o;
}
export const MPPTS = {
  sd05: { name: 'SD05CRMA', parts: ['HAT_SD05'], link: null, desc: 'MPPT de montaje superficial sobre el hat.' },
  cn3791: { name: 'CN3791', parts: ['HAT_CN3791'], link: AE('1005008286456080'), desc: 'Módulo CN3791 con pines.' },
};

export const DEFAULTS = { ver: 'v12', radio: 'e22p', band: 'b', reg: 'direct', power: 'bat', hatPos: 'top', mppt: 'sd05', div: 'r680k', socket: false, reset: true, tant: true };

export function regulatorsFor(cfg) {
  const p = RADIOS[cfg.radio].power;
  if (p === '5V') return VERSIONS[cfg.ver].parts.U8 ? ['hw085', 'direct'] : ['direct'];
  if (p === 'E28') return ['qrp'];
  return ['none'];
}

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = VERSIONS[cfg.ver].radios[0];
  const regs = regulatorsFor(cfg);
  if (!regs.includes(cfg.reg)) cfg.reg = regs[0];
  if (!POWER[cfg.power]) cfg.power = 'bat';
  if (!MPPTS[cfg.mppt]) cfg.mppt = 'sd05';
  if (!HAT_POS[cfg.hatPos]) cfg.hatPos = 'top';
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  if (VERSIONS[cfg.ver].smdPM) cfg.socket = false;
  return cfg;
}

const hasC1 = cfg => !!VERSIONS[cfg.ver].parts.C1 && RADIOS[cfg.radio].power === '5V' && cfg.tant;

export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: 'Versión de PCB', type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: 'Banda E22/E22P (selector)', type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]), hidden: !RADIOS[cfg.radio].bands },
    { key: 'reg', label: 'Alimentación de la radio', type: 'cards', options: regulatorsFor(cfg).map(k => [k, REGULATORS[k]]), hidden: regulatorsFor(cfg).length < 2 },
    { key: 'power', label: 'Energía', type: 'cards', options: Object.entries(POWER) },
    { key: 'hatPos', label: 'Posición del hat', type: 'seg', options: Object.entries(HAT_POS).map(([k, h]) => [k, h.name]), hidden: cfg.power !== 'hat' },
    { key: 'mppt', label: 'MPPT del hat', type: 'cards', options: Object.entries(MPPTS), hidden: cfg.power !== 'hat' },
    { key: 'div', label: 'Divisor de batería', type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      ...(V.smdPM ? [] : [{ key: 'socket', label: 'Pro Micro desmontable (zócalo)' }]),
      { key: 'reset', label: 'Botón de reset' },
      ...(V.parts.C1 && RADIOS[cfg.radio].power === '5V' ? [{ key: 'tant', label: 'Condensador de tántalo 100 µF' }] : []),
    ] },
  ];
}

export function partOverrides(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const v12 = cfg.ver === 'v12';
  return {
    ...hatPosOverrides(cfg),
    R1: { text: d.c1 }, R2: { text: d.c2 },
    [REF[cfg.radio]]: { text: r.mark(cfg.band) },
    // V1.2 (sin nets): 433 a la derecha, 868 a la izquierda según la serigrafía
    SWE22P1: v12 ? { bridge: cfg.band === 'a' ? 'down' : 'up' } : { bridgeNet: BANDS[cfg.band].net },
  };
}

export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div], V = VERSIONS[cfg.ver];
  const rows = [{ group: 'Base', ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: BUY.promicro, note: 'OJO: la versión de PCB roja da bastantes problemas.' }];
  if (!V.smdPM) rows.push({ group: 'Base', ref: 'U5', name: `Tiras de pines macho 2,54 mm (${V.rows})`, qty: 2, link: null, note: 'Suelen venir con el Pro Micro.' });
  if (cfg.socket) rows.push({ group: 'Base', ref: 'U5', name: 'Tiras de pines hembra 2,54 mm (zócalo)', qty: 2, link: null, note: 'Opcional: Pro Micro desmontable.' });
  rows.push(...dividerRows(d));
  if (cfg.reset) rows.push({ group: 'Base', ref: 'SW1', name: 'Pulsador SMD de reset', qty: 1, link: BUY.button, note: 'Opcional.' });
  rows.push({ group: 'Radio', ref: REF[cfg.radio], name: r.name + (r.bands ? ` (${BANDS[cfg.band].name})` : ''), qty: 1, link: r.link, note: r.desc });
  rows.push({ group: 'Radio', ref: '—', name: `Antena ${cfg.radio === 'e28' ? '2.4 GHz' : 'de la banda de tu radio'} + pigtail`, qty: 1, link: cfg.radio === 'e28' ? BUY.ant24 : null, note: 'Imprescindible antes de encender.' });
  if (hasC1(cfg)) rows.push({ group: 'Radio', ref: 'C1', name: 'Condensador tántalo 100 µF 10 V, caja B', qty: 1, link: BUY.tant100, note: 'Recomendable. Polarizado.' });
  if (cfg.reg === 'hw085') rows.push({ group: 'Radio', ref: 'U8', name: 'Boost HW-085 (MT3608)', qty: 1, link: REGULATORS.hw085.link, note: 'Recomendable si sólo va a batería.' });
  if (cfg.power === 'hat') {
    const m = MPPTS[cfg.mppt];
    rows.push(
      { group: 'Hat solar', ref: 'HAT', name: 'PCB hat solar v1.0', qty: 1, link: 'https://github.com/sqtactical/Albatastic_Node/tree/main/Archivos%20Placa%20alimentaci%C3%B3n', note: 'Gerbers en el repo de la Compact.' },
      { group: 'Hat solar', ref: m.parts[0], name: 'MPPT ' + m.name, qty: 1, link: m.link, note: m.desc },
      { group: 'Hat solar', ref: 'HAT_C470', name: 'Electrolítico SMD 470 µF', qty: 1, link: null, note: 'Cara de abajo del hat. Polarizado.' },
      { group: 'Hat solar', ref: 'HAT_C3300', name: 'Electrolítico 3300 µF (Ø12,5 mm)', qty: 1, link: null, note: 'Cara de abajo del hat, tumbado. Polarizado.' },
      { group: 'Hat solar', ref: 'HAT_C100N', name: 'Condensador cerámico 100 nF', qty: 1, link: null, note: '' },
      { group: 'Hat solar', ref: 'HAT_BOOST', name: 'Módulo boost a 5 V (In± / Out±)', qty: 1, link: REGULATORS.hw085.link, note: 'Cara de abajo del hat.' },
      { group: 'Hat solar', ref: '—', name: `Separadores de latón M3 de ${HAT_H} mm + 8 tornillos`, qty: 4, link: null, note: `Llevan 5V, B+ y GND entre placas. Hat ${cfg.hatPos === 'bottom' ? 'debajo' : 'encima'} de la Compact.` },
      { group: 'Hat solar', ref: '—', name: 'Panel solar', qty: 1, link: null, note: 'A los pads S+ / S−.' },
    );
  }
  rows.push({ group: 'Energía', ref: '—', name: 'Batería Li-ion / LiPo 1S', qty: 1, link: null, note: cfg.power === 'hat' ? 'A los pads B+ / B− del hat.' : 'Al pad 5V (+) y GND (−); y a BAT para medirla.' });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div], V = VERSIONS[cfg.ver], P = V.parts;
  const ref = REF[cfg.radio];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });

  add({ title: 'Antes de empezar', text: 'Orden recomendado: primero los módulos SMD de arriba, luego el selector y el Pro Micro por abajo, y por último la alimentación.',
    warn: ['Conecta SIEMPRE la antena antes de encender: transmitir sin antena destruye el amplificador de la radio.'] });

  if (V.smdPM) {
    add({ title: 'Pro Micro (SMD) por la cara de abajo', side: 'B', targets: ['U5'], photo: 'promicro',
      text: 'Sin pines: apoya el Pro Micro plano sobre sus pads de la cara de abajo, con el USB-C hacia el borde derecho (como indica la serigrafía) y la espalda contra la placa. Suéldalo por los agujeros de las almenas con soldador, o con pasta de soldar y placa caliente.',
      tips: ['Si usas placa caliente, hazlo antes de soldar nada por arriba.', 'La ventana de la PCB deja llegar al selector de carga (300 mA) del Pro Micro.'] });
  }
  add(radioStep(r, ref));
  add({ title: 'Resistencias del divisor', targets: ['R1', 'R2'], photo: 'smd',
    text: `Suelda las dos 1206 del divisor de batería: ${d.r1} en el pad rotulado 1004 y ${d.r2} en el rotulado 6803.` });
  if (hasC1(cfg)) add({ title: 'Condensador C1 (tántalo 100 µF)', targets: ['C1'], text: 'Suelda C1 junto al pad de 5 V.',
    warn: ['Es polarizado: la banda (+) va al lado de 5 V (el marcado en 3D).'] });
  if (r.bands) add({ title: 'Selector E22 / E22P', side: 'B', targets: ['SWE22P1'],
    text: `Por la cara de abajo, une con una gota de estaño el pad central con el lado de ${BANDS[cfg.band].name} (como indica la serigrafía).` });

  if (!V.smdPM) S.push(...proMicroSteps(cfg, {
    side: 'B', rows: V.rows, boardName: 'Albatastic', usb: 'hacia el borde derecho (como indica la flecha USBC de la serigrafía)',
    underWarn: 'El E22 ya está soldado arriba: las tiras entran por la cara de abajo.',
    tips: ['Truco: corta 1 espadín y alinéalo primero con el primer agujero, que es más pequeño y entra ajustado.'],
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));

  if (cfg.reg === 'hw085') add({ title: 'Boost HW-085 (U8)', side: 'B', targets: ['U8'],
    text: 'Suelda el HW-085 en su huella de la cara de abajo (rotulada "Only for E22/E22P"). Alimenta el E22 a 5 V desde la batería.',
    warn: ['Mide 5 V a la salida antes de conectar la batería definitiva.'] });
  if (cfg.reset) add({ title: 'Botón de reset', side: 'B', targets: ['SW1'], text: 'Suelda el pulsador de reset (opcional).' });

  // ---- energía ----
  if (P.JP2) add({ title: 'JP2 · BAT− a GND', targets: ['JP2'],
    text: 'Cierra JP2 con estaño para que el divisor mida respecto a la masa común (lo normal). Déjalo abierto sólo si llevas el negativo de la batería por separado al pad BAT−.' });
  if (cfg.power === 'hat') {
    const m = MPPTS[cfg.mppt];
    const hs = cfg.hatPos === 'bottom' ? 'S' : 'T'; // hat debajo: vista lateral para ver entre placas
    add({ title: 'Hat solar · condensador 100 nF', side: hs, targets: ['HAT_C100N'], ghost: ['HAT_PCB'],
      text: 'Sobre el hat (cara de arriba) suelda el condensador de 100 nF junto al pad 5V.' });
    add({ title: `Hat solar · MPPT ${m.name}`, side: hs, targets: m.parts, ghost: ['HAT_PCB'],
      text: cfg.mppt === 'sd05' ? 'Suelda el SD05CRMA por sus pads VIN/GND y BAT/GND en la cara de arriba del hat.' : 'Suelda el módulo CN3791 por sus pines en la huella "CN3791 Module".',
      warn: ['Ajusta la tensión de carga a tu batería ANTES de conectarla.'] });
    add({ title: 'Hat solar · cara de abajo', side: 'S', targets: ['HAT_C470', 'HAT_C3300', 'HAT_BOOST'], ghost: ['HAT_PCB'],
      text: 'Por la cara de abajo del hat: el electrolítico SMD de 470 µF, el de 3300 µF tumbado sobre su recuadro y el módulo boost (Out− / Out+ arriba, In− / In+ abajo).',
      warn: ['Electrolíticos: respeta la polaridad (+ marcado en la serigrafía).', 'Mide 5 V a la salida del boost antes de montar el hat.'] });
    add({ title: 'Hat solar · separadores y montaje', side: 'S', targets: ['HAT_STANDOFFS', 'HAT_PCB'],
      text: cfg.hatPos === 'bottom'
        ? `Atornilla los 4 separadores de latón M3 de ${HAT_H} mm en las esquinas, por la cara de abajo de la Compact (la del Pro Micro), y monta el hat debajo con la misma orientación (5V con 5V, B+ con B+).`
        : `Atornilla los 4 separadores de latón M3 de ${HAT_H} mm en las esquinas de la Compact y monta el hat encima, sobre el E22, con la misma orientación (5V con 5V, B+ con B+).`,
      warn: ['Los separadores son conductores: llevan 5V, B+ y GND. No los cambies de esquina ni uses separadores de plástico.',
        ...(cfg.hatPos === 'bottom' ? ['Comprueba que el MPPT del hat no toca el Pro Micro' + (cfg.socket ? ' (con zócalo queda más alto).' : '.')] : [])] });
    add({ title: 'Panel y batería', side: hs, text: 'Conecta el panel solar a S+ / S− y la batería a B+ / B− del hat.',
      warn: ['Comprueba la polaridad dos veces.', SAFETY] });
  } else {
    if (P.JPBAT) add({ title: 'Jumper BAT (todo a batería)', side: 'B', targets: ['JPBAT'],
      text: 'Si alimentas todo directamente con la batería, cierra el jumper BAT de la cara de abajo: así el divisor mide la misma batería que alimenta el nodo.' });
    add({ title: 'Alimentación y monitoreo', side: 'T',
      text: 'Batería directa o 5 V regulados: positivo al pad 5V y negativo a GND. Para medir la batería, su positivo va al pad BAT' +
        (P.JPBAT ? ' (o cierra el jumper BAT).' : ' (si todo va a batería, une BAT con el jumper previsto).'),
      warn: ['Con la batería directa el E22 no llega a 1 W.' + (V.parts.U8 ? ' Para eso usa el HW-085.' : '')] });
  }
  add({ title: 'Verificación final', text: 'Conecta la antena, enciende y comprueba en el firmware que conecta y que lee bien la batería.' + (cfg.radio === 'e28' ? ' El E28 necesita el firmware modificado.' : ''),
    warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const V = VERSIONS[cfg.ver];
  const p = ['U5', 'R1', 'R2', REF[cfg.radio]];
  if (!V.smdPM) p.push('U5_PINS', 'U5_SPACER');
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.reset) p.push('SW1');
  if (hasC1(cfg)) p.push('C1');
  if (RADIOS[cfg.radio].bands) p.push('SWE22P1');
  if (cfg.reg === 'hw085') p.push('U8');
  if (V.parts.JP2) p.push('JP2');
  if (cfg.power === 'hat') p.push('HAT_STANDOFFS', 'HAT_PCB', 'HAT_C100N', 'HAT_C470', 'HAT_C3300', 'HAT_BOOST', ...MPPTS[cfg.mppt].parts);
  else if (V.parts.JPBAT) p.push('JPBAT');
  return p;
}
