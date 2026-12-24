// Placa: Albatastic Scout (https://github.com/sqtactical/Albatastic-Scout)
// Coordenadas en mm, en el sistema de los Gerbers (origen abajo-izquierda, vista desde arriba).
// rect: [x0, y0, x1, y1]. h: altura del módulo sobre la placa. side: 'T' (arriba) / 'B' (abajo).
// La interfaz que tiene que exportar cada placa está descrita en boards/README.md.
import { tr, AE, SAFETY, G, T } from '../common.js';

export const META = {
  id: 'scout',
  name: 'Albatastic Scout',
  source: { label: 'sqtactical/Albatastic-Scout', url: 'https://github.com/sqtactical/Albatastic-Scout' },
};

// Claves de la configuración que son booleanas (en la URL van como 0/1)
export const BOOL_KEYS = ['bme', 'socket', 'cells'];

const IMG = id => `https://github.com/user-attachments/assets/${id}`;
export const PHOTOS = {
  smd: IMG('a9409473-f548-42eb-82bb-4ad1ca9701d4'),
  pins: IMG('040c51aa-8b79-4a94-864d-5560db9f15ed'),
  spacer: IMG('c86b3496-590d-4df6-988b-60bc62861795'),
  promicro: IMG('abfaf76c-c716-4578-8789-00339532d341'),
  socket: IMG('c834e84b-9a76-411f-a737-599288a12b1c'),
  switch: IMG('92099a40-0d97-4dfa-82c5-f6a467fbbd49'),
};

// ---- Piezas físicas (footprints) comunes a ambas revisiones ----
// Los rectángulos están centrados sobre los pines reales (FlyingProbeTesting.json).
const PM = [0.73, 43.83, 34.33, 61.83]; // Pro Micro
const HOLDER = tr('BT1 · Portapilas 18650', 'BT1 · 18650 holder');
const COMMON_PARTS = {
  R1: { kind: 'resistor', rect: [2.21, 41.62, 5.41, 43.22], label: `R1 · ${T.dividerLabel}` },
  R2: { kind: 'resistor', rect: [7.15, 41.62, 10.35, 43.22], label: `R2 · ${T.dividerLabel}` },
  SW1: { kind: 'button', rect: [12.6, 40.6, 16.6, 43.5], label: 'SW1 · Reset' },
  SW2: { kind: 'switch', rect: [5.5, 32.6, 18.1, 39.3], label: 'SW2 · ON/OFF' },
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: tr('Pines macho 2×13', '2×13 male headers') },
  U5_SPACER: { kind: 'spacer', rect: PM, pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U5', label: tr('Tiras hembra 2×13 (zócalo)', '2×13 female headers (socket)') },
  U5: { kind: 'promicro', rect: PM, label: 'U5 · nRF52840 Pro Micro' },
  U20: { kind: 'bme', rect: [20.3, 28.9, 34.0, 39.8], label: 'U20 · BME280' },
  U3: { kind: 'mppt', variant: 'sd30', title: 'SD30CRMA', rect: [4.4, 65.6, 49.7, 81.4], lift: 1.6, label: 'U3 · MPPT SD30CRMA' },
  U1: { kind: 'mppt', variant: 'cn3795', title: 'CN3795 MPPT', rect: [10.0, 62.6, 46.9, 83.4], lift: 1.6, label: 'U1 · MPPT CN3795' },
  U2: { kind: 'mppt', variant: 'cn3791', title: 'CN3791 MPPT', rect: [8.6, 63.4, 36.6, 83.4], lift: 2.5, label: 'U2 · MPPT CN3791' },
  U21: { kind: 'boost', variant: 'tps', title: 'TPS63802', rect: [38.3, 34.6, 50.3, 61.8], lift: 1.3, flipped: true,
    label: tr('U21 · TPS63020 / TPS63802 (boca abajo)', 'U21 · TPS63020 / TPS63802 (upside down)') },
  U18: { kind: 'boost', variant: 'boost3a', title: '5V 3A BOOST', rect: [37.6, 30.6, 51.2, 51.7], lift: 1.5, label: 'U18 · Boost 5V 3A' },
  U8: { kind: 'boost', variant: 'hw085', title: 'MT3608', rect: [40.2, 30.6, 51.8, 51.7], lift: 0, label: 'U8 · MT3608 (HW-085)' },
  U10: { kind: 'boost', variant: 'minibb', title: 'BUCK-BOOST', rect: [40.6, 38.2, 48.1, 48.4], lift: 1.5, label: 'U10 · Mini Buck-Boost' },
  JP2: { kind: 'jumper', rect: [50.2, 26.1, 52.7, 27.7], label: 'JP2 · Buck-boost = 5V' },
  U7: { kind: 'radio', rect: [29.97, 0.72, 45.97, 26.72], h: 3.2, shield: [0.1, 0.05, 0.91, 0.95], pcb: 0x1d5e3c, label: 'U7 · E80' },
  U19: { kind: 'bms', rect: [49.7, 53.6, 52.4, 81.8], side: 'B', label: 'U19 · BMS 1S' },
  BT1: { kind: 'holder', rect: [5.5, 2.6, 26.5, 87.3], side: 'B', label: HOLDER },
  BT2: { kind: 'holder', rect: [26.6, 2.6, 47.6, 87.3], side: 'B', label: HOLDER.replace('BT1', 'BT2') },
};

