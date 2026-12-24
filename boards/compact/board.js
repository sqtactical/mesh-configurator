// Placa: Albatastic Compact (https://github.com/sqtactical/Albatastic_Node)
// Coordenadas en mm en el sistema de cada Gerber (V1.2 es KiCad; V1.3.1 y V2.2.1 son EasyEDA).
// El Pro Micro va por la cara de ABAJO: el E22 ocupa la de arriba y tapa sus agujeros.
import { tr, AE, RADIOS, BANDS, REGULATORS, DIVIDERS, BUY, SAFETY, G, T, proMicroSteps, radioStep, dividerRows, GPS_Q, GPS_R, gpsRows, gpsSteps } from '../common.js';

export const META = {
  id: 'compact',
  name: 'Albatastic Compact',
  source: { label: 'sqtactical/Albatastic_Node', url: 'https://github.com/sqtactical/Albatastic_Node' },
};
export const BOOL_KEYS = ['socket', 'reset', 'tant', 'gps'];
const RAW = f => `https://raw.githubusercontent.com/sqtactical/Albatastic_Node/main/imagenes/${f}`;
export const PHOTOS = { pins: RAW('Montaje_1.jpg'), promicro: RAW('Montaje_2.jpg'), socket: RAW('Montaje_3.jpg') };

// ---- Hat solar v1.0 (coordenadas KiCad, iguales a las de la V1.2) ----
const HAT_H = 20; // separadores de latón M3 (el 3300 µF tumbado bajo el hat pasa por encima del E22)
const UNDER = tr('debajo', 'underneath');
function hatParts(dx = 0, dy = 0) {
  const R = ([a, b, c, d]) => [a + dx, b + dy, c + dx, d + dy];
  const P = l => l.map(([x, y, n]) => [x + dx, y + dy, n]);
  const full = R([118.93, -117.05, 171.65, -87.5]);
  return {
    HAT_STANDOFFS: { kind: 'standoffs', rect: full, h: HAT_H, hatOn: true, label: tr('Separadores M3 (5V, B+, GND, GND)', 'M3 standoffs (5V, B+, GND, GND)'),
      pins: P([[122.2, -90.44], [168.36, -90.44], [122.72, -114.68], [167.92, -114.68]]) },
    HAT_PCB: { kind: 'hatpcb', rect: full, elev: HAT_H, texTop: 'boards/compact/assets/hat_top.png', texBottom: 'boards/compact/assets/hat_bottom.png', label: tr('Hat solar v1.0', 'Solar hat v1.0') },
    HAT_C100N: { kind: 'mlcc', rect: R([132.65, -91.6, 134.35, -88.4]), rot: 90, elev: HAT_H + 1.6, label: 'Hat · 100 nF' },
    HAT_SD05: { kind: 'mppt', variant: 'sd30', title: 'SD05CRMA', rect: R([123.4, -112.3, 168.3, -92.6]), lift: 0, elev: HAT_H + 1.6, smdPins: true,
      pins: P([[125.5, -100], [125.5, -104.5], [166.5, -99.5], [166.5, -104]]), label: 'Hat · MPPT SD05CRMA' },
    HAT_CN3791: { kind: 'mppt', variant: 'cn3791', title: 'CN3791 MPPT', rect: R([123.4, -112.3, 168.3, -92.6]), lift: 2.5, elev: HAT_H + 1.6,
      pins: P([[138, -110.73], [140.54, -110.73], [143.08, -110.73], [145.62, -110.73]]), label: 'Hat · MPPT CN3791' },
    HAT_C470: { kind: 'ecapSmd', rect: R([125.0, -97.4, 132.0, -90.2]), flip: true, elev: HAT_H, plus: 1, h: 7.7, label: `Hat · 470 µF (${UNDER})` },
    HAT_C3300: { kind: 'ecapLying', rect: R([132.3, -114.0, 145.3, -91.0]), flip: true, elev: HAT_H,
      pins: P([[136.5, -92], [141.5, -92]]), label: tr('Hat · 3300 µF (debajo, tumbado)', 'Hat · 3300 µF (underneath, lying flat)') },
    HAT_BOOST: { kind: 'boost', variant: 'hw085', title: 'BOOST 5V', rect: R([153.35, -109.77, 163.34, -87.75]), flip: true, elev: HAT_H,
      pins: P([[154.36, -90, 'GND'], [162, -90, '5V'], [154.36, -107.76, 'BAT'], [158.35, -107.76, 'GND']]), label: `Hat · Boost 5 V (${UNDER})` },
  };
}

