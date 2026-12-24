// Placa: AlbaPipe (https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node)
// Nodo solar Meshtastic alargado (tubo PVC Ø50): E22/E22P, Pro Micro nRF52840, MPPT CN3791, 2 boosts HW-085 y 1S3P 18650.
// Coordenadas en mm del Gerber de EasyEDA. Cara de arriba: electrónica; cara de abajo: boosts, INA3221, baterías 2 y 3.
import { tr, AE, RADIOS, BUY, SAFETY, G, T, proMicroSteps, radioStep, GPS_Q, GPS_R } from '../common.js';

export const META = {
  id: 'albapipe',
  name: 'AlbaPipe',
  source: { label: 'miguelleonmanzano/Albapipe-Meshtastic-Node', url: 'https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node' },
};
export const BOOL_KEYS = ['socket', 'wd', 'tlv', 'ina', 'bme', 'gps', 'bms', 'divider', 'cells'];
export const PHOTOS = {};

const row = (x0, y, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [+(x0 + i * pitch).toFixed(2), y]);
const col = (x, y0, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [x, +(y0 - i * pitch).toFixed(2)]);

const RADIO_PINS = [...[19.57, 22.11, 24.65, 27.19, 29.73, 32.27, 34.81, 37.35, 44.95, 47.49, 50.03].flatMap(y => [[58.87, y], [82.87, y]])];
const PM = [51.02, -4.3, 84.62, 13.7];