export const VERSIONS = {
  v121: {
    name: 'v1.2.1 (sub-GHz + 2.4G)',
    note: tr('Revisión v1.2.1: corrige la conexión del HT-RA62. Según el changelog del autor todavía está "por testear".',
      'Revision v1.2.1: fixes the HT-RA62 connection. According to the author\'s changelog it is still "untested".'),
    tex: 'boards/scout/assets/v121',
    parts: {
      ...COMMON_PARTS,
      C1: { kind: 'cap', rect: [9.2, 28.1, 12.4, 30.1], label: 'C1 · 100 µF' },
      SWAlimentacion1: { kind: 'jumper', three: true, rect: [4.3, 18.5, 5.6, 22.9], label: T.selE28 },
      SWE22P1: { kind: 'jumper', three: true, rect: [3.7, 7.6, 4.95, 11.95], label: tr('Selector E22/E22P', 'E22/E22P selector') },
      U4: { kind: 'radio', rect: [9.28, 6.23, 26.28, 23.23], h: 2.6, pcb: 0x1d1f22, shield: [0.06, 0.06, 0.94, 0.8], ipex: [6.5, 6.3], label: 'U4 · HT-RA62 / RA-01' },
      U6: { kind: 'radio', rect: [7.4, 1.97, 45.9, 25.97], h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label: 'U6 · E22 / E22P' },
      U9: { kind: 'radio', rect: [24.2, 6.73, 44.2, 22.73], h: 2.8, pcb: 0x1d5e3c, shield: [0.3, 0.06, 0.97, 0.94], ipex: [-7.5, 0], label: 'U9 · E28-2G4M27SX' },
    },
    radios: ['e22p', 'e22', 'e80', 'e28', 'ra62'],
  },
  v13: {
    name: 'v1.3 2.4G',
    note: tr('Revisión 2.4 GHz (Scout_2.4_V1.3). Mismo layout de energía y MCU; sólo cambian las radios. No hay notas del autor sobre si está testeada.',
      '2.4 GHz revision (Scout_2.4_V1.3). Same power and MCU layout; only the radios change. The author has no notes on whether it is tested.'),
    tex: 'boards/scout/assets/v13',
    parts: {
      ...COMMON_PARTS,
      C1: { kind: 'cap', rect: [11.7, 27.85, 14.95, 29.8], label: 'C1 · 100 µF' },
      SWAlimentacion1: { kind: 'jumper', three: true, rect: [4.3, 8.85, 5.6, 13.25], label: T.selE28 },
      U22: { kind: 'radio', rect: [9.0, 2.3, 38.3, 23.3], h: 2.8, pcb: 0x1d4f8a, shield: [0.05, 0.1, 0.78, 0.9], label: 'U22 · VG239' },
      U6: { kind: 'radio', rect: [8.3, 4.7, 47.3, 26.5], h: 2.8, pcb: 0x1d1f22, shield: [0.06, 0.1, 0.8, 0.9], label: 'U6 · LR1121 / LR2021' },
      U9: { kind: 'radio', rect: [25.91, 7.9, 41.91, 27.9], h: 2.8, pcb: 0x1d5e3c, shield: [0.06, 0.03, 0.94, 0.7], ipex: [0, 7.5], label: 'U9 · E28-2G4M27SX' },
    },
    radios: ['e28', 'e80', 'vg239', 'lr1121'],
  },
};