// ---- piezas por versión ----
const row = (x0, y, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [+(x0 + i * pitch).toFixed(2), y]);
const pmStack = (rect, extra = {}) => ({
  U5_PINS: { kind: 'maleHeaders', rect, side: 'B', pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rect, side: 'B', pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rect, side: 'B', pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect, side: 'B', rot: 180, label: tr('U5 · nRF52840 Pro Micro (cara de abajo)', 'U5 · nRF52840 Pro Micro (bottom side)'), ...extra },
});
const E22 = (rect, label = 'U1 · E22 / E22P') => ({ kind: 'radio', rect, h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label });
const RA62 = (rect, label = 'U4 · HT-RA62') => ({ kind: 'radio', rect, h: 2.6, pcb: 0x1d1f22, shield: [0.06, 0.06, 0.94, 0.8], ipex: [6.5, 6.3], facing: 2, label });

const PARTS_V131 = {
  U1: E22([7.28, 3.31, 45.87, 27.6]),
  U4: RA62([27.35, 5.49, 44.55, 21.65]),
  ...pmStack([10.25, 6.62, 43.85, 24.62]),
  C1: { kind: 'cap', rect: [2.72, 12.84, 5.92, 14.84], label: tr('C1 · tántalo 100 µF', 'C1 · 100 µF tantalum') },
  R1: { kind: 'resistor', rect: [48.22, 19.86, 49.82, 23.06], rot: 90, label: `R1 · ${T.dividerLabel} (1004)` },
  R2: { kind: 'resistor', rect: [50.89, 19.86, 52.49, 23.06], rot: 90, label: `R2 · ${T.dividerLabel} (6803)` },
  SW1: { kind: 'button', rect: [39.28, 25.6, 43.28, 28.5], side: 'B', label: 'SW1 · Reset' },
  SWE22P1: { kind: 'sjumper', rect: [10.6, 2.1, 14.55, 3.5], side: 'B', label: T.selE22 },
  JP2: { kind: 'sjumper', rect: [49.4, 8.0, 50.7, 10.5], label: tr('JP2 · BAT− a GND', 'JP2 · BAT− to GND') },
  JP1: { kind: 'sjumper', rect: [46.1, 25.5, 47.4, 27.9], side: 'B', label: tr('JP1 · Pro Micro a 5 V', 'JP1 · Pro Micro to 5 V') },
  JPBAT: { kind: 'sjumper', rect: [46.0, 21.8, 48.5, 23.2], side: 'B', pinsFrom: 'BAT', label: tr('Jumper BAT (todo a batería)', 'BAT jumper (everything on battery)') },
  Q1: GPS_Q([22.3, 1.8, 25.9, 4.8]),
  R3: GPS_R([16.69, 1.99, 19.89, 3.59], { pinsFrom: '103' }),
  ...hatParts(-118.24, 117.73),
};

