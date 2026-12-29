// Placa: xiaoWa de gargomoma (https://github.com/gargomoma/xiaoWa_pcb), versiones con Pro Micro, incluida con su permiso.
// Gerbers de EasyEDA sin FlyingProbe: pines sacados de los pads; redes del esquema 2025-11-04 y de la serigrafía.
import { tr, AE, RADIOS, REGULATORS, DIVIDERS, BUY, SAFETY, G, T, radioStep, dividerRows, GPS_Q, GPS_R } from '../common.js';

export const META = {
  id: 'xiaowa',
  name: 'xiaoWa',
  source: { label: 'gargomoma/xiaoWa_pcb', url: 'https://github.com/gargomoma/xiaoWa_pcb' },
};
export const BOOL_KEYS = ['tlv', 'gps', 'solar', 'caps', 'oled'];
export const PHOTOS = {};

const col = (x, y0, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [x, +(y0 + i * pitch).toFixed(2)]);
const PM = [3.7, -60.1, 21.7, -26.5];
const PM_PINS = [...col(5.08, -58.55, 13), ...col(20.32, -58.55, 13)];
// E22 por la cara de abajo, antena hacia arriba: 3 pads + hueco + 8 por lado; 5V en la fila derecha
const E22_Y = [-36.06, -33.52, -30.98, -28.44, -25.9, -23.36, -20.82, -18.28, -10.68, -8.14, -5.6];
const E22_PINS = [
  ...E22_Y.map(y => [0.7, y]),
  ...E22_Y.map(y => (y === -36.06 ? [24.7, y, 'GND'] : y === -33.52 || y === -30.98 ? [24.7, y, '5V'] : [24.7, y])),
];
const E80_Y = [-24.13, -22.86, -21.59, -20.32, -19.05, -17.78, -16.51, -15.24, -4.07, -2.8, -1.53];
const PARTS = {
  U2: { kind: 'promicro', rect: PM, rot: 90, direct: true, socketH: 4.9, pins: PM_PINS, label: 'nRF52840 Pro Micro' },
  R1: { kind: 'resistor', rect: [8.0, -45.35, 11.95, -43.75], side: 'B', smdPins: true, pins: [[8.57, -44.55], [11.37, -44.55]], label: tr('Divisor de batería, B+ (1004)', 'Battery divider, B+ (1004)') },
  R2: { kind: 'resistor', rect: [8.0, -42.25, 11.95, -40.65], side: 'B', smdPins: true, pins: [[8.57, -41.44], [11.37, -41.44]], label: tr('Divisor de batería, B− (1004)', 'Battery divider, B− (1004)') },
  TLV: { kind: 'sot', n: 5, rect: [13.8, -48.6, 17.2, -44.9], side: 'B', label: tr('TLV840 · supervisor de tensión', 'TLV840 · voltage supervisor') },
  Q1: GPS_Q([21.8, -45.7, 24.9, -42.3], { smdPins: true, pins: [[22.42, -42.94], [24.32, -42.94], [23.37, -44.94]] }),
  R3: GPS_R([13.9, -42.2, 17.85, -40.6], { smdPins: true, pins: [[14.48, -41.4], [17.27, -41.4]] }),
  RST: { kind: 'button', rect: [0.58, -55.6, 3.48, -51.6], rot: 90, smdPins: true, pins: [[2.03, -55.79], [2.03, -51.39]], label: 'RESET' },
  USR: { kind: 'button', rect: [21.92, -47.8, 24.82, -43.8], rot: 90, smdPins: true, pins: [[23.37, -47.98], [23.37, -43.58]], label: tr('USR · Botón de usuario', 'USR · User button') },
  SOLAR: { kind: 'mppt', variant: 'sd05', title: 'SD05CRMA', lift: 1.6, side: 'B', rot: 90, rect: [6.5, -59.9, 25.2, -49.9],
    pins: [[23.88, -58.67, 'BAT'], [23.88, -56.13, 'GND']], label: 'SD05CRMA' },
  OLED1: { kind: 'oled', rect: [1.11, -58.2, 27.81, -30.9], pins: col(2.41, -48.39, 4), label: 'OLED SSD1306 0.96"' },
};

const boost = y => ({ kind: 'boost', variant: 'hw085', rect: [1.8, -15.2, 23.6, -4.2], smdPins: true,
  pins: [[3.24, y, 'GND'], [3.24, -13.14, 'BAT'], [22.16, -5.65, '5V'], [22.16, -13.14, 'GND']], label: 'HW-085 · boost 5 V' });