const PARTS = {
  // ---- cara de arriba ----
  E22: { kind: 'radio', rect: [58.37, 18.5, 83.37, 51.2], h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], smdPins: true, pins: RADIO_PINS, label: 'E22 / E22P' },
  SELP: { kind: 'sjumper', rect: [53.5, 47.2, 55.2, 50.1], smdPins: true, pins: [[54.36, 49.24], [54.36, 48.04]], label: tr('Selector E22P', 'E22P selector') },
  SELE: { kind: 'sjumper', rect: [53.5, 37.2, 55.2, 40.1], smdPins: true, pins: [[54.36, 39.21], [54.36, 38.01]], label: tr('Selector E22', 'E22 selector') },
  RESET: { kind: 'button', rect: [53.88, 76.71, 57.88, 79.51], pins: [[52.63, 78.11], [59.13, 78.11]], label: 'RESET' },
  BTN_USER: { kind: 'button', rect: [78.01, 76.71, 82.01, 79.51], pins: [[76.76, 78.11], [83.26, 78.11]], label: 'BTN_USER' },
  SOLAR_SWITCH: { kind: 'switch', rect: [52.53, 59.44, 59.23, 72.14], rot: 90, pins: col(55.88, 70.59, 3, 4.8).map(([x, y]) => [x, +y.toFixed(2)]), label: tr('Interruptor solar', 'Solar switch') },
  BATT_SWITCH: { kind: 'switch', rect: [76.15, 59.44, 82.85, 72.14], rot: 90, pins: col(79.5, 70.59, 3, 4.8).map(([x, y]) => [x, +y.toFixed(2)]), label: tr('Interruptor de batería / nodo', 'Battery / node switch') },
  C2_NO_ESR: { kind: 'ecapRadial', rect: [62.57, 57.75, 73.57, 68.75], dia: 10, h: 16, pins: [[65.57, 63.25], [70.57, 63.25]], label: tr('C2_NO_ESR · 1000 µF (+ a la izquierda)', 'C2_NO_ESR · 1000 µF (+ on the left)') },
  C1_NO_ESR: { kind: 'ecapRadial', rect: [72.35, -35.6, 83.35, -24.6], dia: 10, h: 16, pins: [[75.35, -30.1], [80.35, -30.1]], label: tr('C1_NO_ESR · 1000 µF (+ a la izquierda)', 'C1_NO_ESR · 1000 µF (+ on the left)') },
  C2: { kind: 'bead', polar: true, rect: [54.1, 19.45, 57.4, 24.25], pins: [[55.75, 24.39], [55.75, 19.31]], label: tr('C2 · 470 µF (+ hacia la antena)', 'C2 · 470 µF (+ towards the antenna)') },
  C4: { kind: 'bead', rect: [50.65, 19.45, 53.95, 24.25], pins: [[52.3, 24.39], [52.3, 19.31]], label: 'C4 · 10 µF' },
  SMA: { kind: 'sma', rect: [64.62, 78.08, 71.02, 84.48], pins: [[67.82, 81.28], [65.28, 78.74], [70.36, 78.74], [65.28, 83.82], [70.36, 83.82]], label: tr('ANTENNA · SMA acodado KH-SMA-P-8496-T', 'ANTENNA · KH-SMA-P-8496-T right-angle SMA') },
  CON_SOLAR: { kind: 'terminal', rect: [53.13, -215.45, 63.28, -207.5], pins: [[55.63, -210.57], [60.71, -210.57]], label: tr('CON_SOLAR · panel solar (+ −)', 'CON_SOLAR · solar panel (+ −)') },
  CON_BATTERY: { kind: 'terminal', rect: [72.25, -215.45, 82.4, -207.5], pins: [[74.8, -210.57], [79.88, -210.57]], label: tr('CON_BATTERY · batería (+ −)', 'CON_BATTERY · battery (+ −)') },
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rect: PM, pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect: PM, label: 'nRF52840 Pro Micro', pins: [...row(52.58, 12.32, 13), ...row(52.58, -2.92, 13)] },
  U1: { kind: 'dip', title: 'ATtiny13A', rect: [52.8, -18.6, 62.8, -8.3], pins: [[53.98, -9.65], [53.98, -12.19], [53.98, -14.73], [53.98, -17.27], [61.6, -9.65], [61.6, -12.19], [61.6, -14.73], [61.6, -17.27]],
    label: tr('U1 · ATtiny13A (watchdog, DIP-8)', 'U1 · ATtiny13A (watchdog, DIP-8)') },
  TLV: { kind: 'sot', n: 6, rect: [77.1, -12.1, 80.9, -8.2], smdPins: true, pins: [[78.04, -9.06], [79.94, -9.06], [78.04, -11.26], [78.99, -11.26], [79.94, -11.26]],
    label: tr('U5 · TLV840 (supervisor)', 'U5 · TLV840 (supervisor)') },
  RBP: { kind: 'resistor', rect: [77.0, -16.1, 82.0, -14.4], smdPins: true, pins: [[78.02, -15.24], [80.98, -15.24]], label: tr('B+ · 1 MΩ (divisor)', 'B+ · 1 MΩ (divider)') },
  RBM: { kind: 'resistor', rect: [77.0, -21.7, 82.0, -20.0], smdPins: true, pins: [[78.02, -20.83], [80.98, -20.83]], label: tr('B− · 1 MΩ (divisor)', 'B− · 1 MΩ (divider)') },
  C3: { kind: 'mlcc', rect: [53.7, -24.9, 58.8, -23.1], smdPins: true, pins: [[54.67, -24], [57.85, -24]], label: tr('C3 · 100 nF (reset ATtiny)', 'C3 · 100 nF (ATtiny reset)') },
  R3: { kind: 'resistor', rect: [53.68, -32.47, 58.84, -30.77], text: '103', smdPins: true, pins: [[54.78, -31.62], [57.74, -31.62]], label: tr('R3 · 10 kΩ (reset ATtiny)', 'R3 · 10 kΩ (ATtiny reset)') },
  R2: GPS_R([64.35, -29.68, 69.51, -27.98], { side: 'T', label: tr('R2 · 10 kΩ del GPS (103)', 'R2 · GPS 10 kΩ (103)'), smdPins: true, pins: [[65.45, -28.83], [68.41, -28.83]] }),
  Q1: GPS_Q([65.4, -36.4, 69.2, -32.4], { side: 'T', smdPins: true, pins: [[66.36, -33.42], [68.26, -33.42], [67.31, -35.42]] }),
  GPS: { kind: 'gps', variant: 'neo6m', rect: [54.99, -76.8, 80.99, -40.8], pins: row(64.01, -41.78, 4), label: 'U6 · GPS GY-NEO6MV2' },
  BME: { kind: 'bme', rect: [51.1, -94.29, 65.45, -78.08], pins: col(53.21, -79.88, 6), label: tr('U20 · BME280', 'U20 · BME280') },
  MPPT: { kind: 'mppt', variant: 'cn3791', title: 'CN3791 MPPT', rect: [65.4, -122.1, 84.54, -77.94], lift: 2.5, pins: col(66.68, -91.98, 4), label: 'CN3791 MPPT' },
  BATT1: { kind: 'holder', rect: [57.4, -205.04, 78.0, -127.95], pins: [[67.69, -125.18], [67.69, -207.81]], label: tr('BATT1 · portapilas 18650', 'BATT1 · 18650 holder') },
  BMS1: { kind: 'bms', rect: [52.3, -197.5, 57.5, -157.5], smdPins: true, pins: [[54.58, -161.86], [54.58, -173.26], [54.58, -181.86], [54.58, -193.26]], label: 'BMS1 · BMS 1S' },
  F1: { kind: 'resistor', rect: [52.25, -147.17, 55.45, -137.57], rot: 90, text: 'F', smdPins: true, pins: [[53.85, -139.77], [53.85, -144.97]], label: tr('F1 · fusible (BATT1)', 'F1 · fuse (BATT1)') },
  // ---- cara de abajo ----
  F2: { kind: 'resistor', rect: [80.7, -59.5, 83.9, -51.5], rot: 90, text: 'F', side: 'B', smdPins: true, pins: [[82.3, -52.9], [82.3, -58.1]], label: tr('F2 · fusible (BATT2)', 'F2 · fuse (BATT2)') },
  F3: { kind: 'resistor', rect: [80.06, -148.8, 83.26, -141.3], rot: 90, text: 'F', side: 'B', smdPins: true, pins: [[81.66, -142.43], [81.66, -147.63]], label: tr('F3 · fusible (BATT3)', 'F3 · fuse (BATT3)') },
  E22_BOOST: { kind: 'boost', variant: 'hw085', title: 'BOOST E22', rect: [62.42, 22.95, 73.55, 45.05], side: 'B', lift: 0, pins: [[64.33, 24.57], [71.82, 24.57], [68.41, 43.5], [71.82, 43.5]], label: tr('E22_BOOST · HW-085', 'E22_BOOST · HW-085') },
  GPS_BOOST: { kind: 'boost', variant: 'hw085', title: 'BOOST GPS', rect: [62.42, 45.4, 73.55, 67.55], side: 'B', lift: 0, pins: [[64.33, 47.05], [71.82, 47.05], [69.41, 65.98], [71.82, 65.98]], label: tr('GPS_BOOST · HW-085', 'GPS_BOOST · HW-085') },
  C1: { kind: 'bead', rect: [74.12, 38.62, 77.42, 43.42], side: 'B', pins: [[75.77, 43.56], [75.77, 38.48]], label: 'C1 · 100 nF' },
  C5: { kind: 'bead', rect: [74.26, 30.38, 77.56, 35.18], side: 'B', pins: [[75.91, 35.32], [75.91, 30.24]], label: 'C5 · 10 µF' },
  INA: { kind: 'ina219', rect: [55.24, -25.52, 80.74, -2.52], side: 'B', pins: row(61.98, -23.62, 6), label: tr('INA219 (monitor de corriente)', 'INA219 (current monitor)') },
  BATT2: { kind: 'holder', rect: [57.4, -113.72, 78.0, -36.63], side: 'B', rot: 180, pins: [[67.69, -33.87], [67.69, -116.5]], label: tr('BATT2 · portapilas 18650', 'BATT2 · 18650 holder') },
  BATT3: { kind: 'holder', rect: [57.4, -205.04, 78.0, -127.95], side: 'B', rot: 180, pins: [[67.69, -125.18], [67.69, -207.81]], label: tr('BATT3 · portapilas 18650', 'BATT3 · 18650 holder') },
  BMS2: { kind: 'bms', rect: [78.0, -104.5, 83.5, -64.5], side: 'B', smdPins: true, pins: [[80.8, -68.51], [80.8, -79.91], [80.8, -88.51, 'GND'], [80.8, -99.91]], label: 'BMS2 · BMS 1S' },
  BMS3: { kind: 'bms', rect: [78.6, -203, 84.1, -163], side: 'B', smdPins: true, pins: [[81.44, -167.06], [81.44, -178.46], [81.44, -187.06, 'GND'], [81.44, -198.46]], label: 'BMS3 · BMS 1S' },
};