export const VERSIONS = {
  v12: {
    name: tr('V1.2 (THT, estable)', 'V1.2 (THT, stable)'),
    note: tr('V1.2: testeada con éxito. La recomendada para nodos fijos. Pro Micro con pines (THT) por la cara de abajo.',
      'V1.2: successfully tested. The recommended one for fixed nodes. Pro Micro on headers (THT) on the bottom side.'),
    tex: 'boards/compact/assets/v12',
    rows: '13 + 8',
    parts: {
      U1: E22([126.46, -114.61, 164.86, -90.7]),
      U4: RA62([146.0, -112.5, 163.0, -95.5]),
      ...pmStack([128.46, -111.1, 162.06, -93.12], {
        pins: [...row(130.02, -94.5, 13), ...[140.16, 142.7, 145.24, 147.8, 150.34, 152.88, 155.39, 157.93].map(x => [x, -109.72])] }),
      R1: { kind: 'resistor', rect: [166.44, -99.5, 168.04, -96.3], rot: 90, label: tr('R2 (serigrafía) · divisor 1004', 'R2 (silkscreen) · divider 1004') },
      R2: { kind: 'resistor', rect: [168.85, -99.5, 170.45, -96.3], rot: 90, label: tr('R1 (serigrafía) · divisor 6803', 'R1 (silkscreen) · divider 6803') },
      SW1: { kind: 'button', rect: [151.0, -92.95, 155.0, -90.05], side: 'B', label: 'RST · Reset' },
      SWE22P1: { kind: 'sjumper', rect: [142.9, -103.1, 145.6, -101.7], side: 'B', smdPins: true,
        pins: [[143.25, -102.4], [144.2, -102.4], [145.15, -102.4]], label: T.selE22 },
      Q1: GPS_Q([124.6, -107.5, 128.2, -104.6], { smdPins: true, pins: [[127.5, -105.1], [127.5, -107], [125.23, -106.05]] }),
      R3: GPS_R([126.2, -102.64, 127.8, -99.44], { rot: 90 }),
      ...hatParts(),
    },
    radios: ['e22p', 'e22', 'ra62'],
  },
  v131: {
    name: 'V1.3.1 (THT)',
    note: tr('V1.3.1: plano de GND, bus I2C, jumper BAT− y jumper 5 V. Corrige el ruteado del RA62. Sin testear todavía.',
      'V1.3.1: GND plane, I2C bus, BAT− jumper and 5 V jumper. Fixes the RA62 routing. Not tested yet.'),
    tex: 'boards/compact/assets/v131',
    rows: '2 × 13',
    parts: PARTS_V131,
    radios: ['e22p', 'e22', 'ra62'],
  },
  v221: {
    name: tr('V2.2.1 (Pro Micro SMD)', 'V2.2.1 (SMD Pro Micro)'),
    note: tr('V2.2.1: Pro Micro sin pines (SMD) por abajo, con ventana para el selector de carga. Admite E80, E28 y HW-085. Sin testear.',
      'V2.2.1: Pro Micro without headers (SMD) on the bottom, with a cut-out for the charge selector. Supports E80, E28 and HW-085. Untested.'),
    tex: 'boards/compact/assets/v221',
    smdPM: true,
    parts: {
      U1: E22([7.28, 3.31, 45.87, 27.6]),
      U2: { kind: 'radio', rect: [25.0, 6.86, 44.9, 22.86], h: 2.8, pcb: 0x1d5e3c, shield: [0.3, 0.06, 0.97, 0.94], ipex: [-7.5, 0], label: 'U2 · E28-2G4M27SX' },
      U3: { kind: 'radio', rect: [30.23, 1.86, 46.23, 27.86], h: 3.2, pcb: 0x1d5e3c, shield: [0.1, 0.05, 0.91, 0.95], label: 'U3 · E80' },
      U4: RA62([9.42, 8.2, 26.48, 24.39]),
      U5: { kind: 'promicro', rect: [19.78, 6.62, 53.38, 24.62], side: 'B', rot: 180, smd: true,
        label: tr('U5 · nRF52840 Pro Micro (SMD, cara de abajo)', 'U5 · nRF52840 Pro Micro (SMD, bottom side)') },
      U8: { kind: 'boost', variant: 'hw085', title: 'MT3608', rect: [8.03, 6.13, 19.14, 27.78], side: 'B', lift: 0,
        label: tr('U8 · HW-085 (sólo E22/E22P)', 'U8 · HW-085 (E22/E22P only)') },
      C1: PARTS_V131.C1, R1: PARTS_V131.R1, R2: PARTS_V131.R2, SW1: PARTS_V131.SW1,
      SWE22P1: PARTS_V131.SWE22P1, JP2: PARTS_V131.JP2, JP1: PARTS_V131.JP1,
      Q1: PARTS_V131.Q1, R3: GPS_R([16.69, 1.99, 19.89, 3.59]),
      ...hatParts(-118.24, 117.73),
    },
    radios: ['e22p', 'e22', 'e80', 'e28', 'ra62'],
  },
};