const E22 = { kind: 'radio', rect: [0.7, -39.9, 24.7, -1.4], side: 'B', h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], smdPins: true, pins: E22_PINS, label: 'E22 / E22P' };

const PARTS_V1104 = {
  ...PARTS,
  U1: E22,
  E80: { kind: 'radio', rect: [4.79, -25.83, 20.79, 0.17], side: 'B', h: 3.0, pcb: 0x1d6b3c, smdPins: true,
    pins: [...E80_Y.map(y => [4.79, y]), ...E80_Y.map(y => (y === -22.86 ? [20.79, y, '3V3'] : [20.79, y]))], label: 'E80 (LR1121)' },
  BOOST: boost(-10.73),
  SW_E22: { kind: 'sjumper', rect: [16.1, -18.1, 18.45, -16.7], smdPins: true, pins: [[16.57, -17.4], [17.97, -17.4]], label: tr('Selector "E22"', '"E22" selector') },
  SW_E22P: { kind: 'sjumper', rect: [16.1, -21.55, 18.45, -20.1], smdPins: true, pins: [[16.56, -20.83], [17.96, -20.83]], label: tr('Selector "E22P"', '"E22P" selector') },
};
const PARTS_V0217 = {
  ...PARTS,
  U1: E22,
  BOOST: boost(-9.14),
  SW_SEL: { kind: 'sjumper', rect: [19.9, -22.8, 23.2, -21.4], smdPins: true, pins: [[20.38, -22.1], [21.52, -22.11], [22.67, -22.12]], label: T.selE22 },
  C1: { kind: 'cap', rect: [19.3, -19.6, 22.9, -16.7], plus: 1, smdPins: true, pins: [[19.58, -18.16, 'GND'], [22.58, -18.16, '5V']], label: T.tant },
  C2: { kind: 'mlcc', rect: [22.95, -36.65, 24.55, -33.45], rot: 90, smdPins: true, pins: [[23.75, -36.64], [23.75, -33.46]], label: tr('Condensador 100 nF', '100 nF capacitor') },
};
const PARTS_E80 = {
  ...PARTS,
  E80: { kind: 'radio', rect: [0.2, -23.75, 26.2, -7.75], h: 3.0, pcb: 0x1d6b3c, smdPins: true,
    pins: [
      ...[1.65, 2.92, 4.19, 5.46, 6.73, 8, 9.27, 10.54, 21.71, 22.98, 24.25].map(x => (x === 2.92 ? [x, -7.75, '3V3'] : [x, -7.75])),
      ...[1.65, 2.92, 4.19, 5.46, 6.73, 8, 9.27, 10.54, 21.71, 22.98, 24.25].map(x => [x, -23.75]),
    ], label: 'E80 (LR1121)' },
  C2: { kind: 'mlcc', rect: [0.98, -35.25, 2.58, -32.05], rot: 90, smdPins: true, pins: [[1.78, -35.25], [1.78, -32.06]], label: tr('Condensador 100 nF', '100 nF capacitor') },
};

export const VERSIONS = {
  v1104: { name: '2025-11-04', note: tr('2025-11-04: testeada y funcionando según el autor. Admite E22, E22P o E80.', '2025-11-04: tested and working according to the author. Takes an E22, E22P or E80.'),
    tex: 'boards/xiaowa/assets/v1104', parts: PARTS_V1104, radios: ['e22p', 'e22', 'e80'] },
  v0217: { name: '2026-02-17', note: tr('2026-02-17: entradas del boost corregidas, condensadores y selector compacto. Sin E80. El autor la marca con dudas (⁉️) en su tabla de versiones.',
    '2026-02-17: fixed boost inputs, capacitors and a compact selector. No E80. The author marks it as uncertain (⁉️) in the version table.'),
    tex: 'boards/xiaowa/assets/v0217', parts: PARTS_V0217, radios: ['e22p', 'e22'] },
  e80: { name: tr('E80 2026-04-12', 'E80 2026-04-12'), note: tr('Versión sólo para E80, sin boost (54 mm). El README del autor la da por testeada; la tabla de Gerbers, con dudas (⁉️).',
    'E80-only version, no boost (54 mm). The author\'s README lists it as tested; the Gerber table marks it as uncertain (⁉️).'),
    tex: 'boards/xiaowa/assets/e80', parts: PARTS_E80, radios: ['e80'] },
};