export const VERSIONS = {
  v22: {
    name: 'V2.2',
    note: tr('V2.2: testeada (abril 2026). Con el watchdog ATtiny, el TLV840, el INA219 y dos boosts independientes. La V3 (en pruebas) corrige los dos fallos no críticos.',
      'V2.2: tested (April 2026). With the ATtiny watchdog, the TLV840, the INA219 and two independent boosts. V3 (in testing) fixes the two non-critical faults.'),
    tex: 'boards/albapipe/assets/v22',
    parts: PARTS,
    radios: ['e22p', 'e22'],
  },
};

export const BATS = {
  b1: { name: tr('1 batería', '1 cell'), n: 1 },
  b2: { name: tr('2 baterías', '2 cells'), n: 2 },
  b3: { name: tr('3 baterías (1S3P)', '3 cells (1S3P)'), n: 3 },
};
const BAT_REF = ['BATT1', 'BATT2', 'BATT3'], FUSE_REF = ['F1', 'F2', 'F3'], BMS_REF = ['BMS1', 'BMS2', 'BMS3'];

export const DEFAULTS = { ver: 'v22', radio: 'e22p', bat: 'b3', socket: false, wd: true, tlv: true, ina: true, bme: false, gps: false, bms: true, divider: true, cells: true };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = 'e22p';
  if (!BATS[cfg.bat]) cfg.bat = 'b3';
  return cfg;
}