const REF = { e22p: 'U1', e22: 'U1', ra62: 'U4', e80: 'U3', e28: 'U2' };

export const POWER = {
  bat: { name: tr('Sólo batería', 'Battery only'), desc: tr('Batería directa (o 5 V regulados) al pad 5V. Nodo portátil.', 'Direct battery (or regulated 5 V) to the 5V pad. Portable node.') },
  hat: { name: tr('Solar con hat', 'Solar with hat'), desc: tr('Hat solar v1.0 con separadores de latón, MPPT, condensadores y boost a 5 V.', 'Solar hat v1.0 with brass standoffs, MPPT, capacitors and a 5 V boost.') },
};
export const HAT_POS = {
  top: { name: tr('Encima', 'Above'), desc: tr('Hat sobre la cara del E22.', 'Hat over the E22 side.') },
  bottom: { name: tr('Debajo', 'Below'), desc: tr('Hat bajo la cara del Pro Micro.', 'Hat under the Pro Micro side.') },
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
  sd05: { name: 'SD05CRMA', parts: ['HAT_SD05'], link: null, desc: tr('MPPT de montaje superficial sobre el hat.', 'Surface-mount MPPT on the hat.') },
  cn3791: { name: 'CN3791', parts: ['HAT_CN3791'], link: AE('1005008286456080'), desc: tr('Módulo CN3791 con pines.', 'CN3791 module with pins.') },
};