const RADIO = {
  e22p: RADIOS.e22p,
  e22: RADIOS.e22,
  e80: RADIOS.e80,
};
const MARK = { e22p: ['EBYTE', 'E22P-868M30S', 'SX1262'], e22: ['EBYTE', 'E22-900M30S', 'SX1262'], e80: RADIOS.e80.mark() };
const SD05 = AE('1005008971674620');

export const DEFAULTS = { ver: 'v1104', radio: 'e22p', tlv: true, gps: false, solar: false, caps: true, oled: false };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  const V = VERSIONS[cfg.ver];
  if (!V.radios.includes(cfg.radio)) cfg.radio = V.radios[0];
  return cfg;
}

const hasCaps = cfg => cfg.ver !== 'v1104';

export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIO[k]]) },
    { type: 'checks', items: [
      { key: 'tlv', label: tr('Supervisor de tensión TLV840', 'TLV840 voltage supervisor') },
      { key: 'gps', label: tr('GPS (con su MOSFET y 10 kΩ)', 'GPS (with its MOSFET and 10 kΩ)') },
      { key: 'solar', label: tr('Carga solar SD05CRMA', 'SD05CRMA solar charger') },
      ...(hasCaps(cfg) ? [{ key: 'caps', label: tr('Condensadores de filtro', 'Filter capacitors') }] : []),
      { key: 'oled', label: tr('Pantalla OLED SSD1306', 'SSD1306 OLED screen') },
    ] },
  ];
}

export function partOverrides(cfg) {
  const d = DIVIDERS.r1m, o = { R1: { text: d.c1 }, R2: { text: d.c2 } };
  if (cfg.radio === 'e80') o.E80 = { text: MARK.e80 };
  else o.U1 = { text: MARK[cfg.radio] };
  if (cfg.ver === 'v0217') o.SW_SEL = { bridge: cfg.radio === 'e22p' ? 'up' : 'down' };
  return o;
}

const radioRef = cfg => (cfg.radio === 'e80' ? 'E80' : 'U1');
const selRef = cfg => (cfg.radio === 'e80' ? null : cfg.ver === 'v0217' ? 'SW_SEL' : cfg.radio === 'e22p' ? 'SW_E22P' : 'SW_E22');
const capRefs = cfg => (!cfg.caps || !hasCaps(cfg) ? [] : cfg.ver === 'e80' ? ['C2'] : ['C1', 'C2']);