export function form(cfg) {
  return [
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: VERSIONS[cfg.ver].note },
    { key: 'radio', label: 'Radio', type: 'cards', options: VERSIONS[cfg.ver].radios.map(k => [k, RADIOS[k]]) },
    { key: 'bat', label: tr('Baterías 18650', '18650 cells'), type: 'seg', options: Object.entries(BATS).map(([k, b]) => [k, b.name]) },
    { type: 'checks', items: [
      { key: 'socket', label: T.socketOpt },
      { key: 'wd', label: tr('Watchdog ATtiny13A (con su 10 kΩ y 100 nF)', 'ATtiny13A watchdog (with its 10 kΩ and 100 nF)') },
      { key: 'tlv', label: tr('Supervisor de tensión TLV840', 'TLV840 voltage supervisor') },
      { key: 'ina', label: tr('Monitor de corriente INA219', 'INA219 current monitor') },
      { key: 'divider', label: tr('Divisor de batería (2 × 1 MΩ)', 'Battery divider (2 × 1 MΩ)') },
      { key: 'bms', label: tr('BMS 1S en cada batería', 'A 1S BMS on each cell') },
      { key: 'gps', label: tr('GPS GY-NEO6MV2 (con su boost, MOSFET y 10 kΩ)', 'GY-NEO6MV2 GPS (with its boost, MOSFET and 10 kΩ)') },
      { key: 'bme', label: tr('Sensor BME280', 'BME280 sensor') },
      { key: 'cells', label: tr('Mostrar las baterías en 3D', 'Show the cells in 3D') },
    ] },
  ];
}

export function partOverrides(cfg) {
  const r = RADIOS[cfg.radio];
  // 868 MHz: E22P-868M30S o E22-900M30S (en common.js, la marca 'a' del E22)
  return { E22: { text: r.mark(cfg.radio === 'e22' ? 'a' : 'b') }, RBP: { text: '1004' }, RBM: { text: '1004' } };
}

const n = cfg => BATS[cfg.bat].n;