export const DEFAULTS = { ver: 'v12', radio: 'e22p', band: 'b', reg: 'direct', power: 'bat', hatPos: 'top', mppt: 'sd05', div: 'r680k', socket: false, reset: true, tant: true, gps: false };
const GPS_PADS = tr('GPS (5V, GND, RX, TX) de la cara de abajo', 'GPS (5V, GND, RX, TX) on the bottom side');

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
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: T.bandField, type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]), hidden: !RADIOS[cfg.radio].bands },
    { key: 'reg', label: tr('Alimentación de la radio', 'Radio power'), type: 'cards', options: regulatorsFor(cfg).map(k => [k, REGULATORS[k]]), hidden: regulatorsFor(cfg).length < 2 },
    { key: 'power', label: tr('Energía', 'Power source'), type: 'cards', options: Object.entries(POWER) },
    { key: 'hatPos', label: tr('Posición del hat', 'Hat position'), type: 'seg', options: Object.entries(HAT_POS).map(([k, h]) => [k, h.name]), hidden: cfg.power !== 'hat' },
    { key: 'mppt', label: tr('MPPT del hat', 'Hat MPPT'), type: 'cards', options: Object.entries(MPPTS), hidden: cfg.power !== 'hat' },
    { key: 'div', label: T.dividerField, type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      ...(V.smdPM ? [] : [{ key: 'socket', label: T.socketOpt }]),
      { key: 'reset', label: T.resetStep },
      { key: 'gps', label: tr('GPS (con su MOSFET y 10 kΩ)', 'GPS (with its MOSFET and 10 kΩ)') },
      ...(V.parts.C1 && RADIOS[cfg.radio].power === '5V' ? [{ key: 'tant', label: T.tant }] : []),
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
  const rows = [{ group: G.base, ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: BUY.promicro,
    note: tr('OJO: la versión de PCB roja da bastantes problemas.', 'CAREFUL: the red PCB version causes quite a few problems.') }];
  if (!V.smdPM) rows.push({ group: G.base, ref: 'U5', name: tr(`Tiras de pines macho 2,54 mm (${V.rows})`, `2.54 mm male header strips (${V.rows})`), qty: 2, link: null, note: T.comesWithPM });
  if (cfg.socket) rows.push({ group: G.base, ref: 'U5', name: tr('Tiras de pines hembra 2,54 mm (zócalo)', '2.54 mm female header strips (socket)'), qty: 2, link: null,
    note: tr('Opcional: Pro Micro desmontable.', 'Optional: removable Pro Micro.') });
  rows.push(...dividerRows(d));
  if (cfg.reset) rows.push({ group: G.base, ref: 'SW1', name: T.resetBtn, qty: 1, link: BUY.button, note: T.optional });
  rows.push({ group: G.radio, ref: REF[cfg.radio], name: r.name + (r.bands ? ` (${BANDS[cfg.band].name})` : ''), qty: 1, link: r.link, note: r.desc });
  rows.push({ group: G.radio, ref: '—', name: cfg.radio === 'e28' ? T.ant24 : T.ant, qty: 1, link: cfg.radio === 'e28' ? BUY.ant24 : null, note: T.essential });
  if (hasC1(cfg)) rows.push({ group: G.radio, ref: 'C1', name: tr('Condensador tántalo 100 µF 10 V, caja B', '100 µF 10 V tantalum capacitor, case B'), qty: 1, link: BUY.tant100,
    note: tr('Recomendable. Polarizado.', 'Recommended. Polarized.') });
  if (cfg.reg === 'hw085') rows.push({ group: G.radio, ref: 'U8', name: 'Boost HW-085 (MT3608)', qty: 1, link: REGULATORS.hw085.link,
    note: tr('Recomendable si sólo va a batería.', 'Recommended if it runs on battery only.') });
  if (cfg.gps) rows.push(...gpsRows(GPS_PADS));
  if (cfg.power === 'hat') {
    const m = MPPTS[cfg.mppt];
    const under = tr('Cara de abajo del hat.', 'Bottom side of the hat.');
    rows.push(
      { group: G.hat, ref: 'HAT', name: tr('PCB hat solar v1.0', 'Solar hat v1.0 PCB'), qty: 1, link: 'https://github.com/sqtactical/Albatastic_Node/tree/main/Archivos%20Placa%20alimentaci%C3%B3n',
        note: tr('Gerbers en el repo de la Compact.', 'Gerbers in the Compact repo.') },
      { group: G.hat, ref: m.parts[0], name: 'MPPT ' + m.name, qty: 1, link: m.link, note: m.desc },
      { group: G.hat, ref: 'HAT_C470', name: tr('Electrolítico SMD 470 µF', '470 µF SMD electrolytic'), qty: 1, link: null, note: `${under} ${T.polarized}` },
      { group: G.hat, ref: 'HAT_C3300', name: tr('Electrolítico 3300 µF (Ø12,5 mm)', '3300 µF electrolytic (Ø12.5 mm)'), qty: 1, link: null,
        note: tr('Cara de abajo del hat, tumbado. Polarizado.', 'Bottom side of the hat, lying flat. Polarized.') },
      { group: G.hat, ref: 'HAT_C100N', name: tr('Condensador cerámico 100 nF', '100 nF ceramic capacitor'), qty: 1, link: null, note: '' },
      { group: G.hat, ref: 'HAT_BOOST', name: tr('Módulo boost a 5 V (In± / Out±)', '5 V boost module (In± / Out±)'), qty: 1, link: REGULATORS.hw085.link, note: under },
      { group: G.hat, ref: '—', name: tr(`Separadores de latón M3 de ${HAT_H} mm + 8 tornillos`, `${HAT_H} mm M3 brass standoffs + 8 screws`), qty: 4, link: null,
        note: cfg.hatPos === 'bottom'
          ? tr('Llevan 5V, B+ y GND entre placas. Hat debajo de la Compact.', 'They carry 5V, B+ and GND between the boards. Hat below the Compact.')
          : tr('Llevan 5V, B+ y GND entre placas. Hat encima de la Compact.', 'They carry 5V, B+ and GND between the boards. Hat above the Compact.') },
      { group: G.hat, ref: '—', name: tr('Panel solar', 'Solar panel'), qty: 1, link: null, note: tr('A los pads S+ / S−.', 'To the S+ / S− pads.') },
    );
  }
  rows.push({ group: G.power, ref: '—', name: T.bat1s, qty: 1, link: null,
    note: cfg.power === 'hat' ? tr('A los pads B+ / B− del hat.', 'To the hat\'s B+ / B− pads.') : T.batPads });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div], V = VERSIONS[cfg.ver], P = V.parts;
  const ref = REF[cfg.radio];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });

  add({ title: T.before, text: tr('Orden recomendado: primero los módulos SMD de arriba, luego el selector y el Pro Micro por abajo, y por último la alimentación.',
    'Recommended order: first the SMD modules on top, then the selector and the Pro Micro underneath, and finally the power.'),
    warn: [tr('Conecta SIEMPRE la antena antes de encender: transmitir sin antena destruye el amplificador de la radio.',
      'ALWAYS connect the antenna before powering on: transmitting without an antenna destroys the radio\'s amplifier.')] });

  if (V.smdPM) {
    add({ title: tr('Pro Micro (SMD) por la cara de abajo', 'Pro Micro (SMD) on the bottom side'), side: 'B', targets: ['U5'], photo: 'promicro',
      text: tr('Sin pines: apoya el Pro Micro plano sobre sus pads de la cara de abajo, con el USB-C hacia el borde derecho (como indica la serigrafía) y la espalda contra la placa. Suéldalo por los agujeros de las almenas con soldador, o con pasta de soldar y placa caliente.',
        'No headers: lay the Pro Micro flat on its bottom-side pads, with the USB-C towards the right edge (as the silkscreen shows) and its back against the board. Solder it through the castellated holes with an iron, or with solder paste and a hot plate.'),
      tips: [tr('Si usas placa caliente, hazlo antes de soldar nada por arriba.', 'If you use a hot plate, do it before soldering anything on top.'),
        tr('La ventana de la PCB deja llegar al selector de carga (300 mA) del Pro Micro.', 'The PCB cut-out gives access to the Pro Micro\'s charge selector (300 mA).')] });
  }
  add(radioStep(r, ref));
  add({ title: T.dividerStep, targets: ['R1', 'R2'], photo: 'smd',
    text: tr(`Suelda las dos 1206 del divisor de batería: ${d.r1} en el pad rotulado 1004 y ${d.r2} en el rotulado 6803.`,
      `Solder the two 1206 battery divider resistors: ${d.r1} on the pad labelled 1004 and ${d.r2} on the one labelled 6803.`) });
  if (hasC1(cfg)) add({ title: T.tantStep, targets: ['C1'], text: tr('Suelda C1 junto al pad de 5 V.', 'Solder C1 next to the 5 V pad.'),
    warn: [tr('Es polarizado: la banda (+) va al lado de 5 V (el marcado en 3D).', 'It is polarized: the stripe (+) goes on the 5 V side (the one marked in 3D).')] });
  if (r.bands) add({ title: T.selE22, side: 'B', targets: ['SWE22P1'],
    text: tr(`Por la cara de abajo, une con una gota de estaño el pad central con el lado de ${BANDS[cfg.band].name} (como indica la serigrafía).`,
      `On the bottom side, bridge the centre pad to the ${BANDS[cfg.band].name} side with a drop of solder (as the silkscreen shows).`) });

  if (!V.smdPM) S.push(...proMicroSteps(cfg, {
    side: 'B', rows: V.rows, boardName: 'Albatastic',
    usb: tr('hacia el borde derecho (como indica la flecha USBC de la serigrafía)', 'towards the right edge (as the USBC arrow on the silkscreen shows)'),
    underWarn: T.e22Above,
    tips: [T.pinTrick],
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));

  if (cfg.reg === 'hw085') add({ title: 'Boost HW-085 (U8)', side: 'B', targets: ['U8'],
    text: tr('Suelda el HW-085 en su huella de la cara de abajo (rotulada "Only for E22/E22P"). Alimenta el E22 a 5 V desde la batería.',
      'Solder the HW-085 on its bottom-side footprint (labelled "Only for E22/E22P"). It powers the E22 at 5 V from the battery.'),
    warn: [tr('Mide 5 V a la salida antes de conectar la batería definitiva.', 'Measure 5 V at the output before connecting the final battery.')] });
  if (cfg.reset) add({ title: T.resetStep, side: 'B', targets: ['SW1'], text: tr('Suelda el pulsador de reset (opcional).', 'Solder the reset button (optional).') });
  if (cfg.gps) gpsSteps(GPS_PADS).forEach(add);

  // ---- energía ----
  if (P.JP2) add({ title: tr('JP2 · BAT− a GND', 'JP2 · BAT− to GND'), targets: ['JP2'],
    text: tr('Cierra JP2 con estaño para que el divisor mida respecto a la masa común (lo normal). Déjalo abierto sólo si llevas el negativo de la batería por separado al pad BAT−.',
      'Close JP2 with solder so the divider measures against the common ground (the usual case). Leave it open only if you run the battery negative separately to the BAT− pad.') });
  if (cfg.power === 'hat') {
    const m = MPPTS[cfg.mppt];
    const hs = cfg.hatPos === 'bottom' ? 'S' : 'T'; // hat debajo: vista lateral para ver entre placas
    add({ title: tr('Hat solar · condensador 100 nF', 'Solar hat · 100 nF capacitor'), side: hs, targets: ['HAT_C100N'], ghost: ['HAT_PCB'],
      text: tr('Sobre el hat (cara de arriba) suelda el condensador de 100 nF junto al pad 5V.', 'On the hat (top side), solder the 100 nF capacitor next to the 5V pad.') });
    add({ title: tr(`Hat solar · MPPT ${m.name}`, `Solar hat · MPPT ${m.name}`), side: hs, targets: m.parts, ghost: ['HAT_PCB'],
      text: cfg.mppt === 'sd05'
        ? tr('Suelda el SD05CRMA por sus pads VIN/GND y BAT/GND en la cara de arriba del hat.', 'Solder the SD05CRMA by its VIN/GND and BAT/GND pads on the top side of the hat.')
        : tr('Suelda el módulo CN3791 por sus pines en la huella "CN3791 Module".', 'Solder the CN3791 module by its pins on the "CN3791 Module" footprint.'),
      warn: [tr('Ajusta la tensión de carga a tu batería ANTES de conectarla.', 'Set the charge voltage for your battery BEFORE connecting it.')] });
    add({ title: tr('Hat solar · cara de abajo', 'Solar hat · bottom side'), side: 'S', targets: ['HAT_C470', 'HAT_C3300', 'HAT_BOOST'], ghost: ['HAT_PCB'],
      text: tr('Por la cara de abajo del hat: el electrolítico SMD de 470 µF, el de 3300 µF tumbado sobre su recuadro y el módulo boost (Out− / Out+ arriba, In− / In+ abajo).',
        'On the bottom side of the hat: the 470 µF SMD electrolytic, the 3300 µF lying flat on its outline and the boost module (Out− / Out+ at the top, In− / In+ at the bottom).'),
      warn: [tr('Electrolíticos: respeta la polaridad (+ marcado en la serigrafía).', 'Electrolytics: mind the polarity (+ marked on the silkscreen).'),
        tr('Mide 5 V a la salida del boost antes de montar el hat.', 'Measure 5 V at the boost output before mounting the hat.')] });
    add({ title: tr('Hat solar · separadores y montaje', 'Solar hat · standoffs and mounting'), side: 'S', targets: ['HAT_STANDOFFS', 'HAT_PCB'],
      text: cfg.hatPos === 'bottom'
        ? tr(`Atornilla los 4 separadores de latón M3 de ${HAT_H} mm en las esquinas, por la cara de abajo de la Compact (la del Pro Micro), y monta el hat debajo con la misma orientación (5V con 5V, B+ con B+).`,
          `Screw the 4 ${HAT_H} mm M3 brass standoffs into the corners, on the bottom side of the Compact (the Pro Micro side), and mount the hat underneath in the same orientation (5V to 5V, B+ to B+).`)
        : tr(`Atornilla los 4 separadores de latón M3 de ${HAT_H} mm en las esquinas de la Compact y monta el hat encima, sobre el E22, con la misma orientación (5V con 5V, B+ con B+).`,
          `Screw the 4 ${HAT_H} mm M3 brass standoffs into the corners of the Compact and mount the hat on top, over the E22, in the same orientation (5V to 5V, B+ to B+).`),
      warn: [tr('Los separadores son conductores: llevan 5V, B+ y GND. No los cambies de esquina ni uses separadores de plástico.',
        'The standoffs are conductors: they carry 5V, B+ and GND. Do not swap their corners or use plastic standoffs.'),
      ...(cfg.hatPos === 'bottom' ? [cfg.socket
        ? tr('Comprueba que el MPPT del hat no toca el Pro Micro (con zócalo queda más alto).', 'Check that the hat\'s MPPT does not touch the Pro Micro (it sits higher with a socket).')
        : tr('Comprueba que el MPPT del hat no toca el Pro Micro.', 'Check that the hat\'s MPPT does not touch the Pro Micro.')] : [])] });
    add({ title: tr('Panel y batería', 'Panel and battery'), side: hs, text: tr('Conecta el panel solar a S+ / S− y la batería a B+ / B− del hat.', 'Connect the solar panel to S+ / S− and the battery to the hat\'s B+ / B−.'),
      warn: [tr('Comprueba la polaridad dos veces.', 'Check the polarity twice.'), SAFETY] });
  } else {
    if (P.JPBAT) add({ title: tr('Jumper BAT (todo a batería)', 'BAT jumper (everything on battery)'), side: 'B', targets: ['JPBAT'],
      text: tr('Si alimentas todo directamente con la batería, cierra el jumper BAT de la cara de abajo: así el divisor mide la misma batería que alimenta el nodo.',
        'If everything runs directly from the battery, close the BAT jumper on the bottom side: that way the divider measures the same battery that powers the node.') });
    add({ title: T.powerMon, side: 'T',
      text: tr('Batería directa o 5 V regulados: positivo al pad 5V y negativo a GND. Para medir la batería, su positivo va al pad BAT',
        'Direct battery or regulated 5 V: positive to the 5V pad and negative to GND. To measure the battery, its positive goes to the BAT pad') +
        (P.JPBAT ? tr(' (o cierra el jumper BAT).', ' (or close the BAT jumper).') : tr(' (si todo va a batería, une BAT con el jumper previsto).', ' (if everything runs on battery, link BAT with the jumper provided).')),
      warn: [T.noOneWatt + (V.parts.U8 ? tr(' Para eso usa el HW-085.', ' Use the HW-085 for that.') : '')] });
  }
  add({ title: T.finalCheck, text: tr('Conecta la antena, enciende y comprueba en el firmware que conecta y que lee bien la batería.',
    'Connect the antenna, power on and check in the firmware that it connects and reads the battery correctly.') + (cfg.radio === 'e28' ? T.e28fw : ''),
  warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const V = VERSIONS[cfg.ver];
  const p = ['U5', 'R1', 'R2', REF[cfg.radio]];
  if (!V.smdPM) p.push('U5_PINS', 'U5_SPACER');
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.reset) p.push('SW1');
  if (cfg.gps) p.push('Q1', 'R3');
  if (hasC1(cfg)) p.push('C1');
  if (RADIOS[cfg.radio].bands) p.push('SWE22P1');
  if (cfg.reg === 'hw085') p.push('U8');
  if (V.parts.JP2) p.push('JP2');
  if (cfg.power === 'hat') p.push('HAT_STANDOFFS', 'HAT_PCB', 'HAT_C100N', 'HAT_C470', 'HAT_C3300', 'HAT_BOOST', ...MPPTS[cfg.mppt].parts);
  else if (V.parts.JPBAT) p.push('JPBAT');
  return p;
}
