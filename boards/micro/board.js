// Placa: Albatastic Micro (https://github.com/sqtactical/PCB-Albatastic-micro)
// Coordenadas en mm del Gerber de KiCad. El E22 ocupa toda la cara de arriba; el Pro Micro va por abajo.
import { tr, RADIOS, BANDS, DIVIDERS, BUY, SAFETY, G, T, proMicroSteps, radioStep, dividerRows, GPS_Q, GPS_R, gpsRows, gpsSteps } from '../common.js';

export const META = {
  id: 'micro',
  name: 'Albatastic Micro',
  source: { label: 'sqtactical/PCB-Albatastic-micro', url: 'https://github.com/sqtactical/PCB-Albatastic-micro' },
};
export const BOOL_KEYS = ['socket', 'tlv', 'reset', 'gps'];
export const PHOTOS = {};

const row = (x0, y, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [+(x0 + i * pitch).toFixed(2), y]);
const PM = [130.68, -111.1, 164.28, -93.01];
const PARTS = {
  U1: { kind: 'radio', rect: [126.38, -114.76, 164.88, -90.76], h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label: 'E22 / E22P' },
  U5_PINS: { kind: 'maleHeaders', rect: PM, side: 'B', pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rect: PM, side: 'B', pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, side: 'B', pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect: PM, side: 'B', rot: 180, label: tr('nRF52840 Pro Micro (cara de abajo)', 'nRF52840 Pro Micro (bottom side)'),
    pins: [...row(132.24, -94.39, 13), ...row(134.76, -109.72, 9)] },
  R1: { kind: 'resistor', rect: [126.7, -96.6, 128.3, -93.4], side: 'B', rot: 90, label: tr('Divisor batería (1004)', 'Battery divider (1004)') },
  R2: { kind: 'resistor', rect: [126.7, -101.6, 128.3, -98.4], side: 'B', rot: 90, label: tr('Divisor batería (6803)', 'Battery divider (6803)') },
  TLV: { kind: 'sot', rect: [146.6, -93.2, 150.6, -90.2], side: 'B', label: tr('TLV840 · supervisor de tensión', 'TLV840 · voltage supervisor') },
  SW1: { kind: 'button', rect: [152.25, -92.95, 156.25, -90.05], side: 'B', label: 'RST · Reset' },
  SWE22P1: { kind: 'sjumper', rect: [126.85, -113.0, 128.15, -110.0], side: 'B', smdPins: true,
    pins: [[127.5, -110.55], [127.5, -111.5], [127.5, -112.45]], label: T.selE22 },
};
// V1.1: GPS por pads con su MOSFET y 10 kΩ, junto al borde de abajo
const PARTS_V11 = {
  ...PARTS,
  Q1: GPS_Q([146.9, -115.2, 150.1, -111.8], { smdPins: true, pins: [[149.45, -114.64], [147.55, -114.64], [148.5, -112.36]] }),
  R3: GPS_R([142.4, -114.8, 145.6, -113.2]),
};

export const VERSIONS = {
  v11: { name: 'V1.1', note: tr('V1.1: añade plano de GND continuo para mejorar RF y ruido, y pads de GPS con su MOSFET. En fase de testeo.',
    'V1.1: adds a continuous GND plane to improve RF and noise, and GPS pads with their MOSFET. Being tested.'),
    tex: 'boards/micro/assets/v11', parts: PARTS_V11, radios: ['e22p', 'e22'], gps: true },
  v10: { name: tr('V1.0 (estable)', 'V1.0 (stable)'), note: tr('V1.0: estable y testeada con éxito.', 'V1.0: stable and successfully tested.'),
    tex: 'boards/micro/assets/v10', parts: PARTS, radios: ['e22p', 'e22'] },
};

export const DEFAULTS = { ver: 'v11', radio: 'e22p', band: 'b', div: 'r680k', socket: false, tlv: true, reset: true, gps: false };
const GPS_PADS = tr('GPS (GND, RX, TX, 3.3V) del borde de abajo', 'GPS (GND, RX, TX, 3.3V) along the bottom edge');

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].gps) cfg.gps = false;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = 'e22p';
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  return cfg;
}

export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: T.bandField, type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]) },
    { key: 'div', label: T.dividerField, type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'socket', label: T.socketOpt },
      { key: 'tlv', label: tr('Supervisor de tensión TLV840', 'TLV840 voltage supervisor') },
      { key: 'reset', label: T.resetStep },
      ...(V.gps ? [{ key: 'gps', label: tr('GPS (con su MOSFET y 10 kΩ)', 'GPS (with its MOSFET and 10 kΩ)') }] : []),
    ] },
  ];
}

export function partOverrides(cfg) {
  const d = DIVIDERS[cfg.div];
  // serigrafía: "E22P" arriba, "E22 / E22P-433" abajo
  return { R1: { text: d.c1 }, R2: { text: d.c2 }, U1: { text: RADIOS[cfg.radio].mark(cfg.band) }, SWE22P1: { bridge: cfg.band === 'a' ? 'up' : 'down' } };
}