export function buildBOM(cfg) {
  const r = RADIO[cfg.radio];
  const rows = [
    { group: G.base, ref: 'U2', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro,
      note: tr('Pruébalo antes de soldarlo: algunos se venden sin bootloader.', 'Test it before soldering: some are sold without a bootloader.') },
    ...dividerRows(DIVIDERS.r1m, 'R1, R2'),
    { group: G.base, ref: 'RST, USR', name: tr('Pulsador SMD 3×4×2 mm (2 pines)', '3×4×2 mm SMD push button (2 pins)'), qty: 2, link: AE('1005004380696913'), note: tr('Reset y botón de usuario.', 'Reset and user button.') },
  ];
  if (cfg.tlv) rows.push({ group: G.base, ref: 'TLV', name: tr('Supervisor de tensión TLV840 (SOT-23-5)', 'TLV840 voltage supervisor (SOT-23-5)'), qty: 1, link: AE('1005009355692739'),
    note: tr('Opcional: sólo arranca con tensión de batería suficiente. Útil en nodos desatendidos.', 'Optional: only boots with enough battery voltage. Useful for unattended nodes.') });
  const caps = capRefs(cfg);
  if (caps.includes('C1')) rows.push({ group: G.base, ref: 'C1', name: tr('Condensador de tántalo 100 µF 10 V', '100 µF 10 V tantalum capacitor'), qty: 1, link: AE('4000558813340'), note: T.polarized });
  if (caps.includes('C2')) rows.push({ group: G.base, ref: 'C2', name: tr('Condensador 100 nF 1206', '100 nF 1206 capacitor'), qty: 1, link: AE('1005005691620040'), note: '' });
  rows.push({ group: G.radio, ref: radioRef(cfg), name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: T.ant, qty: 1, link: null, note: T.essential });
  if (cfg.radio !== 'e80') rows.push({ group: G.reg, ref: 'BOOST', name: REGULATORS.hw085.name, qty: 1, link: AE('1005007592845254'),
    note: tr('Ajustado a 5 V antes de montarlo.', 'Set to 5 V before fitting it.') });
  if (cfg.gps) rows.push(
    { group: G.gps, ref: '—', name: tr('Módulo GPS UART', 'UART GPS module'), qty: 1, link: BUY.gps, note: tr('Cableado a GPS_RX, GPS_TX, 3.3V y GPS_GND.', 'Wired to GPS_RX, GPS_TX, 3.3V and GPS_GND.') },
    { group: G.gps, ref: 'Q1', name: tr('MOSFET SI2312 (SOT-23)', 'SI2312 MOSFET (SOT-23)'), qty: 1, link: AE('1005004676217612'), note: tr('Corta la masa del GPS.', 'Switches the GPS ground.') },
    { group: G.gps, ref: 'R3', name: tr('Resistencia 10 kΩ (103)', '10 kΩ resistor (103)'), qty: 1, link: BUY.res1206, note: tr('Mantiene el MOSFET apagado al arrancar.', 'Keeps the MOSFET off at boot.') },
  );
  if (cfg.solar) rows.push({ group: G.solar, ref: 'SOLAR', name: 'SD05CRMA', qty: 1, link: SD05, note: tr('Cargador para panel solar pequeño.', 'Charger for a small solar panel.') });
  if (cfg.oled) rows.push({ group: G.opt, ref: 'OLED1', name: tr('Pantalla OLED SSD1306 I2C 0.96"', '0.96" I2C SSD1306 OLED screen'), qty: 1, link: BUY.oled,
    note: tr('Con cinta aislante debajo.', 'With insulating tape underneath.') });
  rows.push({ group: G.power, ref: '—', name: T.bat1s, qty: 1, link: null, note: tr('A B+ y B− (conector JST PH 2.0 opcional).', 'To B+ and B− (optional JST PH 2.0 connector).') });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIO[cfg.radio], d = DIVIDERS.r1m, sel = selRef(cfg), caps = capRefs(cfg);
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('Primero la radio y el Pro Micro; después las resistencias y el resto de componentes. Comprueba que el Pro Micro arranca antes de soldarlo.',
    'First the radio and the Pro Micro; then the resistors and the other parts. Check that the Pro Micro boots before soldering it.'),
    warn: [SAFETY] });
  add(radioStep(r, radioRef(cfg), { side: cfg.ver === 'e80' ? 'T' : 'B', photo: undefined }));
  add({ title: 'Pro Micro nRF52840', targets: ['U2'],
    text: tr('Suelda el Pro Micro por la cara de arriba con el USB-C hacia el borde inferior.', 'Solder the Pro Micro on the top side with the USB-C towards the bottom edge.'),
    warn: [cfg.ver === 'e80'
      ? tr('Corta las patas a ras por la cara de abajo: ahí van montadas otras piezas.', 'Trim the legs flush on the bottom side: other parts are mounted there.')
      : tr('La radio ya está soldada por debajo y tapa parte de los agujeros: recorta los pines ANTES de meterlos para que no asomen por abajo, y suelda desde arriba con poco estaño.', 'The radio is already soldered underneath and covers some of the holes: trim the pins BEFORE inserting them so they do not stick out below, and solder from the top with little solder.')],
    tips: [tr('Para cargar más deprisa puedes unir los pads "boost" de debajo del Pro Micro, antes de montarlo.', 'For faster charging you can bridge the "boost" pads under the Pro Micro, before mounting it.')] });
  add({ title: tr('Pasivos de la cara de abajo', 'Bottom-side passives'), side: 'B', targets: ['R1', 'R2', ...(cfg.tlv ? ['TLV'] : []), ...(cfg.gps ? ['Q1', 'R3'] : [])],
    text: tr(`Suelda el divisor de batería (dos de ${d.r1})`, `Solder the battery divider (two ${d.r1})`)
      + (cfg.tlv ? tr(', el supervisor TLV840', ', the TLV840 supervisor') : '') + (cfg.gps ? tr(', el MOSFET del GPS y su resistencia de 10 kΩ', ', the GPS MOSFET and its 10 kΩ resistor') : '') + '.' });
  if (sel) add({ title: T.selE22, targets: [sel],
    text: cfg.ver === 'v0217'
      ? tr(`Une con estaño el pad central con el del lado "${cfg.radio === 'e22p' ? 'E22P' : 'E22'}". Sólo ese lado.`, `Bridge the centre pad to the "${cfg.radio === 'e22p' ? 'E22P' : 'E22'}" side. That side only.`)
      : tr(`Une con estaño los dos pads marcados "${cfg.radio === 'e22p' ? 'E22P' : 'E22'}". Deja abiertos los otros.`, `Bridge the two pads marked "${cfg.radio === 'e22p' ? 'E22P' : 'E22'}". Leave the others open.`) });
  if (caps.length) add({ title: tr('Condensadores', 'Capacitors'), targets: caps,
    text: cfg.ver === 'e80' ? tr('Suelda el condensador de 100 nF.', 'Solder the 100 nF capacitor.')
      : tr('Suelda el tántalo de 100 µF y el condensador de 100 nF.', 'Solder the 100 µF tantalum and the 100 nF capacitor.'),
    warn: caps.includes('C1') ? [tr('El tántalo tiene polaridad: la banda (+) va hacia la derecha, hacia el borde de la placa. Al revés se quema.', 'The tantalum is polarised: the band (+) goes to the right, towards the board edge. Reversed, it burns.')] : [] });
  if (cfg.radio !== 'e80') add({ title: tr('Boost HW-085', 'HW-085 boost'), targets: ['BOOST'],
    text: tr('Con el módulo suelto, ajústalo a 5 V y mídelo. Después suéldalo en su hueco de arriba (IN a la izquierda, OUT a la derecha).', 'With the module loose, set it to 5 V and measure it. Then solder it in its place at the top (IN on the left, OUT on the right).'),
    warn: [tr('Si no está a 5 V puedes quemar la radio.', 'If it is not at 5 V you can burn the radio.')] });
  add({ title: tr('Pulsadores RESET y USR', 'RESET and USR buttons'), targets: ['RST', 'USR'], text: tr('Suelda los dos pulsadores SMD.', 'Solder the two SMD buttons.') });
  if (cfg.solar) add({ title: tr('Cargador solar SD05CRMA', 'SD05CRMA solar charger'), side: 'B', targets: ['SOLAR'],
    text: tr('Suelda el SD05CRMA por la cara de abajo, con sus pads B+ y B− sobre los de la placa. El panel va a las entradas del módulo.', 'Solder the SD05CRMA on the bottom side, its B+ and B− pads over the board\'s. The panel goes to the module inputs.'),
    warn: [tr('Aíslalo de las patas del Pro Micro que quedan debajo (cinta Kapton).', 'Insulate it from the Pro Micro legs underneath (Kapton tape).')] });
  if (cfg.gps) add({ title: tr('Cablear el GPS', 'Wire up the GPS'), side: 'B',
    text: tr('TX del GPS a GPS_RX, RX del GPS a GPS_TX, VCC a 3.3V y GND al punto GPS_GND (junto a Q1), no a la masa de la placa.', 'GPS TX to GPS_RX, GPS RX to GPS_TX, VCC to 3.3V and GND to the GPS_GND point (next to Q1), not to the board ground.') });
  if (cfg.oled) add({ title: tr('Pantalla OLED', 'OLED screen'), targets: ['OLED1'],
    text: tr('Conecta la OLED SSD1306 a los 4 agujeros I2C (GND, 3.3V, SCL, SDA).', 'Connect the SSD1306 OLED to the 4 I2C holes (GND, 3.3V, SCL, SDA).'),
    warn: [tr('Comprueba el orden de VCC y GND de tu pantalla y pon cinta aislante debajo para evitar cortos.', 'Check the VCC and GND order of your screen and put insulating tape underneath to avoid shorts.')] });
  add({ title: tr('Antena, firmware y primer encendido', 'Antenna, firmware and first power-on'),
    text: tr('Conecta la antena antes de alimentar la placa y flashea la variante "ProMicro DIY".', 'Connect the antenna before powering the board and flash the "ProMicro DIY" variant.'),
    warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = [radioRef(cfg), 'U2', 'R1', 'R2', 'RST', 'USR', ...capRefs(cfg)];
  if (selRef(cfg)) p.push(selRef(cfg), 'BOOST');
  if (cfg.tlv) p.push('TLV');
  if (cfg.gps) p.push('Q1', 'R3');
  if (cfg.solar) p.push('SOLAR');
  if (cfg.oled) p.push('OLED1');
  return p;
}