// power: '5V' (raíl 5V, necesita boost), '3V3' (directo del Pro Micro), 'E28' (QRP o buck-boost 3.3V)
// mark: texto del blindaje en 3D (puede depender de la banda)
export const RADIOS = {
  e22p: { name: 'E22P', ref: 'U6', power: '5V', bands: true, link: AE('1005010297548005'),
    mark: b => ['EBYTE', b === 'a' ? 'E22P-433M30S' : 'E22P-868M30S', 'SX1262'],
    desc: tr('SX1262/SX1268. Máximo alcance y potencia LoRa (433/868/915).', 'SX1262/SX1268. Maximum LoRa range and power (433/868/915).') },
  e22: { name: 'E22', ref: 'U6', power: '5V', bands: true, link: AE('1005009741346732'),
    mark: b => ['EBYTE', b === 'a' ? 'E22-900M30S' : 'E22-170M30S', 'SX1262'],
    desc: tr('SX1262/SX1268. Sin filtros integrados, disponible en más bandas.', 'SX1262/SX1268. No built-in filters, available in more bands.') },
  e80: { name: 'E80', ref: 'U7', power: '3V3', link: AE('1005009119868850'), mark: () => ['EBYTE', 'E80', 'LR1121'],
    desc: tr('LoRa de bajo consumo (433/868 MHz y 2.4 GHz). Sin regulador externo.', 'Low-power LoRa (433/868 MHz and 2.4 GHz). No external regulator.') },
  e28: { name: 'E28-2G4M27SX', ref: 'U9', power: 'E28', link: AE('1005010288386483'), mark: () => ['EBYTE', 'E28-2G4M27SX', 'SX1281'],
    desc: tr('LoRa 2.4 GHz. QRP desde el Pro Micro o potencia completa con buck-boost a 3.3 V.', '2.4 GHz LoRa. QRP from the Pro Micro or full power with a buck-boost at 3.3 V.') },
  ra62: { name: 'HT-RA62', ref: 'U4', power: '3V3', link: AE('1005008363549136'), mark: () => ['HT-RA62', 'SX1262'],
    desc: tr('Ultra-compacto, SX1262. Usa v1.2.1 o superior (fix de conexión).', 'Ultra-compact, SX1262. Use v1.2.1 or later (connection fix).') },
  vg239: { name: 'Vollgo VG239', ref: 'U22', power: '5V', link: 'https://www.lcsc.com/product-detail/C5359154.html', mark: () => ['VG2392S240X0M3', 'Vollgo'],
    desc: tr('Módulo 2.4 GHz de Vollgo (VG2392S240X0M3, SX1281, 1 W). La serigrafía indica alimentarlo a 5 V (VG239 = 5V).', '2.4 GHz module by Vollgo (VG2392S240X0M3, SX1281, 1 W). The silkscreen says to power it at 5 V (VG239 = 5V).') },
  lr1121: { name: 'G-NiceRF LoRa1121F33 / LoRa2021F33 (2G4)', ref: 'U6', power: '5V', link: 'https://www.nicerf.com/lora-module/lora-1121f33-2g4.html', mark: () => ['LoRa1121F33-2G4', 'G-NiceRF'],
    desc: tr('Módulo multibanda de G-NiceRF. El LoRa2021F33-2G4 comparte las señales del LoRa1121F33-2G4, así que vale cualquiera de los dos, pero cambian los pads de disipación y sus conectores de antena (sub-GHz y 2.4 GHz) están intercambiados: míralo en la serigrafía trasera del módulo. Según el netlist su VCC va al raíl de 5 V.',
      'Multi-band module by G-NiceRF. The LoRa2021F33-2G4 has the same signals as the LoRa1121F33-2G4, so either one works, but the thermal pads differ and their antenna connectors (sub-GHz and 2.4 GHz) are swapped: check the silkscreen on the back of the module. According to the netlist its VCC goes to the 5 V rail.') },
};

export const BANDS = {
  a: { name: 'E22-400 / E22P-433 / E22-900', pad: tr('superior', 'upper'), bridge: 'up' },
  b: { name: 'E22P-868 / E22-170', pad: tr('inferior', 'lower'), bridge: 'down' },
};

// fits: tipos de alimentación de radio para los que sirve el regulador
export const REGULATORS = {
  none: { name: tr('Sin regulador', 'No regulator'), fits: ['3V3'], parts: [], link: null,
    desc: tr('La radio se alimenta directamente de los 3.3 V del Pro Micro.', 'The radio runs directly from the Pro Micro\'s 3.3 V.') },
  qrp: { name: tr('Modo QRP (sin regulador)', 'QRP mode (no regulator)'), fits: ['E28'], parts: [], link: null,
    desc: tr('El E28 usa los 3.3 V del Pro Micro. Baja potencia.', 'The E28 uses the Pro Micro\'s 3.3 V. Low power.') },
  minibb: { name: 'Mini Buck-Boost', fits: ['5V', 'E28'], parts: ['U10'], adjustable: true, link: AE('1005011637436564'),
    desc: tr('Mini módulo para E22/VG239 a 5 V o E28 a 3.3 V.', 'Mini module for E22/VG239 at 5 V or E28 at 3.3 V.') },
  boost3a: { name: 'Boost 5V 3A', fits: ['5V'], parts: ['U18'], link: AE('1005008051438437'),
    desc: tr('Elevador a 5 V para radios de 5 V.', '5 V step-up for 5 V radios.') },
  hw085: { name: 'MT3608 / HW-085', fits: ['5V'], parts: ['U8'], link: AE('1005007013856492'),
    desc: tr('Mini boost a 5 V.', 'Mini 5 V boost.') },
  tps: { name: 'TPS63020 / TPS63802', fits: ['5V', 'E28'], parts: ['U21'], adjustable: true, flipped: true, link: AE('1005008099216597'),
    desc: tr('Buck-boost: 5 V para E22/VG239 o 3.3 V para E28 (v1.2+). Se monta BOCA ABAJO por un fallo en la huella.',
      'Buck-boost: 5 V for E22/VG239 or 3.3 V for E28 (v1.2+). Mounted UPSIDE DOWN because of a footprint error.') },
};