export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const rows = [
    { group: G.base, ref: 'U5', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro, note: '' },
    { group: G.base, ref: 'U5', name: tr('Tiras de pines macho 2,54 mm (13 + 9)', '2.54 mm male header strips (13 + 9)'), qty: 2, link: null, note: T.comesWithPM },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U5', name: tr('Tiras de pines hembra 2,54 mm (zócalo)', '2.54 mm female header strips (socket)'), qty: 2, link: null,
    note: tr('Opcional: Pro Micro desmontable. Suma altura.', 'Optional: removable Pro Micro. Adds height.') });
  rows.push(...dividerRows(d, 'R1, R2'));
  if (cfg.tlv) rows.push({ group: G.base, ref: 'TLV', name: tr('Supervisor de tensión TLV840 (SOT-23-5)', 'TLV840 voltage supervisor (SOT-23-5)'), qty: 1, link: null,
    note: tr('Opcional: reinicio limpio si cae la tensión.', 'Optional: clean reset if the voltage drops.') });
  if (cfg.reset) rows.push({ group: G.base, ref: 'SW1', name: T.resetBtn, qty: 1, link: BUY.button, note: T.optional });
  if (cfg.gps) rows.push(...gpsRows(GPS_PADS));
  rows.push(
    { group: G.radio, ref: 'U1', name: `${r.name} (${BANDS[cfg.band].name})`, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: T.ant, qty: 1, link: null, note: T.essential },
    { group: G.power, ref: '—', name: T.bat1s, qty: 1, link: null, note: T.batPads },
  );
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('La Micro sigue el orden de la Compact: primero el E22 arriba, luego el selector y el Pro Micro por abajo.',
    'The Micro follows the Compact\'s order: first the E22 on top, then the selector and the Pro Micro underneath.'),
    warn: [tr('Conecta SIEMPRE la antena antes de encender: transmitir sin antena destruye el amplificador del E22.',
      'ALWAYS connect the antenna before powering on: transmitting without an antenna destroys the E22\'s amplifier.')] });
  add(radioStep(r, 'U1'));
  add({ title: T.selE22, side: 'B', targets: ['SWE22P1'],
    text: cfg.band === 'a'
      ? tr('Por la cara de abajo, une con un punto de estaño el pad central con el de abajo ("E22 / E22P-433").', 'On the bottom side, bridge the centre pad to the lower one ("E22 / E22P-433") with a dot of solder.')
      : tr('Por la cara de abajo, une con un punto de estaño el pad central con el de arriba ("E22P").', 'On the bottom side, bridge the centre pad to the upper one ("E22P") with a dot of solder.') });
  S.push(...proMicroSteps(cfg, {
    side: 'B', rows: '13 + 9', boardName: 'Albatastic',
    usb: tr('hacia el borde derecho (flecha USBC de la serigrafía)', 'towards the right edge (USBC arrow on the silkscreen)'),
    underWarn: T.e22Above,
    tips: [T.pinTrick],
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));
  add({ title: tr('Pasivos de la cara de abajo', 'Bottom-side passives'), side: 'B', targets: ['R1', 'R2', ...(cfg.tlv ? ['TLV'] : []), ...(cfg.reset ? ['SW1'] : [])],
    text: tr(`Suelda el divisor (${d.r1} en el pad 1004 y ${d.r2} en el 6803)`, `Solder the divider (${d.r1} on the 1004 pad and ${d.r2} on the 6803 one)`)
      + (cfg.tlv ? tr(', el supervisor TLV840', ', the TLV840 supervisor') : '') + (cfg.reset ? tr(' y el botón de reset', ' and the reset button') : '') + '.' });
  if (cfg.gps) gpsSteps(GPS_PADS).forEach(add);
  add({ title: T.powerMon, side: 'B',
    text: tr('Batería directa o 5 V regulados: positivo al pad 5V y negativo a GND. Para medir la batería, su positivo va al pad BAT. Si alimentas todo con la batería, suelda el pequeño jumper previsto para ello.',
      'Direct battery or regulated 5 V: positive to the 5V pad and negative to GND. To measure the battery, its positive goes to the BAT pad. If everything runs from the battery, solder the small jumper provided for that.'),
    warn: [T.noOneWatt] });
  add({ title: T.finalCheck, text: tr('Conecta la antena, enciende el nodo y comprueba que el firmware arranca y lee la batería.', 'Connect the antenna, power on the node and check that the firmware boots and reads the battery.'), warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['U1', 'U5', 'U5_PINS', 'U5_SPACER', 'R1', 'R2', 'SWE22P1'];
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.tlv) p.push('TLV');
  if (cfg.reset) p.push('SW1');
  if (cfg.gps) p.push('Q1', 'R3');
  return p;
}