export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio];
  const rows = [
    { group: G.base, ref: 'U5', name: 'nRF52840 Pro Micro', qty: 1, link: BUY.promicro, note: tr('Obligatorio. Va en la huella PROMICRO; se recomienda zócalo.', 'Required. Goes on the PROMICRO footprint; a socket is recommended.') },
    { group: G.base, ref: 'U5', name: tr('Tiras de pines macho 2,54 mm (13 + 13)', '2.54 mm male header strips (13 + 13)'), qty: 2, link: null, note: T.comesWithPM },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U5', name: tr('Tiras de pines hembra 2,54 mm (zócalo)', '2.54 mm female header strips (socket)'), qty: 2, link: null,
    note: tr('Recomendado: permite cambiar el MCU sin desoldar.', 'Recommended: lets you swap the MCU without desoldering.') });
  rows.push(
    { group: G.base, ref: 'RESET, BTN_USER', name: tr('Pulsadores TC-1101T-C-B-B', 'TC-1101T-C-B-B push buttons'), qty: 2, link: BUY.button, note: tr('Reset y botón de usuario.', 'Reset and user button.') },
    { group: G.base, ref: 'SOLAR_SWITCH, BATT_SWITCH', name: 'SS12D10-ZG5', qty: 2, link: BUY.switch, note: tr('Interruptor solar y de nodo.', 'Solar and node switches.') },
    { group: G.base, ref: 'C1_NO_ESR, C2_NO_ESR', name: tr('Electrolítico 1000 µF', '1000 µF electrolytic'), qty: 2, link: null, note: T.polarized },
    { group: G.base, ref: 'C2', name: tr('Condensador de tántalo 470 µF (paso 5,08 mm)', '470 µF tantalum capacitor (5.08 mm pitch)'), qty: 1, link: null, note: tr('Polarizado. Estabiliza los 5 V del E22 (valor del esquema V2.1).', 'Polarized. Stabilizes the E22 5 V rail (value from the V2.1 schematic).') },
    { group: G.base, ref: 'C4, C5', name: tr('Condensador 10 µF (paso 5,08 mm)', '10 µF capacitor (5.08 mm pitch)'), qty: 2, link: null, note: tr('A la salida y a la entrada de E22_BOOST (valor del esquema V2.1).', 'At the output and input of E22_BOOST (value from the V2.1 schematic).') },
    { group: G.base, ref: 'C1', name: tr('Condensador 100 nF (paso 5,08 mm)', '100 nF capacitor (5.08 mm pitch)'), qty: 1, link: null, note: tr('A la entrada de E22_BOOST (valor del esquema V2.1).', 'At the input of E22_BOOST (value from the V2.1 schematic).') },
    { group: G.base, ref: 'SMA', name: tr('Conector SMA KH-SMA-P-8496-T', 'KH-SMA-P-8496-T SMA connector'), qty: 1, link: null, note: tr('Para la antena externa.', 'For the external antenna.') },
    { group: G.base, ref: 'CON_SOLAR, CON_BATTERY', name: 'PA001-2P', qty: 2, link: null, note: tr('Conectores de panel solar y de batería.', 'Solar panel and battery connectors.') },
  );
  if (cfg.divider) rows.push({ group: G.base, ref: 'B+, B−', name: tr('Resistencia 1206 1 MΩ (1004)', '1206 resistor 1 MΩ (1004)'), qty: 2, link: BUY.res1206, note: T.dividerNote });
  if (cfg.wd) rows.push(
    { group: G.opt, ref: 'U1', name: 'ATtiny13A-PU (DIP-8)', qty: 1, link: null, note: tr('Watchdog externo. Hay que programarlo.', 'External watchdog. It must be programmed.') },
    { group: G.opt, ref: 'R3', name: tr('Resistencia 1206 10 kΩ (103)', '1206 resistor 10 kΩ (103)'), qty: 1, link: BUY.res1206, note: tr('Reset del ATtiny.', 'ATtiny reset.') },
    { group: G.opt, ref: 'C3', name: tr('Condensador 1206 100 nF', '1206 100 nF capacitor'), qty: 1, link: null, note: tr('Reset del ATtiny.', 'ATtiny reset.') },
  );
  if (cfg.tlv) rows.push({ group: G.opt, ref: 'TLV', name: tr('Supervisor de tensión TLV840 (~3,0 V)', 'TLV840 voltage supervisor (~3.0 V)'), qty: 1, link: null,
    note: tr('Huella U5. Pines 4 y 5 sin conectar (V2).', 'U5 footprint. Pins 4 and 5 left unconnected (V2).') });
  if (cfg.ina) rows.push({ group: G.opt, ref: 'INA', name: tr('Módulo INA219 (1 canal)', 'INA219 module (1 channel)'), qty: 1, link: null, note: tr('Monitor de corriente I²C.', 'I²C current monitor.') });
  if (cfg.bme) rows.push({ group: G.opt, ref: 'BME', name: 'BME280', qty: 1, link: BUY.bme, note: T.bmeNote });
  const boostNote = tr('Hay que forzar los pines (fallo de huella en V2).', 'The pins must be forced (V2 footprint fault).');
  if (cfg.gps) rows.push(
    { group: G.gps, ref: 'GPS_BOOST', name: 'Boost HW-085 (MT3608)', qty: 1, link: null, note: boostNote },
    { group: G.gps, ref: 'GPS', name: tr('Módulo GPS GY-NEO6MV2 (u-blox NEO-6M) con antena cerámica', 'GY-NEO6MV2 GPS module (u-blox NEO-6M) with ceramic antenna'), qty: 1, link: null, note: tr('Alimentado a 5 V por su propio boost.', 'Powered at 5 V by its own boost.') },
    { group: G.gps, ref: 'Q1', name: 'SI2312 (SOT-23)', qty: 1, link: null, note: tr('Enciende el GPS por GPIO.', 'Switches the GPS on by GPIO.') },
    { group: G.gps, ref: 'R2', name: tr('Resistencia 1206 10 kΩ (103)', '1206 resistor 10 kΩ (103)'), qty: 1, link: BUY.res1206, note: tr('Mantiene el GPS apagado al arrancar.', 'Keeps the GPS off while booting.') },
  );
  rows.push(
    { group: G.radio, ref: 'E22', name: `${r.name} (868 MHz)`, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: T.ant, qty: 1, link: null, note: T.essential },
    { group: G.reg, ref: 'E22_BOOST', name: 'Boost HW-085 (MT3608)', qty: 1, link: null, note: tr('Alimenta la radio a 5 V. ', 'Powers the radio at 5 V. ') + boostNote },
    { group: G.solar, ref: 'MPPT', name: tr('Módulo cargador CN3791 MPPT de 19 × 44 mm (4 conectores JST)', 'CN3791 MPPT charger module, 19 × 44 mm (4 JST connectors)'), qty: 1, link: AE('1005008286456080'), note: tr('Ajusta la tensión de carga a 4,2 V.', 'Set the charge voltage to 4.2 V.') },
    { group: G.solar, ref: '—', name: tr('Panel solar', 'Solar panel'), qty: 1, link: null, note: tr('A CON_SOLAR.', 'To CON_SOLAR.') },
    { group: G.power, ref: BAT_REF.slice(0, n(cfg)).join(', '), name: 'BH-18650', qty: n(cfg), link: null, note: tr('Portapilas 18650. Pega soldadura con mucho calor.', '18650 holders. They need a hot iron.') },
    { group: G.power, ref: '—', name: tr('Baterías Li-ion 18650', '18650 Li-ion cells'), qty: n(cfg), link: null, note: tr('En paralelo (1S). Sin protección de polaridad.', 'In parallel (1S). No reverse-polarity protection.') },
  );
  rows.push({ group: G.power, ref: FUSE_REF.slice(0, n(cfg)).join(', '), name: tr('Fusible SMD (huella 3,2 × 2 mm)', 'SMD fuse (3.2 × 2 mm footprint)'), qty: n(cfg), link: null, note: tr('Uno por batería.', 'One per cell.') });
  if (cfg.bms) rows.push({ group: G.power, ref: BMS_REF.slice(0, n(cfg)).join(', '), name: tr('BMS 1S 3,7 V', '1S 3.7 V BMS'), qty: n(cfg), link: BUY.bms, note: tr('Uno por batería.', 'One per cell.') });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], N = n(cfg);
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s, photo: undefined });
  // las piezas de un mismo tipo repartidas entre las dos caras van en un paso por cara
  const addPerSide = (refs, step) => ['T', 'B'].forEach(side => {
    const targets = refs.filter(x => (PARTS[x].side || 'T') === side);
    if (targets.length) add({ ...step, side, targets, title: `${step.title} · ${side === 'T' ? tr('cara de arriba', 'top side') : tr('cara de abajo', 'bottom side')}`, text: `${step.text} (${targets.join(', ')}).` });
  });

  add({ title: T.before,
    text: tr('Orden recomendado: componentes SMD, componentes pequeños, módulos, conectores y, al final, los portapilas.',
      'Recommended order: SMD parts, small parts, modules, connectors and, last, the battery holders.'),
    warn: [tr('El sistema NO protege contra polaridad inversa: respeta la polaridad impresa en la placa y en los portapilas.', 'The system has NO reverse-polarity protection: follow the polarity printed on the board and holders.'),
      tr('NO alimentes la PCB sin antena instalada.', 'Do NOT power the PCB without an antenna installed.')],
    tips: [tr('Ajusta la temperatura del soldador a cada pieza: los portapilas necesitan mucha más que los SMD.', 'Set the iron temperature for each part: the battery holders need much more than SMD parts.')] });

  const smd = [...(cfg.divider ? ['RBP', 'RBM'] : []), ...(cfg.wd ? ['R3', 'C3'] : []), ...(cfg.gps ? ['R2', 'Q1'] : [])];
  if (smd.length) add({ title: tr('Componentes SMD 1206', '1206 SMD parts'), targets: smd,
    text: tr('Suelda las resistencias y condensadores 1206 que hayas elegido (divisor de 1 MΩ, 10 kΩ y 100 nF del watchdog, 10 kΩ y SI2312 del GPS).',
      'Solder the 1206 resistors and capacitors you chose (1 MΩ divider, watchdog 10 kΩ and 100 nF, GPS 10 kΩ and SI2312).') });
  if (cfg.tlv) add({ title: tr('Supervisor TLV840', 'TLV840 supervisor'), targets: ['TLV'],
    text: tr('Suelda el TLV840 (SOT-23-5).', 'Solder the TLV840 (SOT-23-5).'),
    warn: [tr('En la V2 NO conectes (o corta) los pines 4 y 5 del TLV840: pueden quedar flotantes.', 'On V2 do NOT connect (or cut off) pins 4 and 5 of the TLV840: they can float.')] });

  add({ ...radioStep(r, 'E22'), tips: [tr('Pon cinta aislante entre el E22/E22P y la PCB, para evitar contactos con las conexiones de la otra cara.', 'Put insulating tape between the E22/E22P and the PCB to avoid contact with the connections on the other side.'),
    tr('Fija dos esquinas opuestas, añade flux y suelda el resto de almenas.', 'Tack two opposite corners, add flux and solder the remaining castellations.')] });
  add({ title: tr(`Selector ${r.name}`, `${r.name} selector`), targets: [cfg.radio === 'e22p' ? 'SELP' : 'SELE'],
    text: cfg.radio === 'e22p'
      ? tr('Cierra con estaño los dos pads del selector E22P (los de arriba).', 'Bridge the two E22P selector pads (the upper ones) with solder.')
      : tr('Cierra con estaño los dos pads del selector E22 (los de abajo).', 'Bridge the two E22 selector pads (the lower ones) with solder.') });
  add({ title: tr('Botones', 'Buttons'), targets: ['RESET', 'BTN_USER'], text: tr('Suelda el pulsador RESET y el BTN_USER.', 'Solder the RESET and BTN_USER buttons.') });
  add({ title: tr('Condensadores C2 y C4', 'Capacitors C2 and C4'), targets: ['C2', 'C4'],
    text: tr('Suelda C2 (470 µF) y C4 (10 µF) junto al E22, por la cara de arriba.', 'Solder C2 (470 µF) and C4 (10 µF) next to the E22, on the top side.'),
    warn: [tr('C2 es polarizado: el + va en el pad más cercano a la antena.', 'C2 is polarized: the + goes to the pad closest to the antenna.')] });
  add({ title: tr('Condensadores C1 y C5 (cara de abajo)', 'Capacitors C1 and C5 (bottom side)'), side: 'B', targets: ['C1', 'C5'],
    text: tr('Suelda C1 (100 nF) y C5 (10 µF) junto a la huella E22_BOOST, por la cara de abajo.', 'Solder C1 (100 nF) and C5 (10 µF) next to the E22_BOOST footprint, on the bottom side.'),
    tips: [tr('Si usas tántalos, respeta su polaridad: comprueba con el polímetro qué pad va a IN+ del boost.', 'If you use tantalum capacitors, mind their polarity: check with a multimeter which pad goes to the boost IN+.')] });
  if (cfg.wd) add({ title: tr('Watchdog ATtiny13A', 'ATtiny13A watchdog'), targets: ['U1'],
    text: tr('Suelda el ATtiny13A (DIP-8, mejor en zócalo) con la muesca como indica la serigrafía. Los jumpers de SW_TIME eligen el periodo de reinicio (1 min, 6 h, 12 h o 24 h).',
      'Solder the ATtiny13A (DIP-8, better in a socket) with the notch as the silkscreen shows. The SW_TIME jumpers set the reset period (1 min, 6 h, 12 h or 24 h).'),
    tips: [tr('Prográmalo antes de usarlo: https://github.com/incre77/attiny-reset (vídeo: https://youtu.be/Kr1L7YaRC0k).', 'Program it before use: https://github.com/incre77/attiny-reset (video: https://youtu.be/Kr1L7YaRC0k).')] });

  S.push(...proMicroSteps(cfg, {
    side: 'T', rows: '13 + 13', boardName: 'AlbaPipe',
    usb: tr('hacia el borde izquierdo (como indica la serigrafía)', 'towards the left edge (as the silkscreen shows)'),
    tips: [T.pinTrick],
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s, photo: undefined })));

  add({ title: tr('Electrolíticos de 1000 µF', '1000 µF electrolytic capacitors'), targets: ['C1_NO_ESR', 'C2_NO_ESR'],
    text: tr('Suelda los dos electrolíticos de 1000 µF en pie sobre sus círculos de la serigrafía (C1_NO_ESR y C2_NO_ESR).', 'Solder the two 1000 µF electrolytic capacitors upright on their silkscreen circles (C1_NO_ESR and C2_NO_ESR).'),
    warn: [tr('Respeta la polaridad (+ marcado en la serigrafía).', 'Mind the polarity (+ marked on the silkscreen).')] });
  add({ title: cfg.gps ? tr('Boosts HW-085 (cara de abajo)', 'HW-085 boosts (bottom side)') : tr('Boost HW-085 (cara de abajo)', 'HW-085 boost (bottom side)'),
    side: 'B', targets: cfg.gps ? ['E22_BOOST', 'GPS_BOOST'] : ['E22_BOOST'],
    text: !cfg.gps ? tr('Suelda un HW-085 en la huella E22_BOOST de la cara de abajo. La huella GPS_BOOST se queda vacía: solo hace falta con GPS.', 'Solder one HW-085 on the E22_BOOST footprint on the bottom side. Leave the GPS_BOOST footprint empty: it is only needed with a GPS.')
      : tr('Suelda los dos HW-085 en sus huellas de la cara de abajo: GPS_BOOST (GPS) arriba, junto a la antena, y E22_BOOST (radio) debajo.', 'Solder the two HW-085 modules on their bottom-side footprints: GPS_BOOST (GPS) at the top, next to the antenna, and E22_BOOST (radio) below.'),
    warn: [tr('Fallo de huella en V2: hay que forzar los pines del boost para que entren.', 'V2 footprint fault: you have to force the boost pins to make them fit.'),
      tr('Mide 5 V a la salida del boost antes de conectar nada más.', 'Measure 5 V at the boost output before connecting anything else.')] });
  if (cfg.ina) add({ title: 'INA219', side: 'B', targets: ['INA'], text: tr('Suelda el módulo INA219 sobre su tira de 6 pines de la cara de abajo.', 'Solder the INA219 module on its 6-pin header on the bottom side.') });
  add({ title: tr('Cargador MPPT CN3791', 'CN3791 MPPT charger'), targets: ['MPPT'],
    text: tr('Suelda el módulo CN3791 en su tira de 4 pines (VIN, GND, GND, BAT), con los conectores SOLAR IN hacia la antena.', 'Solder the CN3791 module on its 4-pin header (VIN, GND, GND, BAT), with the SOLAR IN connectors towards the antenna.'),
    warn: [tr('Ajusta la tensión de carga a 4,2 V ANTES de conectar baterías.', 'Set the charge voltage to 4.2 V BEFORE connecting cells.')] });
  if (cfg.gps) add({ title: 'GPS GY-NEO6MV2', targets: ['GPS'], text: tr('Suelda el GY-NEO6MV2 en su tira de 4 pines (GND, TX, RX, VCC) con la antena cerámica hacia arriba.', 'Solder the GY-NEO6MV2 on its 4-pin header (GND, TX, RX, VCC) with the ceramic antenna facing up.') });
  if (cfg.bme) add({ title: T.bmeStep, targets: ['BME'], text: tr('Suelda el BME280 en su tira de pines junto al borde izquierdo.', 'Solder the BME280 on its header next to the left edge.') });
  add({ title: T.onOff, targets: ['SOLAR_SWITCH', 'BATT_SWITCH'], text: tr('Suelda los interruptores SS12D10: el de la izquierda es el solar y el de la derecha el de batería.', 'Solder the SS12D10 switches: the left one is the solar switch and the right one the battery switch.') });
  add({ title: tr('Conector SMA', 'SMA connector'), targets: ['SMA'],
    text: tr('Suelda el conector SMA acodado en la huella ANTENNA, con la rosca hacia fuera por la punta de la placa.', 'Solder the right-angle SMA connector on the ANTENNA footprint, with the thread pointing out over the tip of the board.') });
  add({ title: tr('Borneras de panel y batería', 'Panel and battery terminals'), targets: ['CON_SOLAR', 'CON_BATTERY'],
    text: tr('Suelda las borneras PA001-2P en el borde de abajo: CON_SOLAR a la izquierda y CON_BATTERY a la derecha.', 'Solder the PA001-2P terminals on the bottom edge: CON_SOLAR on the left and CON_BATTERY on the right.') });
  if (cfg.bms) addPerSide(BMS_REF.slice(0, N), { title: tr('BMS 1S', '1S BMS'), text: tr('Suelda un BMS 1S junto a cada batería', 'Solder a 1S BMS next to each cell') });
  addPerSide(FUSE_REF.slice(0, N), { title: tr('Fusibles', 'Fuses'), text: tr('Suelda un fusible SMD por batería', 'Solder one SMD fuse per cell') });
  addPerSide(BAT_REF.slice(0, N), { title: tr('Portapilas', 'Battery holders'), text: tr('Suelda los portapilas BH-18650 con el + hacia la antena, como marca la serigrafía', 'Solder the BH-18650 holders with the + towards the antenna, as the silkscreen shows'),
    warn: [tr('Necesitan mucha más temperatura que el resto. Respeta la polaridad: la placa no tiene protección contra inversión.', 'They need a much hotter iron than the rest. Mind the polarity: the board has no reverse-polarity protection.')] });
  add({ title: T.finalCheck, text: tr('Comprueba que no hay cortos antes de colocar las baterías y el panel. Conecta la antena, enciende y programa el MCU con la web oficial de Meshtastic.',
    'Check for shorts before fitting the cells and the panel. Connect the antenna, power on and program the MCU with the official Meshtastic web flasher.'), warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const N = n(cfg);
  const p = ['E22', cfg.radio === 'e22p' ? 'SELP' : 'SELE', 'RESET', 'BTN_USER', 'SOLAR_SWITCH', 'BATT_SWITCH', 'C1_NO_ESR', 'C2_NO_ESR', 'C1', 'C2', 'C4', 'C5',
    'U5', 'U5_PINS', 'U5_SPACER', 'E22_BOOST', 'MPPT', 'SMA', 'CON_SOLAR', 'CON_BATTERY', ...BAT_REF.slice(0, N), ...FUSE_REF.slice(0, N)];
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.divider) p.push('RBP', 'RBM');
  if (cfg.wd) p.push('U1', 'R3', 'C3');
  if (cfg.tlv) p.push('TLV');
  if (cfg.ina) p.push('INA');
  if (cfg.bme) p.push('BME');
  if (cfg.gps) p.push('GPS', 'GPS_BOOST', 'Q1', 'R2');
  if (cfg.bms) p.push(...BMS_REF.slice(0, N));
  return p;
}