// Según el BOM de EasyEDA: U1 = CN3795 (parejas de pines en las esquinas), U3 = SD30CRMA (pads VIN/BAT).
export const MPPTS = {
  cn3791: { name: 'CN3791', parts: ['U2'], link: AE('1005008286456080'),
    desc: tr('Sencillo y fiable (paneles 6, 9 y 12 V). Revisa la versión al recibirlo.', 'Simple and reliable (6, 9 and 12 V panels). Check the version when it arrives.') },
  cn3795: { name: 'CN3795', parts: ['U1'], link: AE('1005009189097890'),
    desc: tr('Entrada de panel flexible (9-18+ V), salida ajustable.', 'Flexible panel input (9-18+ V), adjustable output.') },
  sd30: { name: 'SD30CRMA', parts: ['U3'], link: AE('1005007473789907'),
    desc: tr('Paneles de 9, 12 y 18 V, salida ajustable.', '9, 12 and 18 V panels, adjustable output.') },
};

export const DIVIDERS = {
  r680k: { name: '1 MΩ + 680 kΩ', r1: '1M (1004)', r2: '680K (6803)', c1: '1004', c2: '6803' },
  r1m: { name: '2 × 1 MΩ', r1: '1M (1004)', r2: '1M (1004)', c1: '1004', c2: '1004' },
};

export const DEFAULTS = { ver: 'v121', radio: 'e22p', band: 'b', reg: 'boost3a', mppt: 'cn3795', bme: true, socket: false, div: 'r680k', cells: true };

export function regulatorsFor(radio) {
  const p = RADIOS[radio].power;
  return Object.keys(REGULATORS).filter(k => REGULATORS[k].fits.includes(p));
}

// Normaliza una configuración (corrige combinaciones imposibles)
export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = VERSIONS[cfg.ver].radios[0];
  const regs = regulatorsFor(cfg.radio);
  if (!regs.includes(cfg.reg)) cfg.reg = regs[0];
  if (!MPPTS[cfg.mppt]) cfg.mppt = DEFAULTS.mppt;
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  return cfg;
}

const needs5V = cfg => RADIOS[cfg.radio].power === '5V';

// Formulario de configuración. Tipos: 'seg' (botones), 'cards' (tarjetas con descripción), 'check'.
export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: tr('Revisión de PCB', 'PCB revision'), type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: T.bandField, type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]),
      hidden: !(RADIOS[cfg.radio].bands && V.parts.SWE22P1) },
    { key: 'reg', label: T.regField, type: 'cards', options: regulatorsFor(cfg.radio).map(k => [k, REGULATORS[k]]) },
    { key: 'mppt', label: tr('Cargador solar MPPT', 'MPPT solar charger'), type: 'cards', options: Object.entries(MPPTS) },
    { key: 'div', label: T.dividerField, type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'bme', label: T.bmeStep },
      { key: 'socket', label: T.socketOpt },
      { key: 'cells', label: tr('Incluir baterías 18650 en el BOM', 'Include 18650 cells in the BOM') },
    ] },
  ];
}

// Ajustes de cada pieza que dependen de la configuración (texto serigrafiado, puentes…)
export function partOverrides(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  return {
    R1: { text: d.c1 }, R2: { text: d.c2 },
    [r.ref]: { text: r.mark(cfg.band) },
    SWE22P1: { bridge: BANDS[cfg.band].bridge },
    SWAlimentacion1: { bridge: cfg.reg === 'qrp' ? 'down' : 'up' },
  };
}

// ---- BOM ----
export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], reg = REGULATORS[cfg.reg], m = MPPTS[cfg.mppt], d = DIVIDERS[cfg.div];
  const rows = [
    { group: G.base, ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: AE('1005007383375306'), note: tr('MCU principal. USB-C hacia el borde de la placa.', 'Main MCU. USB-C towards the board edge.') },
    { group: G.base, ref: 'U5', name: tr('Tira de pines macho 2,54 mm × 13', '2.54 mm male header strip × 13'), qty: 2, link: null,
      note: tr('Suelen venir con el Pro Micro (cortar a 13 si vienen de 12+).', 'Usually included with the Pro Micro (cut to 13 if they come longer).') },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U5', name: tr('Tira de pines hembra 2,54 mm × 13 (altura 8,5 mm)', '2.54 mm female header strip × 13 (8.5 mm tall)'), qty: 2, link: null,
    note: tr('Zócalo desmontable. Si cortas de una tira larga se pierde un contacto en cada corte.', 'Removable socket. If you cut it from a long strip you lose one contact per cut.') });
  rows.push(
    { group: G.base, ref: 'R1', name: tr(`Resistencia 1206 ${d.r1}`, `1206 resistor ${d.r1}`), qty: 1, link: AE('1005002991902748'), note: T.dividerNote },
    { group: G.base, ref: 'R2', name: tr(`Resistencia 1206 ${d.r2}`, `1206 resistor ${d.r2}`), qty: 1, link: AE('1005002991902748'), note: T.dividerNote },
    { group: G.base, ref: 'SW1', name: tr('Pulsador táctil (reset)', 'Tactile push button (reset)'), qty: 1, link: AE('4001125532910'), note: '' },
    { group: G.base, ref: 'SW2', name: T.onOff, qty: 1, link: AE('1005006143122311'), note: '' },
    { group: G.base, ref: 'U19', name: 'BMS 1S', qty: 1, link: AE('1005008217119006'), note: tr('Va por la cara inferior.', 'Goes on the bottom side.') },
    { group: G.base, ref: 'BT1, BT2', name: tr('Portapilas 1×18650', '1×18650 battery holder'), qty: 2, link: AE('4000692031094'), note: tr('Cara inferior.', 'Bottom side.') },
  );
  if (cfg.cells) rows.push({ group: G.base, ref: '—', name: tr('Celda Li-ion 18650', '18650 Li-ion cell'), qty: 2, link: tr('https://www.nkon.nl/es/', 'https://www.nkon.nl/'),
    note: tr('Nuevas y de calidad, mismo modelo.', 'New, good quality, same model.') });
  if (cfg.bme) rows.push({ group: G.opt, ref: 'U20', name: T.bme, qty: 1, link: AE('1005002963592665'), note: T.bmeNote });
  rows.push({ group: G.radio, ref: r.ref, name: r.name + (r.bands ? ` (${BANDS[cfg.band].name})` : ''), qty: 1, link: r.link, note: r.desc });
  rows.push({ group: G.radio, ref: '—', name: ['e28', 'vg239'].includes(cfg.radio) ? T.ant24 : T.ant, qty: 1, link: null, note: T.essential });
  if (reg.parts.length) rows.push({ group: G.reg, ref: reg.parts.join(', '), name: reg.name, qty: 1, link: reg.link, note: reg.desc });
  if (needs5V(cfg)) rows.push({ group: G.reg, ref: 'C1', name: tr('Condensador tántalo 100 µF 6,3 V, caja B (3528) · CA45B', '100 µF 6.3 V tantalum capacitor, case B (3528) · CA45B'), qty: 1,
    link: 'https://www.lcsc.com/product-detail/C688948.html', note: tr('Del BOM de EasyEDA (LCSC C688948). Polarizado.', 'From the EasyEDA BOM (LCSC C688948). Polarized.') });
  rows.push({ group: G.solar, ref: m.parts.join('/'), name: 'MPPT ' + m.name, qty: 1, link: m.link, note: m.desc });
  return rows;
}

// ---- Pasos de montaje ----
// targets: piezas que se colocan (caen animadas) · ghost: piezas que se muestran como guía transparente
// removes: piezas que se quitan en este paso · sets: estado que cambia (p. ej. pines recortados)
// anim: 'unplug' saca y vuelve a meter las piezas objetivo
export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], reg = REGULATORS[cfg.reg], m = MPPTS[cfg.mppt], d = DIVIDERS[cfg.div];
  const v = VERSIONS[cfg.ver];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });

  add({ title: T.before, text: tr('Montaje "de dentro hacia fuera": primero lo más bajo. Ten a mano multímetro, flux, estaño fino, pinzas y alicate de corte.',
    'Build "from the inside out": lowest parts first. Have a multimeter, flux, thin solder, tweezers and flush cutters at hand.'),
  warn: [tr('Antes de poner baterías o conectar el panel, comprueba SIEMPRE con el multímetro (continuidad) que no hay cortos entre VCC, 3.3V, 5V y GND.',
    'Before inserting batteries or connecting the panel, ALWAYS check with the multimeter (continuity) that there are no shorts between VCC, 3.3V, 5V and GND.')] });
  add({ title: tr('Resistencias del divisor (R1, R2)', 'Divider resistors (R1, R2)'), targets: ['R1', 'R2'], photo: 'smd',
    text: tr(`Suelda R1 = ${d.r1} y R2 = ${d.r2} (1206). Forman el divisor que mide la tensión de batería.`, `Solder R1 = ${d.r1} and R2 = ${d.r2} (1206). They form the divider that measures the battery voltage.`),
    tips: [tr('Estaña un pad, coloca la resistencia con pinzas, fija y luego suelda el otro lado.', 'Tin one pad, place the resistor with tweezers, tack it and then solder the other side.')] });
  add({ title: tr('Botón de reset (SW1)', 'Reset button (SW1)'), targets: ['SW1'], photo: 'smd', text: tr('Suelda el pulsador de reset.', 'Solder the reset button.') });
  if (needs5V(cfg)) add({ title: T.tantStep, targets: ['C1'], text: tr('Suelda C1 en el raíl de 5 V, junto a la radio.', 'Solder C1 on the 5 V rail, next to the radio.'),
    warn: [tr('Es de tántalo: la banda marca el +, que va al pad de 5 V (el marcado en 3D). Al revés puede reventar.', 'It is tantalum: the stripe marks the +, which goes to the 5 V pad (the one marked in 3D). Reversed, it can blow up.')] });

  // ---- Pro Micro ----
  const tag = cfg.socket ? tr('Pro Micro (zócalo)', 'Pro Micro (socket)') : 'Pro Micro';
  add({ title: tr(`${tag} · colocar pines macho`, `${tag} · place the male headers`), targets: ['U5_PINS', 'U5_SPACER'], ghost: ['U5'], photo: 'pins',
    text: tr('Prepara 2 tiras de 13 pines macho. Mete el lado LARGO en la PCB desde arriba y apoya la placa en una mesa plana: las puntas quedan a ras de la cara de abajo. El separador de plástico queda por encima de la placa y el lado corto hacia arriba. Apoya el Pro Micro sobre el lado corto, sin soldar, para que haga de guía y las tiras queden paralelas.',
      'Get 2 strips of 13 male pins ready. Insert the LONG side into the PCB from the top and rest the board on a flat table: the tips end flush with the bottom side. The plastic spacer stays above the board and the short side points up. Rest the Pro Micro on the short side, without soldering, so it acts as a guide and keeps the strips parallel.'),
    warn: [tr('La cara de abajo tiene que quedar totalmente plana: ahí van los portapilas.', 'The bottom side must stay completely flat: the battery holders go there.')],
    tips: [tr('Cuenta los agujeros: son 13 por lado, los mismos que el Pro Micro.', 'Count the holes: 13 per side, the same as the Pro Micro.')] });
  add({ title: tr(`${tag} · soldar los pines por arriba`, `${tag} · solder the headers from the top`), targets: ['U5_PINS'], ghost: ['U5'], noDrop: true, sets: { pinsSoldered: true },
    text: tr('Suelda por la cara de arriba de la placa, en el hueco entre la PCB y el separador. Estaña primero un pin de cada extremo para fijar las tiras, retira el Pro Micro y suelda el resto.',
      'Solder on the top side of the board, in the gap between the PCB and the spacer. Tack one pin at each end first to hold the strips, remove the Pro Micro and solder the rest.'),
    warn: [tr('No sueldes por abajo ni dejes que asome nada: esa cara tiene que quedar plana.', 'Do not solder from below or let anything stick out: that side must stay flat.')] });
  add({ title: tr(`${tag} · retirar separador`, `${tag} · remove the spacer`), removes: ['U5_SPACER'], photo: 'spacer', sets: { spacerOff: true },
    text: tr('Quita el separador de plástico negro haciendo palanca suave por los dos extremos con pinzas o alicates.', 'Remove the black plastic spacer by gently prying at both ends with tweezers or pliers.'),
    warn: [T.scratch] });
  if (cfg.socket) {
    add({ title: tr('Zócalo · encajar las tiras hembra', 'Socket · fit the female headers'), targets: ['U5_SOCKET'], photo: 'socket',
      text: tr('Coloca las 2 tiras hembra de 13 sobre los pines macho y empújalas hasta el fondo. NO las sueldes a la placa: forman el zócalo.',
        'Place the 2 female strips of 13 over the male pins and push them all the way down. Do NOT solder them to the board: they form the socket.'),
      warn: [tr('No cortes los pines macho por arriba: son los que entran en el zócalo.', 'Do not trim the male pins on top: they are what plugs into the socket.')] });
    add({ title: tr('Zócalo · soldar el Pro Micro sobre las hembras', 'Socket · solder the Pro Micro onto the female headers'), targets: ['U5'], photo: 'socket',
      text: tr('Con las hembras encajadas, coloca el Pro Micro sobre sus patas con el USB-C hacia el borde de la placa (como dibuja la serigrafía). Suelda las 26 patas por arriba y corta el sobrante.',
        'With the female headers in place, set the Pro Micro on their legs with the USB-C towards the board edge (as drawn on the silkscreen). Solder all 26 legs from the top and trim the excess.'),
      warn: [tr('Poco estaño: si baja por la pata hasta el contacto hembra, el zócalo dejará de encajar.', 'Use little solder: if it runs down the leg into the female contact, the socket will no longer fit.')],
      tips: [tr('Soldarlo con todo encajado garantiza que hembras y machos quedan perfectamente alineados.', 'Soldering it with everything plugged in guarantees the female and male headers line up perfectly.')] });
    add({ title: tr('Zócalo · comprobar que se desmonta', 'Socket · check that it comes apart'), targets: ['U5', 'U5_SOCKET'], noDrop: true, anim: 'unplug',
      text: tr('Saca el conjunto Pro Micro + hembras tirando recto hacia arriba (sin balancear) y vuelve a encajarlo. A partir de ahora puedes cambiar el Pro Micro sin desoldar.',
        'Pull the Pro Micro + female header assembly straight up (no rocking) and plug it back in. From now on you can swap the Pro Micro without desoldering.'),
      tips: [tr('Queda a unos 11 mm de la PCB: tenlo en cuenta si usas caja.', 'It sits about 11 mm above the PCB: keep that in mind if you use a case.')] });
  } else {
    add({ title: tr('Pro Micro · soldar', 'Pro Micro · solder'), targets: ['U5'], sets: { trimmed: true }, photo: 'promicro',
      text: tr('Coloca el Pro Micro con el USB-C hacia el borde de la placa (como dibuja la serigrafía), empújalo hasta el fondo, suelda los 26 pines por arriba y corta el sobrante.',
        'Place the Pro Micro with the USB-C towards the board edge (as drawn on the silkscreen), push it all the way down, solder the 26 pins from the top and trim the excess.') });
  }

  // ---- Regulador ----
  if (cfg.reg === 'none') {
    add({ title: tr('Regulador: no necesario', 'Regulator: not needed'),
      text: tr(`${r.name} se alimenta de los 3.3 V del Pro Micro. Pasa al siguiente paso.`, `The ${r.name} runs from the Pro Micro's 3.3 V. Go on to the next step.`) });
  } else if (cfg.reg === 'qrp') {
    add({ title: tr('Selector E28 → ProMicro (QRP)', 'E28 selector → ProMicro (QRP)'), targets: ['SWAlimentacion1'],
      text: tr('Puentea con estaño el pad central del selector con el lado rotulado "ProMicro". La radio irá a 3.3 V desde el Pro Micro (baja potencia).',
        'Bridge the selector\'s centre pad to the side labelled "ProMicro" with solder. The radio will run at 3.3 V from the Pro Micro (low power).') });
  } else {
    const out = needs5V(cfg) ? '5 V' : '3.3 V';
    const at = reg.parts.join(', ');
    add({ title: tr(`Regulador: ${reg.name}`, `Regulator: ${reg.name}`), targets: reg.parts,
      text: (reg.flipped
        ? tr(`Coloca el módulo ${reg.name} BOCA ABAJO en su huella (${at}): los componentes miran hacia la PCB y arriba queda la cara lisa. Suelda los pads de las esquinas por el borde.`,
          `Place the ${reg.name} module UPSIDE DOWN on its footprint (${at}): the components face the PCB and the flat side is on top. Solder the corner pads along the edge.`)
        : tr(`Suelda el módulo ${reg.name} en su huella (${at}).`, `Solder the ${reg.name} module on its footprint (${at}).`))
        + (reg.adjustable ? tr(` Ajústalo para ${out}.`, ` Set it to ${out}.`) : ''),
      warn: [
        ...(reg.flipped ? [tr('Va boca abajo por un fallo en la huella. Del derecho quedaría mal conectado.', 'It goes upside down because of a footprint error. The right way up it would be wired wrong.')] : []),
        ...(reg.adjustable ? [tr(`Mide la salida con el multímetro (${out}) ANTES de soldar la radio.`, `Measure the output with the multimeter (${out}) BEFORE soldering the radio.`)] : []),
      ] });
    if (needs5V(cfg) && reg.adjustable) add({ title: tr('Jumper JP2 (Buck-boost = 5V)', 'JP2 jumper (Buck-boost = 5V)'), targets: ['JP2'],
      text: tr('Cierra JP2 con estaño para llevar la salida del buck-boost al raíl de 5 V.', 'Close JP2 with solder to feed the buck-boost output into the 5 V rail.') });
    if (cfg.radio === 'e28') add({ title: tr('Selector E28 → Buck-Boost', 'E28 selector → Buck-Boost'), targets: ['SWAlimentacion1'],
      text: tr('Puentea el pad central del selector con el lado rotulado "Buck-Boost".', 'Bridge the selector\'s centre pad to the side labelled "Buck-Boost".'),
      warn: [tr('No cierres JP2 con el E28: el buck-boost debe dar 3.3 V.', 'Do not close JP2 with the E28: the buck-boost must output 3.3 V.')] });
  }

  // ---- Radio ----
  add({ title: `Radio: ${r.name}`, targets: [r.ref], text: tr(`Suelda el módulo ${r.name} en su huella (${r.ref}).`, `Solder the ${r.name} module on its footprint (${r.ref}).`),
    warn: [SAFETY] });
  if (r.bands && v.parts.SWE22P1) {
    const b = BANDS[cfg.band];
    add({ title: tr('Selector E22/E22P', 'E22/E22P selector'), targets: ['SWE22P1'],
      text: tr(`Para ${b.name}: puentea el pad central con el pad ${b.pad} (el lado con esa leyenda en la serigrafía).`,
        `For ${b.name}: bridge the centre pad to the ${b.pad} pad (the side with that legend on the silkscreen).`) });
  }

  if (cfg.bme) add({ title: T.bmeStep, targets: ['U20'], photo: 'switch', text: tr('Suelda el BME280 en sus 4 pines (VIN, GND, SCL, SDA).', 'Solder the BME280 by its 4 pins (VIN, GND, SCL, SDA).') });
  add({ title: tr('Interruptor ON/OFF (SW2)', 'ON/OFF switch (SW2)'), targets: ['SW2'], photo: 'switch',
    text: tr('Corta ligeramente las patas e inserta el interruptor por arriba hasta que las patas queden a ras por la cara de las baterías. Suelda: debe quedar perfectamente plano.',
      'Trim the legs slightly and insert the switch from the top until the legs are flush on the battery side. Solder it: it must sit perfectly flat.') });

  add({ title: `MPPT: ${m.name}`, targets: m.parts,
    text: tr(`Suelda el controlador ${m.name} en su posición (${m.parts.join('/')}).`, `Solder the ${m.name} controller in its position (${m.parts.join('/')}).`) +
      (cfg.mppt !== 'cn3791' ? tr(' CN3795 y SD30CRMA comparten el recuadro "SD30CRMA / CN3795": usa los pads que coinciden con tu módulo.',
        ' CN3795 and SD30CRMA share the "SD30CRMA / CN3795" outline: use the pads that match your module.') : ''),
    warn: cfg.mppt === 'cn3791'
      ? [tr('OJO con la polaridad y el pinout del CN3791 (el envío suele ser aleatorio entre versiones).', 'WATCH the CN3791\'s polarity and pinout (what ships is often a random mix of versions).')]
      : [tr('Verifica la polaridad VIN/BAT antes de soldar.', 'Check the VIN/BAT polarity before soldering.')] });

  add({ title: tr('Dar la vuelta: BMS (U19)', 'Flip it over: BMS (U19)'), targets: ['U19'], side: 'B',
    text: tr('Suelda el BMS respetando estrictamente la polaridad (B− / B+).', 'Solder the BMS strictly respecting the polarity (B− / B+).'),
    tips: [tr('Pon una gota de estaño de 2-3 mm en dos pads del BMS, dale la vuelta sujetándolo con pinzas y calienta por debajo de la placa para fundir y unir.',
      'Put a 2-3 mm blob of solder on two BMS pads, flip it while holding it with tweezers and heat from under the board to melt and join them.')] });
  add({ title: tr('Comprobación de cortos', 'Short-circuit check'), side: 'B',
    text: tr('Con el multímetro en continuidad: VCC, 3.3V, 5V y BAT+ contra GND. Ninguno debe pitar.', 'With the multimeter on continuity: VCC, 3.3V, 5V and BAT+ against GND. None of them should beep.'),
    warn: [tr('No sigas si hay continuidad: revisa puentes de estaño.', 'Do not continue if there is continuity: look for solder bridges.')] });
  add({ title: tr('Portapilas (BT1, BT2)', 'Battery holders (BT1, BT2)'), targets: ['BT1', 'BT2'], side: 'B',
    text: tr('Suelda los dos portapilas.', 'Solder both battery holders.') + (cfg.cells ? tr(' Inserta las 18650 prestando atención a la polaridad.', ' Insert the 18650 cells paying attention to the polarity.') : ''),
    warn: [tr('Polaridad: comprueba + y − en la serigrafía de la cara inferior.', 'Polarity: check + and − on the bottom-side silkscreen.')] });
  add({ title: tr('Primer encendido', 'First power-on'),
    text: tr('Conecta la antena. En el primer uso hay que aplicar corriente (panel solar al MPPT o USB-C al Pro Micro) para "despertar" el BMS.',
      'Connect the antenna. On first use you need to apply power (solar panel to the MPPT or USB-C to the Pro Micro) to "wake up" the BMS.'),
    warn: [tr('Antena SIEMPRE conectada antes de encender.', 'Antenna ALWAYS connected before powering on.')] });
  return S;
}

export function partsUsed(cfg) {
  const r = RADIOS[cfg.radio], reg = REGULATORS[cfg.reg], m = MPPTS[cfg.mppt];
  const p = ['R1', 'R2', 'SW1', 'SW2', 'U5', 'U5_PINS', 'U5_SPACER', 'U19', 'BT1', 'BT2', r.ref, ...reg.parts, ...m.parts];
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.bme) p.push('U20');
  if (needs5V(cfg)) p.push('C1');
  if (needs5V(cfg) && reg.adjustable) p.push('JP2');
  if (cfg.radio === 'e28') p.push('SWAlimentacion1');
  if (r.bands && VERSIONS[cfg.ver].parts.SWE22P1) p.push('SWE22P1');
  return p;
}
